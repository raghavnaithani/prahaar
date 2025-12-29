/**
 * API SERVICE
 * Unified interface to mock API with error handling and caching
 */

import { mockApi } from "@/src/api/mock"
import type { Suspect, Location, Pose3D, IncidentReport } from "@/src/types/index"

class ApiService {
  private cache: Map<string, { data: any; timestamp: number }> = new Map()
  private cacheTimeout = 5 * 60 * 1000 // 5 minutes

  private getCached<T>(key: string): T | null {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data as T
    }
    this.cache.delete(key)
    return null
  }

  private setCached<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() })
  }

  // AUTH
  async login(badgeNumber: string, pin: string) {
    return mockApi.login(badgeNumber, pin)
  }

  async verifyBiometric(faceData: ArrayBuffer) {
    return mockApi.verifyBiometric(faceData)
  }

  async checkDeviceTrust(deviceId: string) {
    return mockApi.checkDeviceTrust(deviceId)
  }

  // IDENTITY
  async captureAndVerifyFace(faceData: ArrayBuffer, pose: Pose3D) {
    return mockApi.captureAndVerifyFace(faceData, pose)
  }

  async matchWatchlist(faceTemplate: string) {
    const cached = this.getCached<any>("watchlist")
    if (cached) return cached

    const result = await mockApi.matchWatchlist(faceTemplate)
    this.setCached("watchlist", result)
    return result
  }

  // TRACKING
  async getSuspectLocations(suspectId?: string) {
    const cacheKey = `suspects_${suspectId || "all"}`
    const cached = this.getCached<Suspect[]>(cacheKey)
    if (cached) return cached

    const result = await mockApi.getSuspectLocations(suspectId)
    this.setCached(cacheKey, result)
    return result
  }

  async updateOfficerLocation(location: Location) {
    return mockApi.updateOfficerLocation(location)
  }

  async getRouteOptions(startLat: number, startLng: number, endLat: number, endLng: number) {
    const cacheKey = `routes_${startLat}_${startLng}_${endLat}_${endLng}`
    const cached = this.getCached<any>(cacheKey)
    if (cached) return cached

    const result = await mockApi.getRouteOptions(startLat, startLng, endLat, endLng)
    this.setCached(cacheKey, result)
    return result
  }

  async predictSuspectMovement(suspectId: string) {
    return mockApi.predictSuspectMovement(suspectId)
  }

  // INCIDENTS
  async createIncident(officerId: string, type: string, location: Location, description: string) {
    const result = await mockApi.createIncident(officerId, type, location, description)
    this.cache.clear() // Invalidate incident cache
    return result
  }

  async getIncidents(officerId?: string) {
    const cacheKey = `incidents_${officerId || "all"}`
    const cached = this.getCached<any>(cacheKey)
    if (cached) return cached

    const result = await mockApi.getIncidents(officerId)
    this.setCached(cacheKey, result)
    return result
  }

  async updateIncident(incidentId: string, updates: Partial<IncidentReport>) {
    const result = await mockApi.updateIncident(incidentId, updates)
    this.cache.clear() // Invalidate cache
    return result
  }

  // EVIDENCE
  async captureEvidence(incidentId: string, type: "photo" | "video" | "audio" | "document", uri: string) {
    return mockApi.captureEvidence(incidentId, type, uri)
  }

  async getEvidenceVault(incidentId: string) {
    const cacheKey = `evidence_${incidentId}`
    const cached = this.getCached<any>(cacheKey)
    if (cached) return cached

    const result = await mockApi.getEvidenceVault(incidentId)
    this.setCached(cacheKey, result)
    return result
  }

  // ALERTS
  async getAlerts(officerId: string) {
    return mockApi.getAlerts(officerId)
  }

  async acknowledgeAlert(alertId: string) {
    return mockApi.acknowledgeAlert(alertId)
  }

  // MESSAGING
  async sendMessage(fromOfficerId: string, toOfficerId: string, message: string, encrypted = true) {
    return mockApi.sendMessage(fromOfficerId, toOfficerId, message, encrypted)
  }

  async getMessages(officerId: string) {
    return mockApi.getMessages(officerId)
  }

  // FEATURE FLAGS
  async getFeatureFlags(officerId: string, rank: string) {
    const cacheKey = `flags_${officerId}`
    const cached = this.getCached<any>(cacheKey)
    if (cached) return cached

    const result = await mockApi.getFeatureFlags(officerId, rank)
    this.setCached(cacheKey, result)
    return result
  }

  // AUDIT
  async logAction(officerId: string, action: string, details: Record<string, any>) {
    return mockApi.logAction(officerId, action, details, Date.now())
  }

  clearCache(): void {
    this.cache.clear()
  }
}

export const apiService = new ApiService()
