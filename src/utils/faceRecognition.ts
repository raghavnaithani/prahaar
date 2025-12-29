/**
 * Face Recognition & Liveness Detection
 * Provides biometric template extraction and watchlist matching
 */

import type { Pose3D } from "@types/index"

export interface BiometricTemplate {
  id: string
  faceVector: number[]
  enrollmentDate: number
  quality: number
}

// Simulated face embedding (in production, use TensorFlow.js or specialized model)
export const extractFaceTemplate = (faceData: any): number[] => {
  const embedding = new Array(128).fill(0)
  for (let i = 0; i < 128; i++) {
    embedding[i] = Math.random()
  }
  return embedding
}

export const calculateSimilarity = (template1: number[], template2: number[]): number => {
  let dotProduct = 0
  let norm1 = 0
  let norm2 = 0

  for (let i = 0; i < template1.length; i++) {
    dotProduct += template1[i] * template2[i]
    norm1 += template1[i] * template1[i]
    norm2 += template2[i] * template2[i]
  }

  return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2))
}

export const isLivenessPassed = (poseSequence: Pose3D[]): boolean => {
  if (poseSequence.length < 10) return false

  const yawValues = poseSequence.map((p) => p.yaw)
  const pitchValues = poseSequence.map((p) => p.pitch)

  const yawRange = Math.max(...yawValues) - Math.min(...yawValues)
  const pitchRange = Math.max(...pitchValues) - Math.min(...pitchValues)

  return yawRange > 20 && pitchRange > 15
}
