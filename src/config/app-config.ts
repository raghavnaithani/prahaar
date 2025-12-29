/**
 * APPLICATION CONFIGURATION
 * All toggles, features, and constants
 */

export const APP_CONFIG = {
  // App Metadata
  name: "LEO TACTICAL",
  version: "1.0.0",
  apiVersion: "v1",

  // Feature Flags
  features: {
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
  },

  // Security
  security: {
    enforceRootDetection: true,
    enforceJailbreakDetection: true,
    certificatePinning: true,
    requestSigning: true,
    screenshotPrevention: true,
    sessionTimeout: 15 * 60 * 1000, // 15 minutes
    tokenRefreshInterval: 5 * 60 * 1000, // 5 minutes
  },

  // Tracking & Location
  location: {
    updateInterval: 5000, // 5 seconds
    minAccuracy: 20, // meters
    maxAge: 60000, // 1 minute
  },

  // 3D Pose Estimation
  pose: {
    confidenceThreshold: 0.7,
    minFaceSize: 100, // pixels
    maxFaceSize: 1000,
    livenessThreshold: 0.8,
  },

  // Map
  map: {
    provider: "mapbox", // or "google"
    center: {
      latitude: 37.7749,
      longitude: -122.4194, // San Francisco
    },
    zoom: 13,
    trackingUpdateInterval: 2000,
  },

  // Database
  database: {
    name: "leo-tactical.db",
    encrypted: true,
  },

  // Sync
  sync: {
    batchSize: 50,
    maxRetries: 3,
    retryDelay: 5000,
    priorityWeights: {
      critical: 10,
      high: 5,
      normal: 1,
      low: 0,
    },
  },

  // UI
  ui: {
    theme: "dark",
    hapticFeedback: true,
    animations: true,
  },
}
