
from dotenv import load_dotenv
load_dotenv()
import hashlib
import json
from utils.compression import detect_whatsapp_compression
from fastapi import FastAPI, UploadFile, File, HTTPException, Path, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import os, uuid, io
from datetime import datetime
from blockchain.blockchain_utils import store_hash_on_blockchain
from ipfs.ipfs_utils import upload_to_ipfs
from skimage.metrics import structural_similarity as ssim
from utils.uncertainty import prediction_uncertainty
import numpy as np
import tensorflow as tf
from PIL import Image
from tensorflow.keras import layers
from utils.post_verification import post_deepfake_verification

from blockchain.blockchain_utils import store_hash_on_blockchain
from ipfs.ipfs_utils import upload_to_ipfs

import grad_cam
from gradcam_anomaly import analyze_gradcam_anomalies

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(__file__)
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
MODEL_PATH = os.path.join(BASE_DIR, "model", "deepfake_classifier.h5")

os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
EVIDENCE_STORE = {}
CUSTODY_EVENTS = {}

CLASS_NAMES = ["Artificial", "Deepfake", "Real"]
IMG_HEIGHT = 224
IMG_WIDTH = 224

model = None

def build_model():
    preprocess_input = tf.keras.applications.mobilenet_v2.preprocess_input
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(IMG_HEIGHT, IMG_WIDTH, 3),
        include_top=False,
        weights="imagenet"
    )
    base_model.trainable = False
    inputs = tf.keras.Input(shape=(IMG_HEIGHT, IMG_WIDTH, 3))
    x = preprocess_input(inputs)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(128, activation="relu")(x)
    x = layers.Dropout(0.2)(x)
    outputs = layers.Dense(len(CLASS_NAMES), activation="softmax")(x)

    return tf.keras.models.Model(inputs, outputs)

@app.on_event("startup")
async def load_model():
    global model
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError("Model file not found")

    try:
        model = tf.keras.models.load_model(MODEL_PATH)
    except Exception:
        model = build_model()
        model.load_weights(MODEL_PATH)

def preprocess_image(image_bytes):
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((IMG_WIDTH, IMG_HEIGHT), Image.Resampling.LANCZOS)
    arr = tf.keras.preprocessing.image.img_to_array(img)
    return np.expand_dims(arr, axis=0)

def generate_gradcam_heatmap_consistent(model, img_array, class_index):
    preprocess_input = tf.keras.applications.mobilenet_v2.preprocess_input

    base_model_layer = next(
        l for l in model.layers if "mobilenet" in l.name.lower()
    )

    classifier_layers = model.layers[
        model.layers.index(base_model_layer) + 1:
    ]

    with tf.GradientTape() as tape:
        inputs = preprocess_input(tf.cast(img_array, tf.float32))
        features = base_model_layer(inputs)
        tape.watch(features)

        x = features
        for layer in classifier_layers:
            x = layer(x)

        class_score = x[:, class_index]

    grads = tape.gradient(class_score, features)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
    heatmap = features[0] @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)
    heatmap = tf.maximum(heatmap, 0)
    heatmap /= tf.reduce_max(heatmap) + 1e-10

    return heatmap.numpy()

def compute_explanation_stability_flip(model, img_array, class_index):
    heatmap_original = generate_gradcam_heatmap_consistent(
        model, img_array, class_index
    )

    flipped_img = tf.image.flip_left_right(img_array)
    heatmap_flipped = generate_gradcam_heatmap_consistent(
        model, flipped_img, class_index
    )

    heatmap_flipped = np.fliplr(heatmap_flipped)

    score = ssim(
        heatmap_original,
        heatmap_flipped,
        data_range=(heatmap_original.max() - heatmap_original.min()) + 1e-8
    )

    return float(score * 100)
class AnalysisResponse(BaseModel):
    id: int
    result: str
    confidence: float
    trust_score: float
    grad_cam: str
    heatmap: str  
    input_image_url: str
    metadata: dict
class AnalysisMode(BaseModel):
    mode: str = "conservative"
class AnomalyResponse(BaseModel):
    anomaly_score: float
    anomalies: dict
    allow_blockchain: bool
    heatmap_url: str
    method: str
    mode: str
    weights: dict
@app.get("/")
async def root():
    return {"status": "Backend running"}

