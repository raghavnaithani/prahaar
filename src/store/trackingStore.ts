import { create } from "zustand"
import type { Suspect, Location, Alert } from "@types/index"

interface TrackingStore {
  suspects: Map<string, Suspect>
  activeSuspect: Suspect | null
  liveLocation: Location | null
  alerts: Alert[]
  addSuspect: (suspect: Suspect) => void
  updateSuspectLocation: (suspectId: string, location: Location) => void
  setActiveSuspect: (suspect: Suspect | null) => void
  addAlert: (alert: Alert) => void
  getPredictedRoute: (suspectId: string) => Location[] | null
}

export const useTrackingStore = create<TrackingStore>((set, get) => ({
  suspects: new Map(),
  activeSuspect: null,
  liveLocation: null,
  alerts: [],
  addSuspect: (suspect) =>
    set((state) => {
      const newSuspects = new Map(state.suspects)
      newSuspects.set(suspect.id, suspect)
      return { suspects: newSuspects }
    }),
  updateSuspectLocation: (suspectId, location) =>
    set((state) => {
      const suspects = new Map(state.suspects)
      const suspect = suspects.get(suspectId)
      if (suspect) {
        suspect.lastSeen = location
        suspect.knownLocations.push(location)
      }
      return { suspects }
    }),
  setActiveSuspect: (suspect) => set({ activeSuspect: suspect }),
  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts].slice(0, 50),
    })),
  getPredictedRoute: (suspectId) => {
    const suspect = get().suspects.get(suspectId)
    return suspect?.predictedRoute || null
  },
}))
