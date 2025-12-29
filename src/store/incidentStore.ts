/**
 * INCIDENT STORE
 * Manages incident reports, evidence, and status tracking
 */

import { create } from "zustand"
import type { IncidentReport, Evidence } from "@/src/types/index"

interface IncidentStore {
  incidents: Map<string, IncidentReport>
  evidence: Map<string, Evidence[]>
  addIncident: (incident: IncidentReport) => void
  updateIncident: (incidentId: string, updates: Partial<IncidentReport>) => void
  addEvidence: (evidence: Evidence) => void
  getIncidentEvidence: (incidentId: string) => Evidence[]
  deleteIncident: (incidentId: string) => void
}

export const useIncidentStore = create<IncidentStore>((set, get) => ({
  incidents: new Map(),
  evidence: new Map(),

  addIncident: (incident) =>
    set((state) => {
      const newIncidents = new Map(state.incidents)
      newIncidents.set(incident.id, incident)
      return { incidents: newIncidents }
    }),

  updateIncident: (incidentId, updates) =>
    set((state) => {
      const incident = state.incidents.get(incidentId)
      if (incident) {
        const newIncidents = new Map(state.incidents)
        newIncidents.set(incidentId, { ...incident, ...updates, updatedAt: Date.now() })
        return { incidents: newIncidents }
      }
      return state
    }),

  addEvidence: (evidence) =>
    set((state) => {
      const newEvidence = new Map(state.evidence)
      const incidentEvidence = newEvidence.get(evidence.incidentId) || []
      incidentEvidence.push(evidence)
      newEvidence.set(evidence.incidentId, incidentEvidence)
      return { evidence: newEvidence }
    }),

  getIncidentEvidence: (incidentId) => {
    return get().evidence.get(incidentId) || []
  },

  deleteIncident: (incidentId) =>
    set((state) => {
      const newIncidents = new Map(state.incidents)
      const newEvidence = new Map(state.evidence)
      newIncidents.delete(incidentId)
      newEvidence.delete(incidentId)
      return { incidents: newIncidents, evidence: newEvidence }
    }),
}))