@app.post("/api/analyze/", response_model=AnalysisResponse)
def analyze_image(input_image: UploadFile = File(...)):
    contents = input_image.file.read()
    ext = os.path.splitext(input_image.filename)[1]
    analysis_id = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(UPLOAD_DIR, analysis_id)

    with open(file_path, "wb") as f:
        f.write(contents)

    img_array = preprocess_image(contents)
    preds = model.predict(img_array)
    raw_scores = preds[0].tolist()

    idx = int(np.argmax(preds[0]))
    predicted_label = CLASS_NAMES[idx]
    confidence = float(np.max(preds[0]) * 100)

    compression_score = detect_whatsapp_compression(img_array)

    if compression_score < 60:
        source_type = "WhatsApp / Social Media"
        compression_level = "High"
    else:
        source_type = "Original / Camera"
        compression_level = "Low"

    post_check = None
    final_result = predicted_label

    if predicted_label == "Deepfake":
        post_check = post_deepfake_verification(file_path)

        if post_check["skipped"] or not post_check["suspicious"]:
            final_result = "Real"
        else:
            final_result = "Suspicious"
    trust_score = confidence if final_result == "Real" else (100 - confidence)

    uncertainty_score = prediction_uncertainty(preds[0])
    if uncertainty_score > 0.7 and compression_score < 60:
        analysis_note = "High uncertainty due to social media compression"
    elif uncertainty_score > 0.7:
        analysis_note = "High uncertainty – manual review recommended"
    else:
        analysis_note = "Prediction is reliable"

    gradcam_url = ""
    try:
        preprocess_input = tf.keras.applications.mobilenet_v2.preprocess_input
        base_model_layer = next(
            l for l in model.layers if "mobilenet" in l.name.lower()
        )

        classifier_layers = model.layers[
            model.layers.index(base_model_layer) + 1:
        ]

        with tf.GradientTape() as tape:
            inputs = preprocess_input(tf.cast(img_array, tf.float32))
            features = base_model_layer(inputs)
            tape.watch(features)

            x = features
            for layer in classifier_layers:
                x = layer(x)

            class_score = x[:, idx]

        grads = tape.gradient(class_score, features)
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

        heatmap = features[0] @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap)
        heatmap = tf.maximum(heatmap, 0)
        heatmap /= tf.reduce_max(heatmap) + 1e-10
        heatmap = heatmap.numpy()

        gradcam_name = f"gradcam_{analysis_id}"
        gradcam_path = os.path.join(UPLOAD_DIR, gradcam_name)

        paths = grad_cam.save_and_display_gradcam(
              file_path, heatmap, gradcam_path
        )

        gradcam_url = f"http://localhost:8000/uploads/{os.path.basename(paths['overlay_path'])}"
        heatmap_url = f"http://localhost:8000/uploads/{os.path.basename(paths['heatmap_path'])}"

        gradcam_url = f"http://localhost:8000/uploads/{gradcam_name}"

    except Exception:
        pass
    if post_check is not None:
        post_check["suspicious"] = bool(post_check["suspicious"])

    return AnalysisResponse(
        id=int(datetime.now().timestamp()),
        result=final_result,
        confidence=confidence,
        trust_score=trust_score,
        grad_cam=gradcam_url,
        heatmap=heatmap_url,

        input_image_url=f"http://localhost:8000/uploads/{analysis_id}",
        metadata={
            "analysis_id": analysis_id,
            "raw_scores": {
                name: f"{score*100:.2f}%"
                for name, score in zip(CLASS_NAMES, raw_scores)
            },
            "source_analysis": {
                "detected_source": source_type,
                "compression_level": compression_level,
                "artifact_score": round(compression_score, 2)
            },
            "uncertainty_analysis": {
                "score": round(uncertainty_score, 4),
                "note": analysis_note,
                "method": "Entropy-based prediction uncertainty"
            },
            "post_verification": post_check
        }
    )


@app.post("/api/advanced-forensics/{analysis_id}", response_model=AnomalyResponse)
def advanced_forensics(
    analysis_id: str = Path(...),
    request: AnalysisMode = Body(...)
):
    file_path = os.path.join(UPLOAD_DIR, analysis_id)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Image not found")

    with open(file_path, "rb") as f:
        contents = f.read()

    img_array = preprocess_image(contents)
    preds = model.predict(img_array)
    pred_index = int(np.argmax(preds[0]))
    predicted_class = CLASS_NAMES[pred_index]

    preprocess_input = tf.keras.applications.mobilenet_v2.preprocess_input

    base_model_layer = None
    for layer in model.layers:
        if "mobilenet" in layer.name.lower():
            base_model_layer = layer
            break

    with tf.GradientTape() as tape:
        inputs = preprocess_input(tf.cast(img_array, tf.float32))
        features = base_model_layer(inputs)
        tape.watch(features)

        x = features
        for layer in model.layers[model.layers.index(base_model_layer) + 1:]:
            x = layer(x)

        class_score = x[:, pred_index]

    grads = tape.gradient(class_score, features)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

    heatmap = features[0] @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)
    heatmap = tf.maximum(heatmap, 0)
    heatmap /= tf.reduce_max(heatmap) + 1e-10
    heatmap = heatmap.numpy()

    gradcam_name = f"gradcam_anomaly_{analysis_id}"
    gradcam_path = os.path.join(UPLOAD_DIR, gradcam_name)

    grad_cam.save_and_display_gradcam(
        file_path, heatmap, gradcam_path
    )

    results = analyze_gradcam_anomalies(
        heatmap,
        mode=request.mode,
        predicted_class=predicted_class
    )

    return AnomalyResponse(
        anomaly_score=results["anomaly_score"],
        anomalies=results["anomalies"],
        allow_blockchain=results["is_clean"],
        heatmap_url=f"http://localhost:8000/uploads/{gradcam_name}",
        method=results["research_method"],
        mode=request.mode,
        weights=results["weights"]
    )
