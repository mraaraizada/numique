"""
Vercel Serverless Function for Handwritten Digit Recognition
Backend API deployed as serverless functions on Vercel
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import base64
import io
import cv2
import os
import sys

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Load model (cached by Vercel)
MODEL = None

def load_model():
    global MODEL
    if MODEL is None:
        model_path = os.path.join(os.path.dirname(__file__), '..', 'bestmodel.h5')
        MODEL = tf.keras.models.load_model(model_path, compile=False)
    return MODEL

@app.route('/api/health', methods=['GET'])
def health():
    try:
        model = load_model()
        return jsonify({
            'status': 'healthy',
            'model_loaded': model is not None
        })
    except:
        return jsonify({
            'status': 'error',
            'model_loaded': False
        }), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        model = load_model()
        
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
        
        # Handle RGBA -> RGB with white background
        if image.mode == 'RGBA':
            bg = Image.new('RGB', image.size, (255, 255, 255))
            bg.paste(image, mask=image.split()[3])
            image = bg
        
        # Convert to grayscale
        image = image.convert('L')
        img_array = np.array(image, dtype=np.float32)
        
        # Invert colors
        if img_array.mean() > 127:
            img_array = 255 - img_array
        
        # Find bounding box and crop
        threshold_for_bbox = 30
        rows = np.any(img_array > threshold_for_bbox, axis=1)
        cols = np.any(img_array > threshold_for_bbox, axis=0)
        
        if rows.any() and cols.any():
            rmin, rmax = np.where(rows)[0][[0, -1]]
            cmin, cmax = np.where(cols)[0][[0, -1]]
            
            margin = 20
            rmin = max(0, rmin - margin)
            rmax = min(img_array.shape[0], rmax + margin)
            cmin = max(0, cmin - margin)
            cmax = min(img_array.shape[1], cmax + margin)
            
            img_array = img_array[rmin:rmax, cmin:cmax]
        
        # Make square
        h, w = img_array.shape
        if h > w:
            pad_left = (h - w) // 2
            pad_right = h - w - pad_left
            img_array = np.pad(img_array, ((0, 0), (pad_left, pad_right)), 'constant', constant_values=0)
        elif w > h:
            pad_top = (w - h) // 2
            pad_bottom = w - h - pad_top
            img_array = np.pad(img_array, ((pad_top, pad_bottom), (0, 0)), 'constant', constant_values=0)
        
        # Resize to 20x20
        img_resized = cv2.resize(img_array, (20, 20), interpolation=cv2.INTER_AREA)
        
        # Pad to 28x28
        img_padded = np.pad(img_resized, ((4, 4), (4, 4)), 'constant', constant_values=0)
        
        # Normalize
        img_normalized = img_padded / 255.0
        
        # Reshape for model
        img_input = img_normalized.reshape(1, 28, 28, 1)
        
        # Predict
        predictions = model.predict(img_input, verbose=0)
        
        predicted = int(np.argmax(predictions[0]))
        confidence = float(predictions[0][predicted] * 100)
        probs = predictions[0].tolist()
        
        return jsonify({
            'predicted': predicted,
            'confidence': round(confidence, 1),
            'probs': [round(p, 4) for p in probs]
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/model-info', methods=['GET'])
def model_info():
    try:
        model = load_model()
        return jsonify({
            'input_shape': str(model.input_shape),
            'output_shape': str(model.output_shape),
            'total_params': int(model.count_params()),
            'layers': len(model.layers)
        })
    except:
        return jsonify({'error': 'Model not loaded'}), 500

# Export for Vercel serverless
# Vercel will call this app directly
if __name__ != '__main__':
    # Running on Vercel
    pass
