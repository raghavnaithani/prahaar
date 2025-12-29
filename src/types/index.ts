export interface Officer {
  id: string
  badgeNumber: string
  name: string
  rank: string
  department: string
  biometricTemplate?: string
  lastAuthenticated?: number
}

export interface Suspect {
  id: string
  name: string
  faceTemplate?: ArrayBuffer
  knownLocations: Location[]
  threatLevel: "low" | "medium" | "high" | "critical"
  isWanted: boolean
  lastSeen?: Location
  predictedRoute?: Location[]
}

export interface Location {
  latitude: number
  longitude: number
  timestamp: number
  accuracy?: number
  heading?: number
}

export interface Pose3D {
  x: number
  y: number
  z: number
  pitch: number // head tilt up/down
  yaw: number // head turn left/right
  roll: number // head rotation
  confidence: number
}

export interface IncidentReport {
  id: string
  officerId: string
  type: string
  location: Location
  description: string
  suspects: string[]
  evidence: string[]
  status: "open" | "closed" | "archived"
  createdAt: number
  updatedAt: number
}

export interface Evidence {
  id: string
  incidentId: string
  type: "photo" | "video" | "audio" | "document"
  uri: string
  metadata: Record<string, any>
  timestamp: number
  encryptionKey: string
}

export interface Alert {
  id: string
  type: "suspect_detected" | "location_breach" | "watchlist_match" | "officer_duress"
  severity: "info" | "warning" | "critical"
  title: string
  message: string
  location?: Location
  suspectId?: string
  createdAt: number
  acknowledged: boolean
}

export interface AuthState {
  isAuthenticated: boolean
  officer: Officer | null
  token: string | null
  deviceId: string
  biometricEnabled: boolean
}
