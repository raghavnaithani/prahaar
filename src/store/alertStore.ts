/**
 * ALERT STORE
 * Manages real-time alerts and notifications
 */

import { create } from "zustand"
import type { Alert } from "@/src/types/index"

interface AlertStore {
  alerts: Alert[]
  unacknowledgedCount: number
  addAlert: (alert: Alert) => void
  acknowledgeAlert: (alertId: string) => void
  clearAlerts: () => void
  getAlertsBySeverity: (severity: Alert["severity"]) => Alert[]
}

export const useAlertStore = create<AlertStore>((set, get) => ({
  alerts: [],
  unacknowledgedCount: 0,

  addAlert: (alert) =>
    set((state) => {
      const newAlerts = [alert, ...state.alerts].slice(0, 100)
      const unacknowledgedCount = newAlerts.filter((a) => !a.acknowledged).length
      return { alerts: newAlerts, unacknowledgedCount }
    }),

  acknowledgeAlert: (alertId) =>
    set((state) => {
      const newAlerts = state.alerts.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
      const unacknowledgedCount = newAlerts.filter((a) => !a.acknowledged).length
      return { alerts: newAlerts, unacknowledgedCount }
    }),

  clearAlerts: () => set({ alerts: [], unacknowledgedCount: 0 }),

  getAlertsBySeverity: (severity) => {
    return get().alerts.filter((a) => a.severity === severity)
  },
}))
