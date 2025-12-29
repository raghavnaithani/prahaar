/**
 * AI-based Route Prediction for Suspects
 * Predicts likely paths based on known locations and traffic patterns
 */

import type { Location, Suspect } from "@types/index"

export interface RouteNode {
  location: Location
  probability: number
  estimatedArrival: number
}

export const predictSuspectRoute = (suspect: Suspect, currentLocation: Location): RouteNode[] => {
  const routeNodes: RouteNode[] = []

  // Analyze historical movement patterns
  if (suspect.knownLocations.length < 2) {
    return []
  }

  // Calculate average velocity vector
  const recentLocations = suspect.knownLocations.slice(-10)
  const velocityLat =
    (recentLocations[recentLocations.length - 1].latitude - recentLocations[0].latitude) / (recentLocations.length - 1)
  const velocityLon =
    (recentLocations[recentLocations.length - 1].longitude - recentLocations[0].longitude) /
    (recentLocations.length - 1)

  // Project future positions
  for (let i = 1; i <= 5; i++) {
    const projectedLat = currentLocation.latitude + velocityLat * i
    const projectedLon = currentLocation.longitude + velocityLon * i

    routeNodes.push({
      location: {
        latitude: projectedLat,
        longitude: projectedLon,
        timestamp: Date.now() + i * 300000, // 5 minute intervals
      },
      probability: Math.max(0.4, 1 - i * 0.15), // Decreasing confidence
      estimatedArrival: Date.now() + i * 300000,
    })
  }

  return routeNodes
}

export const calculateInterceptionPoints = (suspectRoute: Location[], officerLocation: Location): Location[] => {
  const interceptionPoints: Location[] = []

  suspectRoute.forEach((point) => {
    const distance = calculateDistance(officerLocation, point)
    if (distance < 5) {
      interceptionPoints.push(point)
    }
  })

  return interceptionPoints
}

export const calculateDistance = (loc1: Location, loc2: Location): number => {
  const R = 6371 // Earth radius in km
  const dLat = ((loc2.latitude - loc1.latitude) * Math.PI) / 180
  const dLon = ((loc2.longitude - loc1.longitude) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((loc1.latitude * Math.PI) / 180) *
      Math.cos((loc2.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
