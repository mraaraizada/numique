"""
Proper Model Training Script for Backend Integration
Trains a CNN model on MNIST dataset and saves it in the correct format
"""

import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras.datasets import mnist
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Conv2D, MaxPool2D, Flatten, Dropout
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint
import os

print("="*60)
print("🎯 Training Handwritten Digit Recognition Model")
print("="*60)

# Load MNIST dataset
print("\n📥 Loading MNIST dataset...")
(x_train, y_train), (x_test, y_test) = mnist.load_data()
print(f"✓ Training samples: {x_train.shape[0]}")
print(f"✓ Test samples: {x_test.shape[0]}")

# Preprocessing
print("\n🔧 Preprocessing data...")

# Normalize pixel values to [0, 1]
x_train = x_train.astype(np.float32) / 255.0
x_test = x_test.astype(np.float32) / 255.0
print("✓ Normalized pixel values")

# Reshape to (28, 28, 1) for CNN input
x_train = np.expand_dims(x_train, -1)
x_test = np.expand_dims(x_test, -1)
print(f"✓ Reshaped data: {x_train.shape}")

# Convert labels to one-hot vectors
y_train = keras.utils.to_categorical(y_train, 10)
y_test = keras.utils.to_categorical(y_test, 10)
print("✓ Converted labels to one-hot encoding")

# Build model
print("\n🏗️  Building CNN model...")
model = Sequential([
    Conv2D(32, (3, 3), input_shape=(28, 28, 1), activation='relu', name='conv1'),
    MaxPool2D((2, 2), name='pool1'),
    
    Conv2D(64, (3, 3), activation='relu', name='conv2'),
    MaxPool2D((2, 2), name='pool2'),
    
    Flatten(name='flatten'),
    Dropout(0.25, name='dropout'),
    Dense(10, activation='softmax', name='output')
])

print("\n📊 Model Architecture:")
model.summary()

# Compile model
print("\n⚙️  Compiling model...")
model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)
print("✓ Model compiled")

# Setup callbacks
print("\n📋 Setting up callbacks...")
callbacks = [
    EarlyStopping(
        monitor='val_accuracy',
        min_delta=0.001,
        patience=5,
        verbose=1,
        restore_best_weights=True
    ),
    ModelCheckpoint(
        'bestmodel_training.h5',
        monitor='val_accuracy',
        verbose=1,
        save_best_only=True
    )
]

# Train model
print("\n🚀 Starting training...")
print("="*60)

history = model.fit(
    x_train, y_train,
    epochs=30,
    batch_size=128,
    validation_split=0.2,
    callbacks=callbacks,
    verbose=1
)

print("\n" + "="*60)
print("✅ Training completed!")

# Evaluate model
print("\n📊 Evaluating model on test set...")
test_loss, test_accuracy = model.evaluate(x_test, y_test, verbose=0)
print(f"✓ Test Loss: {test_loss:.4f}")
print(f"✓ Test Accuracy: {test_accuracy*100:.2f}%")

# Save final model
print("\n💾 Saving model...")
model.save('bestmodel.h5')
print("✓ Model saved as 'bestmodel.h5'")

# Also save in Keras 3 format
try:
    model.save('bestmodel.keras')
    print("✓ Model saved as 'bestmodel.keras' (Keras 3 format)")
except:
    print("⚠ Could not save in .keras format (Keras 3)")

# Test a single prediction
print("\n🧪 Testing single prediction...")
test_image = x_test[0:1]
test_label = np.argmax(y_test[0])
prediction = model.predict(test_image, verbose=0)
predicted_digit = np.argmax(prediction[0])
confidence = prediction[0][predicted_digit] * 100

print(f"✓ True label: {test_label}")
print(f"✓ Predicted: {predicted_digit}")
print(f"✓ Confidence: {confidence:.1f}%")

if predicted_digit == test_label:
    print("✅ Prediction correct!")
else:
    print("❌ Prediction incorrect")

# Print training summary
print("\n" + "="*60)
print("📈 Training Summary")
print("="*60)
print(f"Final Training Accuracy: {history.history['accuracy'][-1]*100:.2f}%")
print(f"Final Validation Accuracy: {history.history['val_accuracy'][-1]*100:.2f}%")
print(f"Final Test Accuracy: {test_accuracy*100:.2f}%")
print(f"Total Parameters: {model.count_params():,}")
print("="*60)

print("\n✅ Model training complete!")
print("📁 Model saved as: bestmodel.h5")
print("🎯 Ready for backend integration!")
print("\n" + "="*60)
