import type { Location, Suspect, IncidentReport } from "@/src/types/index"

export interface MapboxLayerStyle {
  circleRadius: number | number[]
  circleColor: string
  circleOpacity: number | number[]
  circlePitchAlignment?: string
}

export interface AnimatedMarker {
  id: string
  type: "suspect" | "unit" | "incident"
  location: Location
  threatLevel?: string
  status?: string
}

export class MapboxService {
  static MAPBOX_TOKEN =
    process.env.EXPO_PUBLIC_MAPBOX_TOKEN || "pk.eyJ1IjoibGVvLWFpIiwiYSI6ImNsdzAwMDAwMDAwMDAwMCJ9.xxxxxxxxxx"

  /**
   * Create 3D pulsing ring layer for suspect tracking
   */
  static createPulsingRingStyle(color = "#FFD700"): MapboxLayerStyle {
    return {
      circleRadius: ["interpolate", ["linear"], ["zoom"], 10, 5, 16, 30, 18, 50],
      circleColor: color,
      circleOpacity: ["step", ["feature-state", "pulse"], 0.1, 1, 0.3],
      circlePitchAlignment: "map",
    }
  }

  /**
   * Generate GeoJSON for suspect locations with threat indicators
   */
  static generateSuspectGeoJSON(suspects: Map<string, Suspect>) {
    return {
      type: "FeatureCollection",
      features: Array.from(suspects.values()).map((suspect) => ({
        type: "Feature",
        id: suspect.id,
        geometry: {
          type: "Point",
          coordinates: suspect.lastSeen
            ? [suspect.lastSeen.longitude, suspect.lastSeen.latitude]
            : [-122.4194, 37.7749],
        },
        properties: {
          name: suspect.name,
          threatLevel: suspect.threatLevel,
          isWanted: suspect.isWanted,
          lastSeen: suspect.lastSeen?.timestamp,
        },
      })),
    }
  }

  /**
   * Generate GeoJSON for route visualization with polyline
   */
  static generateRouteGeoJSON(route: Location[]) {
    return {
      type: "Feature",
      geometry: {
        type: "LineString",
        coordinates: route.map((loc) => [loc.longitude, loc.latitude]),
      },
      properties: {},
    }
  }

  /**
   * Generate GeoJSON for predicted route waypoints
   */
  static generateWaypointsGeoJSON(waypoints: Location[]) {
    return {
      type: "FeatureCollection",
      features: waypoints.map((waypoint, idx) => ({
        type: "Feature",
        id: `waypoint-${idx}`,
        geometry: {
          type: "Point",
          coordinates: [waypoint.longitude, waypoint.latitude],
        },
        properties: {
          index: idx,
          isStart: idx === 0,
          isEnd: idx === waypoints.length - 1,
        },
      })),
    }
  }

  /**
   * Calculate animated vehicle position along route
   */
  static calculateAnimatedPosition(
    startLoc: Location,
    endLoc: Location,
    progress: number, // 0-1
  ): Location {
    return {
      latitude: startLoc.latitude + (endLoc.latitude - startLoc.latitude) * progress,
      longitude: startLoc.longitude + (endLoc.longitude - startLoc.longitude) * progress,
      timestamp: Date.now(),
    }
  }

  /**
   * Get layer style for different threat levels
   */
  static getThreatLevelColor(threatLevel: string): string {
    switch (threatLevel) {
      case "critical":
        return "#FF0000" // Red
      case "high":
        return "#FF6600" // Orange
      case "medium":
        return "#FFFF00" // Yellow
      case "low":
        return "#00FF00" // Green
      default:
        return "#0099FF" // Blue
    }
  }

  /**
   * Create incident marker GeoJSON
   */
  static generateIncidentGeoJSON(incidents: Map<string, IncidentReport>) {
    return {
      type: "FeatureCollection",
      features: Array.from(incidents.values()).map((incident) => ({
        type: "Feature",
        id: incident.id,
        geometry: {
          type: "Point",
          coordinates: [incident.location.longitude, incident.location.latitude],
        },
        properties: {
          type: incident.type,
          status: incident.status,
          severity: incident.severity,
          timestamp: incident.createdAt,
        },
      })),
    }
  }
}
