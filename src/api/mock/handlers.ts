/**
 * UNIFIED MOCK API HANDLERS
 * All 10 modules' endpoints with simulated responses
 * Easy to swap with real API calls
 */

import type { Suspect, Location, Pose3D, IncidentReport, Alert } from "@/src/types/index"

const MOCK_DELAY = 300

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// MODULE 1: AUTHENTICATION & DEVICE TRUST
export const authHandlers = {
  login: async (badgeNumber: string, pin: string) => {
    await delay(MOCK_DELAY)
    if (badgeNumber === "12345" && pin === "0000") {
      return {
        success: true,
        officer: {
          id: "OFF_001",
          badgeNumber: "12345",
          name: "Officer John Smith",
          rank: "Detective",
          department: "SFPD",
          biometricTemplate: "biometric_template_001",
        },
        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        deviceId: "DEV_" + Math.random().toString(36).substr(2, 9),
      }
    }
    return { success: false, error: "Invalid credentials" }
  },

  verifyBiometric: async (faceData: ArrayBuffer) => {
    await delay(MOCK_DELAY)
    return {
      success: true,
      confidence: 0.98,
      officer: {
        id: "OFF_001",
        badgeNumber: "12345",
        name: "Officer John Smith",
        rank: "Detective",
        department: "SFPD",
      },
    }
  },

  checkDeviceTrust: async (deviceId: string) => {
    await delay(MOCK_DELAY)
    return {
      isTrusted: true,
      riskLevel: "low",
      lastVerified: Date.now() - 3600000,
      rootDetected: false,
      jailbroken: false,
    }
  },
}

// MODULE 2: IDENTITY VERIFICATION
export const identityHandlers = {
  captureAndVerifyFace: async (faceData: ArrayBuffer, pose: Pose3D) => {
    await delay(MOCK_DELAY)
    if (pose.confidence < 0.7) {
      return {
        success: false,
        error: "Face quality too low, please retake",
      }
    }
    return {
      success: true,
      livenessScore: 0.95,
      faceTemplate: Buffer.from(faceData).toString("base64"),
      pose: pose,
      timestamp: Date.now(),
    }
  },

  matchWatchlist: async (faceTemplate: string) => {
    await delay(MOCK_DELAY)
    const mockMatches = [
      {
        suspectId: "SUSP_001",
        name: "Suspect A",
        matchScore: 0.92,
        threatLevel: "high",
        knownAlias: ["John Doe", "Johnny D"],
        isWanted: true,
        warrants: ["Assault", "Grand Theft Auto"],
      },
      {
        suspectId: "SUSP_002",
        name: "Suspect B",
        matchScore: 0.78,
        threatLevel: "medium",
      },
    ]
    return {
      matches: mockMatches,
      totalMatches: mockMatches.length,
    }
  },

  scanQRCredential: async (qrData: string) => {
    await delay(MOCK_DELAY)
    return {
      success: true,
      credentialType: "badge",
      data: {
        badgeNumber: "12345",
        name: "Officer John Smith",
        department: "SFPD",
      },
    }
  },
}

