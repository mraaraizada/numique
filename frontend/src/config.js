/**
 * API Configuration
 * Configure the backend API endpoint
 */

// Use environment variable if available, otherwise default to localhost
// In production (Vercel), use relative path to serverless functions
export const API_BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD ? '' : 'http://localhost:5000')

export const API_ENDPOINTS = {
  PREDICT: `${API_BASE_URL}/api/predict`,
  HEALTH: `${API_BASE_URL}/api/health`,
  MODEL_INFO: `${API_BASE_URL}/api/model-info`
}
