"""
Convert model to compatible format for deployment
Run this locally before deploying
"""
import tensorflow as tf
import numpy as np

print("="*60)
print("Model Conversion Script")
print("="*60)

# Try loading the model
print("\n1. Loading original model...")
try:
    model = tf.keras.models.load_model('bestmodel.h5', compile=False)
    print("✓ Model loaded successfully")
except Exception as e:
    print(f"✗ Error loading .h5: {e}")
    try:
        model = tf.keras.models.load_model('bestmodel.keras', compile=False)
        print("✓ Model loaded from .keras file")
    except Exception as e2:
        print(f"✗ Error loading .keras: {e2}")
        exit(1)

# Display model info
print(f"\n2. Model Information:")
print(f"   Input shape: {model.input_shape}")
print(f"   Output shape: {model.output_shape}")
print(f"   Parameters: {model.count_params():,}")

# Test the model
print(f"\n3. Testing model...")
test_input = np.random.rand(1, 28, 28, 1).astype(np.float32)
predictions = model.predict(test_input, verbose=0)
print(f"✓ Model works! Output shape: {predictions.shape}")

# Save in multiple formats
print(f"\n4. Saving in compatible formats...")

# Save as .h5 with SavedModel format
try:
    model.save('bestmodel_compatible.h5', save_format='h5')
    print("✓ Saved as bestmodel_compatible.h5")
except Exception as e:
    print(f"⚠ Could not save .h5: {e}")

# Save as SavedModel directory
try:
    model.save('bestmodel_savedmodel', save_format='tf')
    print("✓ Saved as bestmodel_savedmodel/ (TensorFlow SavedModel)")
except Exception as e:
    print(f"⚠ Could not save SavedModel: {e}")

# Save weights only
try:
    model.save_weights('bestmodel_weights.h5')
    print("✓ Saved weights as bestmodel_weights.h5")
except Exception as e:
    print(f"⚠ Could not save weights: {e}")

print("\n" + "="*60)
print("✅ Conversion complete!")
print("\nRecommendation:")
print("- Use bestmodel_compatible.h5 for deployment")
print("- Or use bestmodel_savedmodel/ directory")
print("="*60)
