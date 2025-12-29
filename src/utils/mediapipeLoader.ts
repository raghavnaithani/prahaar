/**
 * MediaPipe 3D Face Pose Estimation
 * Provides real-time 3D head pose estimation (pitch, yaw, roll)
 */

export interface FaceLandmark {
  x: number
  y: number
  z: number
  visibility: number
}

export interface FaceMesh {
  landmarks: FaceLandmark[]
  worldLandmarks: FaceLandmark[]
  rightEyeOpenness: number
  leftEyeOpenness: number
  mouthOpenness: number
}

export const estimatePose = (faceMesh: FaceMesh) => {
  const landmarks = faceMesh.worldLandmarks

  // Key landmark indices for pose estimation
  const nose = landmarks[0] // Center face
  const leftEye = landmarks[33] // Left eye outer corner
  const rightEye = landmarks[263] // Right eye outer corner
  const mouth = landmarks[0] // Mouth center

  // Simplified 3D pose estimation based on landmark positions
  const yaw = Math.atan2(leftEye.x - rightEye.x, Math.abs(leftEye.z - rightEye.z)) * (180 / Math.PI)
  const pitch =
    Math.atan2(landmarks[10].y - landmarks[152].y, Math.abs(landmarks[10].z - landmarks[152].z)) * (180 / Math.PI)
  const roll = Math.atan2(leftEye.y - rightEye.y, Math.abs(leftEye.x - rightEye.x)) * (180 / Math.PI)

  return {
    yaw: Math.max(-90, Math.min(90, yaw)),
    pitch: Math.max(-60, Math.min(60, pitch)),
    roll: Math.max(-45, Math.min(45, roll)),
    eyeOpenness: (faceMesh.leftEyeOpenness + faceMesh.rightEyeOpenness) / 2,
    mouthOpenness: faceMesh.mouthOpenness,
    confidence: 0.95,
  }
}

export const detectLiveness = (poseHistory: any[]) => {
  if (poseHistory.length < 5) return false

  const recentPoses = poseHistory.slice(-5)
  const yawRange = Math.max(...recentPoses.map((p) => p.yaw)) - Math.min(...recentPoses.map((p) => p.yaw))
  const pitchRange = Math.max(...recentPoses.map((p) => p.pitch)) - Math.min(...recentPoses.map((p) => p.pitch))
  const rollRange = Math.max(...recentPoses.map((p) => p.roll)) - Math.min(...recentPoses.map((p) => p.roll))

  // Face must move in all three axes to prove liveness
  return yawRange > 15 && pitchRange > 15 && rollRange > 10
}
