"""
Final Fixed Backend API for Handwritten Digit Recognition
Complete rebuild with proper MNIST-style preprocessing
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import base64
import io
import cv2

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return jsonify({
        'name': 'Handwritten Digit Recognition API',
        'version': '1.0',
        'status': 'running',
        'endpoints': {
            'health': '/api/health',
            'predict': '/api/predict',
            'model_info': '/api/model-info'
        }
    })

# Load model
print("="*60)
print("Loading model...")
MODEL = None

# Try different loading strategies
import os

# Strategy 1: Try .keras format with custom object scope
try:
    print("Attempting to load bestmodel.keras...")
    MODEL = tf.keras.models.load_model('bestmodel.keras', compile=False)
    print("✓ Model loaded successfully from bestmodel.keras!")
    print(f"  Input: {MODEL.input_shape}")
    print(f"  Output: {MODEL.output_shape}")
    print(f"  Parameters: {MODEL.count_params():,}")
except Exception as e:
    print(f"⚠ Could not load .keras format: {e}")
    
    # Strategy 2: Try .h5 format with legacy support
    try:
        print("Attempting to load bestmodel.h5...")
        import h5py
        MODEL = tf.keras.models.load_model('bestmodel.h5', compile=False)
        print("✓ Model loaded successfully from bestmodel.h5!")
        print(f"  Input: {MODEL.input_shape}")
        print(f"  Output: {MODEL.output_shape}")
        print(f"  Parameters: {MODEL.count_params():,}")
    except Exception as e2:
        print(f"⚠ Could not load .h5 format: {e2}")
        
        # Strategy 3: Try loading from SavedModel directory if it exists
        try:
            if os.path.exists('bestmodel_savedmodel'):
                print("Attempting to load from SavedModel directory...")
                MODEL = tf.keras.models.load_model('bestmodel_savedmodel', compile=False)
                print("✓ Model loaded successfully from SavedModel!")
                print(f"  Input: {MODEL.input_shape}")
                print(f"  Output: {MODEL.output_shape}")
                print(f"  Parameters: {MODEL.count_params():,}")
            else:
                raise Exception("No SavedModel directory found")
        except Exception as e3:
            print(f"✗ Error: Could not load model from any format")
            print(f"  .keras error: {e}")
            print(f"  .h5 error: {e2}")
            print(f"  SavedModel error: {e3}")
            MODEL = None

if MODEL is not None:
    # Test the model works
    try:
        test_input = np.zeros((1, 28, 28, 1), dtype=np.float32)
        test_output = MODEL.predict(test_input, verbose=0)
        print(f"✓ Model test successful! Output shape: {test_output.shape}")
    except Exception as e:
        print(f"⚠ Model loaded but prediction test failed: {e}")
        MODEL = None

print("="*60)

@app.route('/api/health', methods=['GET'])
def health():
    model_status = MODEL is not None
    if model_status:
        try:
            # Quick test to ensure model is actually usable
            test_input = np.zeros((1, 28, 28, 1), dtype=np.float32)
            MODEL.predict(test_input, verbose=0)
            model_working = True
        except Exception as e:
            model_working = False
            print(f"Model health check failed: {e}")
    else:
        model_working = False
    
    return jsonify({
        'status': 'healthy' if model_status and model_working else 'degraded',
        'model_loaded': model_status,
        'model_working': model_working
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        if MODEL is None:
            print("❌ ERROR: Model not loaded")
            return jsonify({'error': 'Model not loaded. Please check server logs.'}), 500
        
        print("\n" + "="*60)
        print("📥 NEW PREDICTION REQUEST")
        
        # Get image data
        data = request.get_json()
        if not data or 'image' not in data:
            return jsonify({'error': 'No image data'}), 400
        
        image_data = data['image']
        if 'base64,' in image_data:
            image_data = image_data.split('base64,')[1]
        
        # Decode image
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes))
        print(f"1. Received: {image.size} pixels, {image.mode} mode")
        
        # Handle RGBA -> RGB with white background
        if image.mode == 'RGBA':
            bg = Image.new('RGB', image.size, (255, 255, 255))
            bg.paste(image, mask=image.split()[3])
            image = bg
            print("2. Converted RGBA to RGB")
        
        # Convert to grayscale
        image = image.convert('L')
        img_array = np.array(image, dtype=np.float32)
        print(f"3. Grayscale: range [{img_array.min():.0f}, {img_array.max():.0f}], mean {img_array.mean():.1f}")
        
        # Invert colors (canvas: black on white, MNIST: white on black)
        if img_array.mean() > 127:
            img_array = 255 - img_array
            print("4. Inverted colors (white bg → black bg)")
        
        # Find bounding box and crop to content
        threshold_for_bbox = 30
        rows = np.any(img_array > threshold_for_bbox, axis=1)
        cols = np.any(img_array > threshold_for_bbox, axis=0)
        
        if rows.any() and cols.any():
            rmin, rmax = np.where(rows)[0][[0, -1]]
            cmin, cmax = np.where(cols)[0][[0, -1]]
            
            # Add margin
            margin = 20
            rmin = max(0, rmin - margin)
            rmax = min(img_array.shape[0], rmax + margin)
            cmin = max(0, cmin - margin)
            cmax = min(img_array.shape[1], cmax + margin)
            
            img_array = img_array[rmin:rmax, cmin:cmax]
            print(f"5. Cropped to content: {img_array.shape}")
        else:
            print("5. No content detected, using full image")
        
        # Make square by padding to maintain aspect ratio
        h, w = img_array.shape
        if h > w:
            pad_left = (h - w) // 2
            pad_right = h - w - pad_left
            img_array = np.pad(img_array, ((0, 0), (pad_left, pad_right)), 'constant', constant_values=0)
        elif w > h:
            pad_top = (w - h) // 2
            pad_bottom = w - h - pad_top
            img_array = np.pad(img_array, ((pad_top, pad_bottom), (0, 0)), 'constant', constant_values=0)
        print(f"6. Made square: {img_array.shape}")
        
        # Resize to 20x20 (leaving room for padding)
        img_resized = cv2.resize(img_array, (20, 20), interpolation=cv2.INTER_AREA)
        print(f"7. Resized to 20x20")
        
        # Add padding to make 28x28 (4 pixels on each side)
        img_padded = np.pad(img_resized, ((4, 4), (4, 4)), 'constant', constant_values=0)
        print(f"8. Padded to 28x28")
        
        # Normalize to [0, 1]
        img_normalized = img_padded / 255.0
        print(f"9. Normalized: range [{img_normalized.min():.3f}, {img_normalized.max():.3f}]")
        
        # Reshape for model (1, 28, 28, 1)
        img_input = img_normalized.reshape(1, 28, 28, 1)
        
        # Save debug image
        try:
            debug_img = (img_padded).astype(np.uint8)
            Image.fromarray(debug_img).save('debug_final.png')
            print("10. Saved debug image: debug_final.png")
        except:
            pass
        
        # Predict
        print("11. Running inference...")
        predictions = MODEL.predict(img_input, verbose=0)
        
        predicted = int(np.argmax(predictions[0]))
        confidence = float(predictions[0][predicted] * 100)
        probs = predictions[0].tolist()
        
        print(f"\n✅ RESULT: Digit {predicted} with {confidence:.1f}% confidence")
        print(f"   Top 3 predictions:")
        top3 = np.argsort(predictions[0])[-3:][::-1]
        for idx in top3:
            print(f"     {idx}: {predictions[0][idx]*100:.1f}%")
        print("="*60 + "\n")
        
        return jsonify({
            'predicted': predicted,
            'confidence': round(confidence, 1),
            'probs': [round(p, 4) for p in probs]
        })
    
    except Exception as e:
        error_msg = str(e)
        print(f"\n❌ ERROR: {error_msg}")
        import traceback
        traceback.print_exc()
        print("="*60 + "\n")
        return jsonify({
            'error': f'Prediction failed: {error_msg}',
            'details': 'Check server logs for more information'
        }), 500

@app.route('/api/model-info', methods=['GET'])
def model_info():
    if MODEL is None:
        return jsonify({
            'error': 'Model not loaded',
            'message': 'The model failed to load. Check server logs for details.'
        }), 500
    try:
        return jsonify({
            'input_shape': str(MODEL.input_shape),
            'output_shape': str(MODEL.output_shape),
            'total_params': int(MODEL.count_params()),
            'layers': len(MODEL.layers)
        })
    except Exception as e:
        return jsonify({
            'error': 'Model info unavailable',
            'message': str(e)
        }), 500

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🚀 HANDWRITTEN DIGIT RECOGNITION API")
    print("="*60)
    print("📍 Endpoints:")
    print("   • Health:  http://localhost:5000/api/health")
    print("   • Predict: http://localhost:5000/api/predict")
    print("   • Info:    http://localhost:5000/api/model-info")
    print("="*60)
    print("✓ Server starting on port 5000...")
    print("="*60 + "\n")
    
    # Use production settings on Render, development locally
    import os
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('RENDER') is None  # Debug only if not on Render
    
    app.run(debug=debug, host='0.0.0.0', port=port)