// MODULE 3: LIVE 3D TRACKING & MAPS
export const trackingHandlers = {
  getSuspectLocations: async (suspectId?: string) => {
    await delay(MOCK_DELAY)
    const mockLocations: Suspect[] = [
      {
        id: "SUSP_001",
        name: "Suspect A",
        threatLevel: "high",
        isWanted: true,
        lastSeen: {
          latitude: 37.7749,
          longitude: -122.4194,
          timestamp: Date.now(),
          accuracy: 5,
          heading: 45,
        },
        knownLocations: [
          {
            latitude: 37.7749,
            longitude: -122.4194,
            timestamp: Date.now() - 300000,
            accuracy: 8,
          },
          {
            latitude: 37.7751,
            longitude: -122.4196,
            timestamp: Date.now() - 600000,
            accuracy: 10,
          },
        ],
        predictedRoute: [
          {
            latitude: 37.7749,
            longitude: -122.4194,
            timestamp: Date.now(),
          },
          {
            latitude: 37.7752,
            longitude: -122.4198,
            timestamp: Date.now() + 60000,
          },
          {
            latitude: 37.7755,
            longitude: -122.4202,
            timestamp: Date.now() + 120000,
          },
        ],
      },
      {
        id: "SUSP_002",
        name: "Suspect B",
        threatLevel: "medium",
        isWanted: false,
        lastSeen: {
          latitude: 37.7755,
          longitude: -122.415,
          timestamp: Date.now() - 120000,
          accuracy: 12,
          heading: 180,
        },
        knownLocations: [],
      },
    ]
    return suspectId ? mockLocations.filter((s) => s.id === suspectId) : mockLocations
  },

  updateOfficerLocation: async (location: Location) => {
    await delay(MOCK_DELAY)
    return {
      success: true,
      synced: true,
      timestamp: Date.now(),
    }
  },

  getRouteOptions: async (startLat: number, startLng: number, endLat: number, endLng: number) => {
    await delay(MOCK_DELAY)
    return {
      routes: [
        {
          id: "ROUTE_1",
          name: "Fastest Route",
          duration: 1200,
          distance: 5.2,
          polyline: "encoded_polyline_data_1",
          riskLevel: "medium",
        },
        {
          id: "ROUTE_2",
          name: "Safest Route",
          duration: 1500,
          distance: 6.1,
          polyline: "encoded_polyline_data_2",
          riskLevel: "low",
        },
        {
          id: "ROUTE_3",
          name: "Tactical Route",
          duration: 900,
          distance: 4.8,
          polyline: "encoded_polyline_data_3",
          riskLevel: "high",
        },
      ],
    }
  },

  predictSuspectMovement: async (suspectId: string) => {
    await delay(MOCK_DELAY)
    return {
      suspectId,
      predictedLocations: [
        {
          latitude: 37.7752,
          longitude: -122.4198,
          timestamp: Date.now() + 60000,
          confidence: 0.85,
        },
        {
          latitude: 37.7755,
          longitude: -122.4202,
          timestamp: Date.now() + 120000,
          confidence: 0.72,
        },
      ],
      likelyDestinations: [
        {
          name: "Known Associate Address",
          latitude: 37.776,
          longitude: -122.421,
          probability: 0.8,
        },
      ],
    }
  },
}

