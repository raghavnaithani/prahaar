/**
 * 3D POSE ESTIMATION SERVICE
 * Manages real-time head pose detection and liveness verification
 */

import type { Pose3D } from "@/src/types/index"

export interface PoseFrame {
  timestamp: number
  pose: Pose3D
  valid: boolean
}

class Pose3DService {
  private poseHistory: PoseFrame[] = []
  private readonly maxHistorySize = 50

  /**
   * Add a pose frame to the history
   */
  addFrame(pose: Pose3D, timestamp: number = Date.now()): void {
    this.poseHistory.push({
      timestamp,
      pose,
      valid: this.validatePose(pose),
    })

    if (this.poseHistory.length > this.maxHistorySize) {
      this.poseHistory.shift()
    }
  }

  /**
   * Validate pose data quality
   */
  private validatePose(pose: Pose3D): boolean {
    return pose.confidence > 0.5 && Math.abs(pose.pitch) <= 90 && Math.abs(pose.yaw) <= 90 && Math.abs(pose.roll) <= 90
  }

  /**
   * Get pose range (variation in movement)
   */
  getPoseRange(duration = 5000): { yaw: number; pitch: number; roll: number } {
    const now = Date.now()
    const validFrames = this.poseHistory.filter((f) => now - f.timestamp <= duration && f.valid)

    if (validFrames.length === 0) {
      return { yaw: 0, pitch: 0, roll: 0 }
    }

    const yawValues = validFrames.map((f) => f.pose.yaw)
    const pitchValues = validFrames.map((f) => f.pose.pitch)
    const rollValues = validFrames.map((f) => f.pose.roll)

    return {
      yaw: Math.max(...yawValues) - Math.min(...yawValues),
      pitch: Math.max(...pitchValues) - Math.min(...pitchValues),
      roll: Math.max(...rollValues) - Math.min(...rollValues),
    }
  }

  /**
   * Check if sufficient pose variation exists for liveness
   */
  isLivenessDetected(minYaw = 20, minPitch = 15, minRoll = 10): boolean {
    const range = this.getPoseRange()
    return range.yaw > minYaw && range.pitch > minPitch && range.roll > minRoll
  }

  /**
   * Get average confidence of recent frames
   */
  getAverageConfidence(duration = 5000): number {
    const now = Date.now()
    const validFrames = this.poseHistory.filter((f) => now - f.timestamp <= duration && f.valid)

    if (validFrames.length === 0) return 0

    const sum = validFrames.reduce((acc, f) => acc + f.pose.confidence, 0)
    return sum / validFrames.length
  }

  /**
   * Get smoothed pose estimate
   */
  getSmoothedPose(windowSize = 5): Pose3D | null {
    if (this.poseHistory.length < windowSize) return null

    const recentFrames = this.poseHistory.slice(-windowSize).filter((f) => f.valid)
    if (recentFrames.length === 0) return null

    const avgPitch = recentFrames.reduce((sum, f) => sum + f.pose.pitch, 0) / recentFrames.length
    const avgYaw = recentFrames.reduce((sum, f) => sum + f.pose.yaw, 0) / recentFrames.length
    const avgRoll = recentFrames.reduce((sum, f) => sum + f.pose.roll, 0) / recentFrames.length
    const avgConfidence = recentFrames.reduce((sum, f) => sum + f.pose.confidence, 0) / recentFrames.length

    return {
      x: 0,
      y: 0,
      z: 50,
      pitch: avgPitch,
      yaw: avgYaw,
      roll: avgRoll,
      confidence: avgConfidence,
    }
  }

  /**
   * Clear history
   */
  reset(): void {
    this.poseHistory = []
  }

  /**
   * Get full history
   */
  getHistory(): PoseFrame[] {
    return [...this.poseHistory]
  }
}

export const pose3dService = new Pose3DService()
