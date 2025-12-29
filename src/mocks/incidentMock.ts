import type { IncidentReport } from "@types/index"

export const mockIncidentService = {
  async createIncident(report: Omit<IncidentReport, "id" | "createdAt" | "updatedAt">): Promise<IncidentReport> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...report,
          id: "INC_" + Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        })
      }, 400)
    })
  },

  async getIncidents(officerId: string): Promise<IncidentReport[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: "INC_1234567890",
            officerId,
            type: "felony_stop",
            location: { latitude: 40.7128, longitude: -74.006, timestamp: Date.now() },
            description: "Suspect matching watchlist apprehended",
            suspects: ["suspect_001"],
            evidence: ["EVD_001", "EVD_002"],
            status: "closed",
            createdAt: Date.now() - 86400000,
            updatedAt: Date.now() - 3600000,
          },
        ])
      }, 500)
    })
  },
}
