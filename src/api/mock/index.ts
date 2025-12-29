/**
 * MOCK API CLIENT
 * Provides unified interface to all mock handlers
 */

import * as auth from "./handlers"
import * as identity from "./handlers"
import * as tracking from "./handlers"
import * as incident from "./handlers"
import * as evidence from "./handlers"
import * as alerts from "./handlers"
import * as messaging from "./handlers"
import * as sync from "./handlers"
import * as audit from "./handlers"
import * as flags from "./handlers"

export const mockApi = {
  // Module 1: Auth
  login: auth.authHandlers.login,
  verifyBiometric: auth.authHandlers.verifyBiometric,
  checkDeviceTrust: auth.authHandlers.checkDeviceTrust,

  // Module 2: Identity
  captureAndVerifyFace: identity.identityHandlers.captureAndVerifyFace,
  matchWatchlist: identity.identityHandlers.matchWatchlist,
  scanQRCredential: identity.identityHandlers.scanQRCredential,

  // Module 3: Tracking
  getSuspectLocations: tracking.trackingHandlers.getSuspectLocations,
  updateOfficerLocation: tracking.trackingHandlers.updateOfficerLocation,
  getRouteOptions: tracking.trackingHandlers.getRouteOptions,
  predictSuspectMovement: tracking.trackingHandlers.predictSuspectMovement,

  // Module 4: Incidents
  createIncident: incident.incidentHandlers.createIncident,
  getIncidents: incident.incidentHandlers.getIncidents,
  updateIncident: incident.incidentHandlers.updateIncident,

  // Module 5: Evidence
  captureEvidence: evidence.evidenceHandlers.captureEvidence,
  getEvidenceVault: evidence.evidenceHandlers.getEvidenceVault,

  // Module 6: Alerts
  getAlerts: alerts.alertHandlers.getAlerts,
  acknowledgeAlert: alerts.alertHandlers.acknowledgeAlert,
  subscribeToAlerts: alerts.alertHandlers.subscribeToAlerts,

  // Module 7: Messaging
  sendMessage: messaging.messagingHandlers.sendMessage,
  getMessages: messaging.messagingHandlers.getMessages,

  // Module 8: Sync
  getSyncQueue: sync.syncHandlers.getSyncQueue,
  processSyncQueue: sync.syncHandlers.processSyncQueue,

  // Module 9: Audit
  logAction: audit.auditHandlers.logAction,
  getAuditLogs: audit.auditHandlers.getAuditLogs,

  // Module 10: Features
  getFeatureFlags: flags.featureFlagHandlers.getFeatureFlags,
  checkAccess: flags.featureFlagHandlers.checkAccess,
}
