import streamlit as st
import tensorflow as tf
from tensorflow.keras import layers, models
import numpy as np
from PIL import Image
import os

# --- Configuration ---
MODEL_PATH = "deepfake_classifier.h5"
# Also check if it's in the model folder
MODEL_DIR_PATH = os.path.join("model", "deepfake_classifier.h5")

IMG_HEIGHT = 224
IMG_WIDTH = 224
CLASS_NAMES = ['Artificial', 'Deepfake', 'Real']

# --- Page Config ---
st.set_page_config(
    page_title="Real vs Deepfake Classifier",
    page_icon="🔍",
    layout="centered"
)

# --- Model Loading Logic ---
@st.cache_resource
def load_classification_model():
    """
    Loads the model using the robust architecture reconstruction method
    to avoid serialization issues with custom layers/versions.
    """
    # 1. Determine correct path
    final_model_path = MODEL_PATH
    if not os.path.exists(final_model_path):
        if os.path.exists(MODEL_DIR_PATH):
            final_model_path = MODEL_DIR_PATH
        else:
            return None, f"Model file not found at {MODEL_PATH} or {MODEL_DIR_PATH}"

    # 2. Rebuild Architecture
    try:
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
        
        # 3. Load Weights
        model.load_weights(final_model_path)
        return model, None
    except Exception as e:
        return None, str(e)

# --- UI Layout ---
st.title("🔍 Real vs Deepfake vs Artificial")
st.write("Upload an image to check if it's **Real**, **Deepfake**, or **Artificial**.")

# Load Model
model, error = load_classification_model()

if error:
    st.error(f"Error loading model: {error}")
    st.warning("Please ensure 'deepfake_classifier.h5' exists in the project directory.")
else:
    st.success("Model loaded successfully!")

    # File Uploader
    uploaded_file = st.file_uploader("Choose an image...", type=["jpg", "jpeg", "png", "webp"])

    if uploaded_file is not None:
        # Display Image
        image = Image.open(uploaded_file)
        st.image(image, caption='Uploaded Image', use_column_width=True)
        
        if st.button('Analyze Image'):
            with st.spinner('Analyzing...'):
                try:
                    # Preprocess
                    img = image.resize((IMG_WIDTH, IMG_HEIGHT))
                    img_array = tf.keras.utils.img_to_array(img)
                    img_array = tf.expand_dims(img_array, 0) # Create batch axis

                    # Predict
                    predictions = model.predict(img_array)
                    score = tf.nn.softmax(predictions[0])
                    
                    predicted_class = CLASS_NAMES[np.argmax(predictions[0])]
                    confidence = 100 * np.max(predictions[0])

                    # Display Result
                    st.divider()
                    st.subheader(f"Prediction: {predicted_class}")
                    st.progress(int(confidence))
                    st.write(f"Confidence: **{confidence:.2f}%**")

                    # Color-coded metric
                    if predicted_class == 'Real':
                        st.success("This image appears to be Real.")
                    elif predicted_class == 'Deepfake':
                        st.error("This image appears to be a Deepfake.")
                    else:
                        st.warning("This image appears to be Artificial/Generated.")

                except Exception as e:
                    st.error(f"Error processing image: {e}")