// MODULE 4: INCIDENT REPORTING
export const incidentHandlers = {
  createIncident: async (officerId: string, type: string, location: Location, description: string) => {
    await delay(MOCK_DELAY)
    const incidentId = "INC_" + Date.now()
    return {
      success: true,
      incident: {
        id: incidentId,
        officerId,
        type,
        location,
        description,
        suspects: [],
        evidence: [],
        status: "open",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    }
  },

  getIncidents: async (officerId?: string) => {
    await delay(MOCK_DELAY)
    const mockIncidents: IncidentReport[] = [
      {
        id: "INC_001",
        officerId: "OFF_001",
        type: "Traffic Stop",
        location: {
          latitude: 37.7749,
          longitude: -122.4194,
          timestamp: Date.now() - 3600000,
        },
        description: "Traffic violation - speeding on Market Street",
        suspects: ["SUSP_001"],
        evidence: ["EVI_001", "EVI_002"],
        status: "open",
        createdAt: Date.now() - 3600000,
        updatedAt: Date.now() - 1800000,
      },
    ]
    return {
      incidents: mockIncidents,
      total: mockIncidents.length,
    }
  },

  updateIncident: async (incidentId: string, updates: Partial<IncidentReport>) => {
    await delay(MOCK_DELAY)
    return {
      success: true,
      incident: {
        id: incidentId,
        ...updates,
        updatedAt: Date.now(),
      },
    }
  },
}

// MODULE 5: EVIDENCE CAPTURE & VAULT
export const evidenceHandlers = {
  captureEvidence: async (incidentId: string, type: "photo" | "video" | "audio" | "document", uri: string) => {
    await delay(MOCK_DELAY)
    const evidenceId = "EVI_" + Date.now()
    return {
      success: true,
      evidence: {
        id: evidenceId,
        incidentId,
        type,
        uri,
        metadata: {
          encrypted: true,
          encryptionAlgorithm: "AES-256-GCM",
        },
        timestamp: Date.now(),
        encryptionKey: "mock_encryption_key_" + Math.random(),
      },
    }
  },

  getEvidenceVault: async (incidentId: string) => {
    await delay(MOCK_DELAY)
    return {
      evidence: [
        {
          id: "EVI_001",
          incidentId,
          type: "photo",
          uri: "/evidence/photo_001.jpg",
          metadata: { encrypted: true },
          timestamp: Date.now() - 1800000,
          encryptionKey: "key_001",
        },
      ],
    }
  },
}

// MODULE 6: ALERTS & SITUATIONAL AWARENESS
export const alertHandlers = {
  getAlerts: async (officerId: string) => {
    await delay(MOCK_DELAY)
    const mockAlerts: Alert[] = [
      {
        id: "ALERT_001",
        type: "suspect_detected",
        severity: "critical",
        title: "High Priority Suspect Detected",
        message: "SUSP_001 detected in Mission District",
        location: {
          latitude: 37.7749,
          longitude: -122.4194,
          timestamp: Date.now(),
        },
        suspectId: "SUSP_001",
        createdAt: Date.now(),
        acknowledged: false,
      },
      {
        id: "ALERT_002",
        type: "location_breach",
        severity: "warning",
        title: "Officer Location Alert",
        message: "Officer approaching high-risk zone",
        createdAt: Date.now() - 300000,
        acknowledged: true,
      },
    ]
    return { alerts: mockAlerts }
  },

  acknowledgeAlert: async (alertId: string) => {
    await delay(MOCK_DELAY)
    return { success: true, alertId }
  },

  subscribeToAlerts: async (officerId: string) => {
    return {
      success: true,
      subscriptionId: "SUB_" + Math.random(),
    }
  },
}

// MODULE 7: SECURE MESSAGING
export const messagingHandlers = {
  sendMessage: async (fromOfficerId: string, toOfficerId: string, message: string, encrypted: boolean) => {
    await delay(MOCK_DELAY)
    return {
      success: true,
      messageId: "MSG_" + Date.now(),
      timestamp: Date.now(),
      encrypted,
    }
  },

  getMessages: async (officerId: string) => {
    await delay(MOCK_DELAY)
    return {
      messages: [
        {
          id: "MSG_001",
          from: "OFF_002",
          to: "OFF_001",
          text: "Encrypted message content",
          encrypted: true,
          timestamp: Date.now() - 600000,
          expiresAt: Date.now() + 3600000,
          read: true,
        },
      ],
    }
  },
}

// MODULE 8: OFFLINE SYNC & QUEUE
export const syncHandlers = {
  getSyncQueue: async (deviceId: string) => {
    await delay(MOCK_DELAY)
    return {
      queueItems: [
        {
          id: "SYNC_001",
          type: "incident",
          operation: "create",
          data: {},
          priority: "high",
          status: "pending",
          retries: 0,
        },
      ],
    }
  },

  processSyncQueue: async (deviceId: string) => {
    await delay(MOCK_DELAY)
    return {
      success: true,
      processedItems: 5,
      failedItems: 0,
      conflicts: [],
    }
  },
}

// MODULE 9: AUDIT LOGGING
export const auditHandlers = {
  logAction: async (officerId: string, action: string, details: Record<string, any>, timestamp: number) => {
    await delay(MOCK_DELAY)
    return {
      success: true,
      logId: "LOG_" + Date.now(),
    }
  },

  getAuditLogs: async (officerId?: string) => {
    await delay(MOCK_DELAY)
    return {
      logs: [
        {
          id: "LOG_001",
          officerId: "OFF_001",
          action: "VIEW_SUSPECT",
          details: { suspectId: "SUSP_001" },
          timestamp: Date.now() - 300000,
          immutable: true,
        },
      ],
    }
  },
}

// MODULE 10: ROLE-BASED FEATURE FLAGS
export const featureFlagHandlers = {
  getFeatureFlags: async (officerId: string, rank: string) => {
    await delay(MOCK_DELAY)
    const flags: Record<string, boolean> = {
      liveTracking: rank === "Detective" || rank === "Captain",
      incidentReporting: true,
      evidenceCapture: true,
      e2eMessaging: rank === "Detective" || rank === "Captain",
      routePrediction: rank === "Detective" || rank === "Captain",
      auditLogAccess: rank === "Captain",
    }
    return { flags }
  },

  checkAccess: async (officerId: string, resource: string) => {
    await delay(MOCK_DELAY)
    return {
      granted: true,
      reason: "Detective rank has access",
    }
  },
}
