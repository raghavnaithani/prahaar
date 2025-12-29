/**
 * MAP & TRACKING SERVICE
 * Handles map rendering, route calculations, and suspect positioning
 */

import type { Location, Suspect } from "@/src/types/index"

export interface MapBounds {
  north: number
  south: number
  east: number
  west: number
}

class MapService {
  private centerLat = 37.7749
  private centerLon = -122.4194
  private zoom = 13

  setCenter(lat: number, lon: number) {
    this.centerLat = lat
    this.centerLon = lon
  }

  setZoom(level: number) {
    this.zoom = Math.max(5, Math.min(20, level))
  }

  /**
   * Get visible bounds based on center and zoom
   */
  getMapBounds(): MapBounds {
    const latRange = 0.05 * (20 / this.zoom)
    const lonRange = 0.05 * (20 / this.zoom)

    return {
      north: this.centerLat + latRange,
      south: this.centerLat - latRange,
      east: this.centerLon + lonRange,
      west: this.centerLon - lonRange,
    }
  }

  /**
   * Convert lat/lon to screen coordinates
   */
  latLonToScreenCoords(lat: number, lon: number, screenWidth: number, screenHeight: number): { x: number; y: number } {
    const bounds = this.getMapBounds()
    const latRange = bounds.north - bounds.south
    const lonRange = bounds.east - bounds.west

    const x = ((lon - bounds.west) / lonRange) * screenWidth
    const y = ((bounds.north - lat) / latRange) * screenHeight

    return { x, y }
  }

  /**
   * Convert screen coordinates to lat/lon
   */
  screenCoordsToLatLon(x: number, y: number, screenWidth: number, screenHeight: number): { lat: number; lon: number } {
    const bounds = this.getMapBounds()
    const latRange = bounds.north - bounds.south
    const lonRange = bounds.east - bounds.west

    const lon = (x / screenWidth) * lonRange + bounds.west
    const lat = bounds.north - (y / screenHeight) * latRange

    return { lat, lon }
  }

  /**
   * Filter suspects visible in current map view
   */
  getVisibleSuspects(suspects: Map<string, Suspect>): Suspect[] {
    const bounds = this.getMapBounds()

    return Array.from(suspects.values()).filter((suspect) => {
      if (!suspect.lastSeen) return false

      return (
        suspect.lastSeen.latitude <= bounds.north &&
        suspect.lastSeen.latitude >= bounds.south &&
        suspect.lastSeen.longitude <= bounds.east &&
        suspect.lastSeen.longitude >= bounds.west
      )
    })
  }

  /**
   * Calculate interception points for suspect on given route
   */
  calculateInterceptionZones(
    suspectLocation: Location,
    predictedRoute: Location[],
    officerLocation: Location,
    interceptDistance = 0.005, // ~500m
  ): Location[] {
    const zones: Location[] = []

    predictedRoute.forEach((point) => {
      const latDiff = Math.abs(point.latitude - officerLocation.latitude)
      const lonDiff = Math.abs(point.longitude - officerLocation.longitude)
      const distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff)

      if (distance < interceptDistance) {
        zones.push(point)
      }
    })

    return zones
  }

  /**
   * Generate polyline from location array (simplified)
   */
  generatePolyline(locations: Location[]): string {
    // Simplified polyline generation
    return locations.map((l) => `${l.latitude.toFixed(4)},${l.longitude.toFixed(4)}`).join("|")
  }

  /**
   * Decode polyline (reverse of generatePolyline)
   */
  decodePolyline(polyline: string): Location[] {
    return polyline.split("|").map((coord) => {
      const [lat, lon] = coord.split(",").map(Number)
      return {
        latitude: lat,
        longitude: lon,
        timestamp: Date.now(),
      }
    })
  }
}

export const mapService = new MapService()