@app.post("/api/analysis/{analysis_id}/stability")
def explanation_stability(analysis_id: str = Path(...)):
    file_path = os.path.join(UPLOAD_DIR, analysis_id)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Image not found")
    with open(file_path, "rb") as f:
        contents = f.read()

    img_array = preprocess_image(contents)

    preds = model.predict(img_array)
    class_index = int(np.argmax(preds[0]))

    stability_score = compute_explanation_stability_flip(
        model,
        img_array,
        class_index,
        
    )
    print("🔍 Stability debug:")
    print("Analysis ID:", analysis_id)
    print("Class index:", class_index)
    print("Stability score (raw):", stability_score)

    return {
        "analysis_id": analysis_id,
        "explanation_stability": round(stability_score, 2),
        "stable": stability_score >= 75.0,
        "method": "Grad-CAM SSIM consistency",
        
    }

@app.post("/api/store-blockchain/{analysis_id}")
def store_on_blockchain(analysis_id: str = Path(...)):
    file_path = os.path.join(UPLOAD_DIR, analysis_id)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Image not found")

 
    with open(file_path, "rb") as f:
        file_bytes = f.read()

    blockchain_result = store_hash_on_blockchain(file_bytes)
    ipfs_result = None
    ipfs_error = None
    try:
        ipfs_result = upload_to_ipfs(file_bytes, analysis_id)
    except Exception as e:
        ipfs_error = str(e)
        print(" IPFS server is too busy and network is too low, continuing with blockchain")
    custody_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    
    EVIDENCE_STORE[custody_id] = {
        "id": custody_id,
        "fileName": analysis_id,
        "caseId": custody_id[:8],
        "trustScore": 95,
        "status": "genuine",
        "uploadDate": now,
        "uploadedBy": "system",
        "type": "image",
        "imageUrl": ipfs_result["url"] if ipfs_result else None,
        "ipfsStatus": "success" if ipfs_result else "failed"

    }

    CUSTODY_EVENTS[custody_id] = [
    {
        "id": str(uuid.uuid4()),
        "type": "blockchain",
        "title": "Stored on Blockchain",
        "description": "Image hash permanently anchored",
        "timestamp": now,
        "user": "system",
        "txHash": blockchain_result["transaction_hash"],
    }
    ]
    if ipfs_result:
        CUSTODY_EVENTS[custody_id].append({
            "id": str(uuid.uuid4()),
            "type": "ipfs",
            "title": "Stored on IPFS",
            "description": "Evidence uploaded to Pinata",
            "timestamp": now,
            "user": "system",
            "cid": ipfs_result["cid"],
    })
    else:
        CUSTODY_EVENTS[custody_id].append({
            "id": str(uuid.uuid4()),
            "type": "ipfs",
            "title": "IPFS Upload Skipped",
            "description": "Network busy / Pinata unavailable",
            "timestamp": now,
            "user": "system",
    })

    return {
    "analysis_id": analysis_id,
    "custody_id": custody_id,
    "status": "stored",
    "blockchain": {
        "hash": blockchain_result["image_hash"],
        "tx": blockchain_result["transaction_hash"],
        "block": blockchain_result["block_number"]
    },
    "ipfs": {
        "status": "success" if ipfs_result else "failed",
        "cid": ipfs_result["cid"] if ipfs_result else None,
        "url": ipfs_result["url"] if ipfs_result else None,
    }
}

@app.get("/api/evidence/")
def get_evidence():
    return {
        "evidence": list(EVIDENCE_STORE.values())
    }
@app.get("/api/custody/events/{custody_id}")
def get_custody_events(custody_id: str):
    events = CUSTODY_EVENTS.get(custody_id)
    if not events:
        return {"events": []}
    return {"events": events}