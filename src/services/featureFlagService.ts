/**
 * FEATURE FLAG SERVICE
 * Role-based feature access control
 */

import { useAuthStore } from "@/src/store/authStore"
import { apiService } from "./apiService"

class FeatureFlagService {
  private flags: Record<string, boolean> = {}

  async initialize(officerId: string, rank: string): Promise<void> {
    try {
      const response = await apiService.getFeatureFlags(officerId, rank)
      this.flags = response.flags
    } catch (error) {
      console.error("Failed to initialize feature flags:", error)
    }
  }

  isFeatureEnabled(featureName: string): boolean {
    return this.flags[featureName] ?? false
  }

  hasAccess(resource: string): boolean {
    const auth = useAuthStore.getState()
    const rank = auth.officer?.rank || "Officer"

    const accessMap: Record<string, string[]> = {
      liveTracking: ["Detective", "Captain"],
      incidentReporting: ["Officer", "Detective", "Captain"],
      evidenceCapture: ["Officer", "Detective", "Captain"],
      e2eMessaging: ["Detective", "Captain"],
      routePrediction: ["Detective", "Captain"],
      auditLogAccess: ["Captain"],
    }

    return accessMap[resource]?.includes(rank) ?? false
  }

  getAvailableFeatures(): string[] {
    return Object.keys(this.flags).filter((key) => this.flags[key])
  }
}

export const featureFlagService = new FeatureFlagService()
