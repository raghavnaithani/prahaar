/**
 * ALERT SERVICE
 * Manages real-time alert generation, routing, and delivery
 */

import { useAlertStore } from "@/src/store/alertStore"
import type { Alert, Suspect, Location } from "@/src/types/index"

class AlertService {
  /**
   * Generate alert for watchlist match
   */
  generateWatchlistAlert(suspect: Suspect, matchScore: number, location?: Location): Alert {
    const severity = matchScore > 0.9 ? "critical" : matchScore > 0.75 ? "warning" : "info"

    return {
      id: `ALERT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: "watchlist_match",
      severity,
      title: suspect.threatLevel === "critical" ? "CRITICAL THREAT DETECTED" : "WATCHLIST MATCH",
      message: `${suspect.name} matched with ${(matchScore * 100).toFixed(1)}% confidence`,
      location,
      suspectId: suspect.id,
      createdAt: Date.now(),
      acknowledged: false,
    }
  }

  /**
   * Generate alert for suspect detected in area
   */
  generateSuspectDetectedAlert(suspect: Suspect, location: Location): Alert {
    return {
      id: `ALERT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: "suspect_detected",
      severity: suspect.threatLevel === "critical" ? "critical" : "warning",
      title: `SUSPECT DETECTED: ${suspect.name.toUpperCase()}`,
      message: `${suspect.name} detected in operational area`,
      location,
      suspectId: suspect.id,
      createdAt: Date.now(),
      acknowledged: false,
    }
  }

  /**
   * Generate alert for location breach
   */
  generateLocationBreachAlert(location: Location, description: string): Alert {
    return {
      id: `ALERT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: "location_breach",
      severity: "warning",
      title: "LOCATION BREACH ALERT",
      message: description,
      location,
      createdAt: Date.now(),
      acknowledged: false,
    }
  }

  /**
   * Generate alert for officer duress
   */
  generateOfficerDuressAlert(location: Location): Alert {
    return {
      id: `ALERT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: "officer_duress",
      severity: "critical",
      title: "OFFICER DURESS SIGNAL ACTIVATED",
      message: "Immediate assistance required",
      location,
      createdAt: Date.now(),
      acknowledged: false,
    }
  }

  /**
   * Dispatch alert to all officers
   */
  dispatchAlert(alert: Alert): void {
    useAlertStore.getState().addAlert(alert)

    // In production: send to backend for distribution to all officers
    console.log("[v0] Alert dispatched:", alert.title)
  }

  /**
   * Check for geofence violations
   */
  checkGeofences(officerLocation: Location, suspects: Map<string, Suspect>): Alert[] {
    const alerts: Alert[] = []
    const GEOFENCE_RADIUS = 0.01 // ~1km at equator

    suspects.forEach((suspect) => {
      if (!suspect.lastSeen) return

      const latDiff = Math.abs(suspect.lastSeen.latitude - officerLocation.latitude)
      const lonDiff = Math.abs(suspect.lastSeen.longitude - officerLocation.longitude)
      const distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff)

      if (distance < GEOFENCE_RADIUS) {
        const alert = this.generateSuspectDetectedAlert(suspect, suspect.lastSeen)
        alerts.push(alert)
      }
    })

    return alerts
  }

  /**
   * Check for route interception opportunities
   */
  checkRouteInterception(
    officerLocation: Location,
    suspectRoute: Location[],
    interceptThreshold = 0.005,
  ): Location | null {
    for (const routePoint of suspectRoute) {
      const latDiff = Math.abs(routePoint.latitude - officerLocation.latitude)
      const lonDiff = Math.abs(routePoint.longitude - officerLocation.longitude)
      const distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff)

      if (distance < interceptThreshold) {
        return routePoint
      }
    }
    return null
  }
}

export const alertService = new AlertService()
