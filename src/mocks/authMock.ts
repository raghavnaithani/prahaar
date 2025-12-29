import type { Officer } from "@types/index"
import { MOCK_DEVICE_ID } from "./config"

export const MOCK_OFFICERS: Record<string, Officer> = {
  officer_001: {
    id: "officer_001",
    badgeNumber: "NYPD-12847",
    name: "Agent Sarah Chen",
    rank: "Sergeant",
    department: "Field Operations",
    lastAuthenticated: Date.now(),
  },
  officer_002: {
    id: "officer_002",
    badgeNumber: "NYPD-15923",
    name: "Agent James Rodriguez",
    rank: "Detective",
    department: "Tactical Unit",
    lastAuthenticated: Date.now(),
  },
}

export const mockAuthService = {
  async login(badgeNumber: string, password: string): Promise<{ token: string; officer: Officer }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const officer = Object.values(MOCK_OFFICERS).find((o) => o.badgeNumber === badgeNumber)
        if (officer && password === "demo1234") {
          resolve({
            token: `TOKEN_${MOCK_DEVICE_ID}_${Date.now()}`,
            officer,
          })
        } else {
          throw new Error("Invalid credentials")
        }
      }, 500)
    })
  },

  async verifyBiometric(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 300)
    })
  },

  async validateToken(token: string): Promise<Officer | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const officer = Object.values(MOCK_OFFICERS)[0]
        resolve(officer)
      }, 200)
    })
  },
}
