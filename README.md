# Numique - Handwritten Digit Recognition

<div align="center">
  <img src="frontend/src/logo.png" alt="Numique Logo" width="200"/>
</div>

## About The Project

Numique is a modern web application that uses deep learning to recognize handwritten digits in real-time. Built with a React frontend and Flask backend, it provides an intuitive interface for drawing digits and instantly seeing predictions with confidence scores.

The application uses a Convolutional Neural Network (CNN) trained on the MNIST dataset, achieving 99.84% training accuracy and 98.98% testing accuracy.

### Key Features

-  **Interactive Drawing Canvas** - Draw digits naturally with mouse or touch
-  **Real-time Predictions** - Instant digit recognition with confidence scores
-  **Probability Visualization** - See prediction confidence for all digits (0-9)
-  **Model Architecture Viewer** - Explore the CNN architecture and training stats
-  **Responsive Design** - Works seamlessly on desktop and mobile devices
-  **Production Ready** - Deployed with modern CI/CD practices

## Built With

### Frontend
- **React 18** - Modern UI library
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Lucide React** - Beautiful icons
- **CSS Modules** - Scoped styling

### Backend
- **Flask** - Python web framework
- **TensorFlow 2.13** - Deep learning framework
- **OpenCV** - Image processing
- **Gunicorn** - Production WSGI server
- **Flask-CORS** - Cross-origin resource sharing

### Machine Learning
- **CNN Architecture** - 3-layer convolutional neural network
- **MNIST Dataset** - 70,000 handwritten digit images
- **Keras Sequential API** - Model building and training
- **Dropout Regularization** - Prevents overfitting

### Deployment
- **Vercel** - Frontend hosting with global CDN
- **Render** - Backend hosting with Python support
- **Git** - Version control

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.11+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **npm or yarn** - Comes with Node.js
- **Git** - [Download Git](https://git-scm.com/)

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/numique.git
cd numique
```

### 2. Backend Setup

```bash
# Install Python dependencies
pip install -r requirements.txt

# Start the backend server
python backend_api.py
```

The backend will start on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:5173`

### 4. Open Your Browser

Navigate to `http://localhost:5173` and start drawing digits!

## Usage

### Drawing and Predicting

1. **Draw a Digit** - Use your mouse or touch to draw a digit (0-9) on the canvas
2. **Get Prediction** - Click "Predict" to see the AI's prediction
3. **View Confidence** - Check the confidence score and probability distribution
4. **Clear Canvas** - Click "Clear" to draw another digit

### Exploring the Model

1. Navigate to the **Architecture** page
2. View the CNN layer structure
3. See training statistics and accuracy metrics

### API Endpoints

The backend provides REST API endpoints:

- `GET /api/health` - Check server health
- `POST /api/predict` - Predict digit from image
- `GET /api/model-info` - Get model architecture info

Example API call:

```bash
curl -X POST https://numique.onrender.com/api/predict \
  -H "Content-Type: application/json" \
  -d '{"image": "data:image/png;base64,..."}'
```

## Project Structure

```
numique/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── TopBar.jsx
│   │   │   └── TopBar.module.css
│   │   ├── pages/           # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── ArchitecturePage.jsx
│   │   │   └── LoadingPage.jsx
│   │   ├── config.js        # API configuration
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── backend_api.py           # Flask backend server
├── bestmodel.h5             # Trained CNN model (H5 format)
├── bestmodel.keras          # Trained CNN model (Keras format)
├── train_model_proper.py    # Model training script
├── model_training.ipynb     # Training notebook
├── requirements.txt         # Python dependencies
├── requirements-local.txt   # Local dev dependencies
│
├── render.yaml              # Render deployment config
├── vercel.json              # Vercel deployment config
├── .python-version          # Python version specification
├── runtime.txt              # Runtime configuration
│
└── docs/                    # Documentation
    ├── HYBRID_DEPLOYMENT.md
    ├── VERCEL_COMPLETE_GUIDE.md
    ├── RENDER_DEPLOYMENT.md
    └── DEPLOYMENT_FIX.md
```

## Features in Detail

### 1. Interactive Drawing Canvas

- HTML5 Canvas with smooth drawing
- Adjustable brush size
- Touch and mouse support
- Real-time stroke rendering

### 2. CNN Model Architecture

**Layer Structure:**
- Input Layer: 28x28x1 (grayscale images)
- Conv2D Layer 1: 32 filters, 3x3 kernel, ReLU activation
- MaxPooling2D: 2x2 pool size
- Conv2D Layer 2: 64 filters, 3x3 kernel, ReLU activation
- Dense Layer: 128 units, ReLU activation
- Dropout: 0.5 (prevents overfitting)
- Output Layer: 10 units, Softmax activation

**Training Details:**
- Dataset: MNIST (60,000 training, 10,000 testing)
- Optimizer: Adam
- Loss: Categorical Crossentropy
- Metrics: Accuracy
- Training Accuracy: 99.84%
- Testing Accuracy: 98.98%

### 3. Image Preprocessing Pipeline

1. Convert canvas to grayscale
2. Invert colors (black on white → white on black)
3. Crop to content with margin
4. Resize to square aspect ratio
5. Scale to 20x20 pixels
6. Pad to 28x28 (MNIST format)
7. Normalize pixel values (0-1)
8. Reshape for model input

### 4. Real-time Predictions

- Sub-second inference time
- Confidence scores for all 10 digits
- Visual probability distribution
- Error handling and validation

## Performance

- **Model Size:** ~500KB (compressed)
- **Inference Time:** <100ms
- **Frontend Load Time:** <2s
- **API Response Time:** <200ms
- **Accuracy:** 98.98% on test set

## License

Distributed under the MIT License. See `LICENSE` for more information.