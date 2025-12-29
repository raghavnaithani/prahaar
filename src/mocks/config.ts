/**
 * MOCK BACKEND CONFIGURATION
 * This file contains all mock API responses and can be easily swapped
 * with real backend API calls by replacing the functions.
 */

export const MOCK_API_BASE_URL = "https://api.leo-tactical.local/v1"
export const MOCK_DEVICE_ID = "DEV_" + Math.random().toString(36).substr(2, 9).toUpperCase()

// Easy swap point: Replace these with real API calls
export const mockApiConfig = {
  baseURL: MOCK_API_BASE_URL,
  timeout: 5000,
  useCache: true,
  mockDelay: 300, // Simulate network latency
}

export const MOCK_FEATURES = {
  biometricAuth: true,
  offlineMode: true,
  encryption: true,
  e2eMessaging: true,
  liveTracking: true,
  threeDPoseEstimation: true,
  watchlistMatching: true,
  routePrediction: true,
  incidentReporting: true,
  evidenceCapture: true,
}
