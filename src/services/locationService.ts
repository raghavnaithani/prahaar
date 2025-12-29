/**
 * LOCATION SERVICE
 * Real-time location tracking and updates
 */

import * as Location from "expo-location"
import { useTrackingStore } from "@/src/store/trackingStore"
import { apiService } from "./apiService"
import { auditService } from "./auditService"
import { useAuthStore } from "@/src/store/authStore"
import type { Location as LocationType } from "@/src/types/index"

class LocationService {
  private locationSubscription: Location.LocationSubscription | null = null

  async requestPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      return status === "granted"
    } catch (error) {
      console.error("Failed to request location permission:", error)
      return false
    }
  }

  async startTracking(): Promise<void> {
    const auth = useAuthStore.getState()
    if (!auth.officer) return

    try {
      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (location) => {
          const locationData: LocationType = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            timestamp: Date.now(),
            accuracy: location.coords.accuracy || undefined,
            heading: location.coords.heading || undefined,
          }

          // Update local store
          useTrackingStore.getState().updateSuspectLocation(auth.officer!.id, locationData)

          // Send to API (will be queued if offline)
          apiService.updateOfficerLocation(locationData)

          // Log for audit
          auditService.logAction(auth.officer!, "LOCATION_UPDATE", {
            lat: locationData.latitude,
            lng: locationData.longitude,
          })
        },
      )
    } catch (error) {
      console.error("Failed to start location tracking:", error)
    }
  }

  stopTracking(): void {
    if (this.locationSubscription) {
      this.locationSubscription.remove()
      this.locationSubscription = null
    }
  }

  async getCurrentLocation(): Promise<LocationType | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      })

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: Date.now(),
        accuracy: location.coords.accuracy || undefined,
        heading: location.coords.heading || undefined,
      }
    } catch (error) {
      console.error("Failed to get current location:", error)
      return null
    }
  }
}

export const locationService = new LocationService()
