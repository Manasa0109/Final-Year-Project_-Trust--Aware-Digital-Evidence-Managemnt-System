import tensorflow as tf
from tensorflow.keras import layers, models
import numpy as np
import sys
import os

# Define class names manually to ensure correct mapping (must match training order)
CLASS_NAMES = ['Artificial', 'Deepfake', 'Real']
MODEL_PATH = os.path.join("model", "deepfake_classifier.h5")
IMG_HEIGHT = 224
IMG_WIDTH = 224

def build_model():
    """Rebuilds the model architecture exactly as in training."""
    preprocess_input = tf.keras.applications.mobilenet_v2.preprocess_input
    
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(IMG_HEIGHT, IMG_WIDTH, 3),
        include_top=False,
        weights='imagenet'
    )
    base_model.trainable = False 

    inputs = tf.keras.Input(shape=(IMG_HEIGHT, IMG_WIDTH, 3))
    x = preprocess_input(inputs)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(128, activation='relu')(x)
    x = layers.Dropout(0.2)(x)
    outputs = layers.Dense(len(CLASS_NAMES), activation='softmax')(x)

    model = models.Model(inputs, outputs)
    return model

def predict_image(image_path):
    if not os.path.exists(MODEL_PATH):
        print(f"Error: Model file '{MODEL_PATH}' not found. Please run train_model.py first.")
        return

    print(f"Loading model weights from {MODEL_PATH}...")
    try:
        # Rebuild model structure
        model = build_model()
        # Load weights
        model.load_weights(MODEL_PATH)
        print("Model loaded successfully.")
    except Exception as e:
        print(f"Error loading model: {e}")
        return

    print(f"Processing image: {image_path}")
    try:
        img = tf.keras.utils.load_img(
            image_path, target_size=(IMG_HEIGHT, IMG_WIDTH)
        )
        img_array = tf.keras.utils.img_to_array(img)
        img_array = tf.expand_dims(img_array, 0) # Create a batch
        
        predictions = model.predict(img_array)
        score = tf.nn.softmax(predictions[0])

        predicted_class = CLASS_NAMES[np.argmax(predictions[0])]
        confidence = 100 * np.max(predictions[0])

        print("\n--- Prediction Result ---")
        print(f"Image: {image_path}")
        print(f"Predicted Class: {predicted_class}")
        print(f"Confidence: {confidence:.2f}%")
        print("-------------------------\n")
    except Exception as e:
        print(f"Error during prediction: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        img_path = sys.argv[1]
        predict_image(img_path)
    else:
        # Default test image if no arg provided
        default_img = r"C:/Users/jahna/.gemini/antigravity/brain/704e56ed-3907-446e-9554-5df246963cc4/uploaded_media_1769655475365.png"
        predict_image(default_img)
