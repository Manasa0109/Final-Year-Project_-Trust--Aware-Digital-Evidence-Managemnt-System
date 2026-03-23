import tensorflow as tf
from tensorflow.keras import layers, models
import os
import matplotlib.pyplot as plt

# --- Configuration ---
# Using relative path assuming script is run from project root
DATASET_PATH = "AI_Deepfake_Real_Dataset"
IMG_HEIGHT = 224
IMG_WIDTH = 224
BATCH_SIZE = 32
EPOCHS = 10
MODEL_SAVE_PATH = "deepfake_classifier.h5"
LOG_FILE = "training_log.csv"

def main():
    print("Loading dataset from:", DATASET_PATH)

    # 1. Load Data with 70% Train, 30% Val+Test
    # We use validation_split=0.3. "training" will give us 70%.
    # "validation" will give us the remaining 30%, which we will split manually.
    
    train_ds = tf.keras.utils.image_dataset_from_directory(
        DATASET_PATH,
        validation_split=0.3,
        subset="training",
        seed=123,
        image_size=(IMG_HEIGHT, IMG_WIDTH),
        batch_size=BATCH_SIZE
    )

    val_and_test_ds = tf.keras.utils.image_dataset_from_directory(
        DATASET_PATH,
        validation_split=0.3,
        subset="validation",
        seed=123,
        image_size=(IMG_HEIGHT, IMG_WIDTH),
        batch_size=BATCH_SIZE
    )

    class_names = train_ds.class_names
    print("Class names:", class_names)
    
    # 2. Split the 30% 'val_and_test_ds' into 15% Val and 15% Test
    val_batches = tf.data.experimental.cardinality(val_and_test_ds)
    test_ds = val_and_test_ds.take(val_batches // 2)
    val_ds = val_and_test_ds.skip(val_batches // 2)

    print(f"Training batches: {tf.data.experimental.cardinality(train_ds)}")
    print(f"Validation batches: {tf.data.experimental.cardinality(val_ds)}")
    print(f"Testing batches: {tf.data.experimental.cardinality(test_ds)}")

    # 3. Performance Optimization
    AUTOTUNE = tf.data.AUTOTUNE
    train_ds = train_ds.cache().shuffle(1000).prefetch(buffer_size=AUTOTUNE)
    val_ds = val_ds.cache().prefetch(buffer_size=AUTOTUNE)
    test_ds = test_ds.cache().prefetch(buffer_size=AUTOTUNE)

    # 4. Build Model (MobileNetV2 Transfer Learning)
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
    outputs = layers.Dense(len(class_names), activation='softmax')(x)

    model = models.Model(inputs, outputs)

    model.compile(
        optimizer='adam',
        loss=tf.keras.losses.SparseCategoricalCrossentropy(from_logits=False),
        metrics=['accuracy']
    )

    model.summary()

    # 5. Train Model
    print("Starting training...")
    
    # Add CSVLogger callback
    csv_logger = tf.keras.callbacks.CSVLogger(LOG_FILE, append=True)
    
    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS,
        callbacks=[csv_logger]
    )

    # 6. Save Model
    print(f"Saving model to {MODEL_SAVE_PATH}...")
    model.save(MODEL_SAVE_PATH)
    print("Model saved successfully.")

    # 7. Final Evaluation on Test Set
    print("\nEvaluating on Test Set (15% of data)...")
    test_loss, test_acc = model.evaluate(test_ds)
    print(f"Test Accuracy: {test_acc*100:.2f}%")

    # Plot results
    acc = history.history['accuracy']
    val_acc = history.history['val_accuracy']
    loss = history.history['loss']
    val_loss = history.history['val_loss']
    epochs_range = range(EPOCHS)

    plt.figure(figsize=(8, 8))
    plt.subplot(1, 2, 1)
    plt.plot(epochs_range, acc, label='Training Accuracy')
    plt.plot(epochs_range, val_acc, label='Validation Accuracy')
    plt.legend(loc='lower right')
    plt.title('Training and Validation Accuracy')
    
    plt.subplot(1, 2, 2)
    plt.plot(epochs_range, loss, label='Training Loss')
    plt.plot(epochs_range, val_loss, label='Validation Loss')
    plt.legend(loc='upper right')
    plt.title('Training and Validation Loss')
    plt.savefig('training_history.png')
    print("Training history plot saved as training_history.png")

if __name__ == "__main__":
    main()
