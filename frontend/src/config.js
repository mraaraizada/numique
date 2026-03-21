/**
 * API Configuration
 * Configure the backend API endpoint
 */

// Use environment variable for backend URL
// Set VITE_API_URL in Vercel to: https://numique.onrender.com
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const API_ENDPOINTS = {
  PREDICT: `${API_BASE_URL}/api/predict`,
  HEALTH: `${API_BASE_URL}/api/health`,
  MODEL_INFO: `${API_BASE_URL}/api/model-info`
}
