import type { Suspect, Location } from "@types/index"

export const MOCK_SUSPECTS: Suspect[] = [
  {
    id: "suspect_001",
    name: "Victor Petrov",
    threatLevel: "critical",
    isWanted: true,
    knownLocations: [
      { latitude: 40.7128, longitude: -74.006, timestamp: Date.now() - 3600000 },
      { latitude: 40.7138, longitude: -74.005, timestamp: Date.now() - 1800000 },
    ],
    lastSeen: { latitude: 40.7148, longitude: -74.004, timestamp: Date.now() },
    predictedRoute: [
      { latitude: 40.7148, longitude: -74.004, timestamp: Date.now() },
      { latitude: 40.715, longitude: -74.0035, timestamp: Date.now() + 300000 },
      { latitude: 40.716, longitude: -74.002, timestamp: Date.now() + 600000 },
    ],
  },
  {
    id: "suspect_002",
    name: "Elena Volkov",
    threatLevel: "high",
    isWanted: true,
    knownLocations: [{ latitude: 40.72, longitude: -73.99, timestamp: Date.now() - 7200000 }],
    lastSeen: { latitude: 40.722, longitude: -73.988, timestamp: Date.now() },
  },
]

export const mockTrackingService = {
  async getSuspects(): Promise<Suspect[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(MOCK_SUSPECTS), 600)
    })
  },

  async trackSuspect(suspectId: string): Promise<Location> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const suspect = MOCK_SUSPECTS.find((s) => s.id === suspectId)
        if (suspect?.lastSeen) {
          resolve({
            latitude: suspect.lastSeen.latitude + (Math.random() - 0.5) * 0.001,
            longitude: suspect.lastSeen.longitude + (Math.random() - 0.5) * 0.001,
            timestamp: Date.now(),
          })
        }
      }, 400)
    })
  },

  async getPredictedRoute(suspectId: string): Promise<Location[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const suspect = MOCK_SUSPECTS.find((s) => s.id === suspectId)
        resolve(suspect?.predictedRoute || [])
      }, 500)
    })
  },

  async checkWatchlist(faceTemplate: ArrayBuffer): Promise<Suspect | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_SUSPECTS[0])
      }, 800)
    })
  },
}
