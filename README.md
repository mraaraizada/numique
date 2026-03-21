# Handwritten Digit Recognition using Deep Learning

A full-stack machine learning application with a modern React frontend and Flask backend for real-time handwritten digit recognition.

## 🚀 Deployment (RECOMMENDED)

### Hybrid Setup: Frontend (Vercel) + Backend (Render)
**Best approach for ML applications!**

See `HYBRID_DEPLOYMENT.md` for complete step-by-step guide.

**Quick steps:**
1. Deploy backend to Render.com
2. Deploy frontend to Vercel
3. Connect them via environment variable

### Other Options
- **All on Vercel:** See `VERCEL_COMPLETE_GUIDE.md` (has 50MB model limit)
- **All on Render:** See `RENDER_DEPLOYMENT.md`

## 🚀 Local Development

### Install Dependencies

**For deployment (no pygame):**
```bash
pip install -r requirements.txt
```

**For local development with pygame interface:**
```bash
pip install -r requirements-local.txt
```

### Start Backend (Terminal 1)
```bash
python backend_api.py
```

### Start Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```

### Open Browser
Navigate to `http://localhost:5173`

## 📖 Documentation

- **Quick Start**: See `QUICK_START.md` for fastest setup
- **Detailed Setup**: See `SETUP_GUIDE.md` for comprehensive instructions
- **Full Documentation**: See `INTEGRATION_README.md` for architecture details
- **Original Interface**: Run `python interface.py` for Pygame version

# Dataset
The dataset that I used is MNIST as it has a good number of training examples that allowed me to build a powerful and accurate model.

![image](https://user-images.githubusercontent.com/73419491/211145461-cc2aee2e-e397-418c-9aea-26ab4c7923c6.png)

# Interfaces

## Modern Web Interface (Numique)
- React-based web application with professional UI
- Interactive HTML5 canvas for drawing
- Real-time predictions via Flask API
- Confidence visualization and probability distribution
- Model architecture viewer and training statistics

## Original Pygame Interface
- Desktop application using Pygame
- Interactive window for drawing digits
- Pressing the key <kbd>c</kbd> clears the window
- Run with: `python interface.py`

![screenshot 1](https://user-images.githubusercontent.com/73419491/211146205-c206ea5f-f2ef-4e91-aa98-127c2d2a1a33.PNG)

# Details on the model
1) The model is built using Convolutional Neural Networks with a total of 3 layers including the output layer and Dropout(to prevent overfitting).
2) For the hidden layers activation used is 'ReLU' and for the output/classification the activation is 'softmax'.
3) The model is trained using Keras Sequential API with training accuracy of 99.84% and testing accuracy of 98.98%
4) It can clssify most of the digits pretty accurately even with a few irregularities(as shown below).

![screenshot 2](https://user-images.githubusercontent.com/73419491/211147116-14674f84-360a-4786-a08f-f35c22d69334.PNG)
