/**
 * IDENTITY VERIFICATION MOCK
 * Simulates face recognition and watchlist matching
 */

import type { Suspect } from "@/src/types/index"

const MOCK_WATCHLIST: Suspect[] = [
  {
    id: "SUSP_001",
    name: "James Anderson",
    threatLevel: "critical",
    isWanted: true,
    knownLocations: [],
    faceTemplate: undefined,
  },
  {
    id: "SUSP_002",
    name: "Maria Santos",
    threatLevel: "high",
    isWanted: true,
    knownLocations: [],
  },
  {
    id: "SUSP_003",
    name: "David Chen",
    threatLevel: "medium",
    isWanted: false,
    knownLocations: [],
  },
]

export const identityMock = {
  /**
   * Check face against watchlist with similarity scoring
   */
  checkWatchlist: async (faceTemplate: ArrayBuffer | Uint8Array): Promise<any> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate match with random selection
        const hasMatch = Math.random() > 0.3 // 70% chance of match
        if (hasMatch) {
          const suspect = MOCK_WATCHLIST[Math.floor(Math.random() * MOCK_WATCHLIST.length)]
          resolve({
            matched: true,
            suspect,
            similarity: 0.75 + Math.random() * 0.2, // 75-95%
            matchDetails: {
              matchedFeatures: Math.floor(Math.random() * 50) + 40,
              totalFeatures: 78,
            },
          })
        } else {
          resolve({
            matched: false,
            similarity: Math.random() * 0.5, // 0-50%
          })
        }
      }, 500)
    })
  },

  /**
   * Validate face quality and liveness
   */
  validateFaceQuality: async (
    frameData: any,
  ): Promise<{
    quality: number
    isLive: boolean
    issues: string[]
  }> => {
    return {
      quality: 0.85 + Math.random() * 0.15,
      isLive: true,
      issues: [],
    }
  },

  /**
   * Get suspect details by ID
   */
  getSuspectDetails: async (suspectId: string): Promise<Suspect | null> => {
    return MOCK_WATCHLIST.find((s) => s.id === suspectId) || null
  },
}
