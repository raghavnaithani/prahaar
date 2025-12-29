/**
 * REAL-TIME EVENT SERVICE
 * WebSocket/event-driven updates for live tracking
 */

import { useTrackingStore } from "@/src/store/trackingStore"
import { useIncidentStore } from "@/src/store/incidentStore"
import type { Suspect, IncidentReport, Alert } from "@/src/types/index"

interface RealTimeEvent {
  id: string
  type: "SUSPECT_UPDATE" | "INCIDENT_CREATE" | "ALERT_TRIGGER" | "ROUTE_PREDICT"
  timestamp: number
  data: any
}

export class RealtimeService {
  private eventQueue: RealTimeEvent[] = []
  private isProcessing = false
  private updateInterval: NodeJS.Timeout | null = null

  /**
   * Start polling for real-time events (mock WebSocket)
   */
  startEventStream() {
    if (this.updateInterval) return

    this.updateInterval = setInterval(() => {
      this.processEventQueue()
    }, 500) // Process events every 500ms
  }

  /**
   * Stop event stream
   */
  stopEventStream() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
      this.updateInterval = null
    }
  }

  /**
   * Queue an event for processing
   */
  queueEvent(event: RealTimeEvent) {
    this.eventQueue.push(event)
  }

  /**
   * Process all queued events
   */
  private processEventQueue() {
    if (this.isProcessing || this.eventQueue.length === 0) return

    this.isProcessing = true

    while (this.eventQueue.length > 0) {
      const event = this.eventQueue.shift()
      if (event) {
        this.handleEvent(event)
      }
    }

    this.isProcessing = false
  }

  /**
   * Handle individual event
   */
  private handleEvent(event: RealTimeEvent) {
    switch (event.type) {
      case "SUSPECT_UPDATE":
        this.handleSuspectUpdate(event.data)
        break
      case "INCIDENT_CREATE":
        this.handleIncidentCreate(event.data)
        break
      case "ALERT_TRIGGER":
        this.handleAlertTrigger(event.data)
        break
      case "ROUTE_PREDICT":
        this.handleRoutePrediction(event.data)
        break
    }
  }

  private handleSuspectUpdate(data: Suspect) {
    const trackingStore = useTrackingStore.getState()
    trackingStore.updateSuspectLocation(data.id, data.lastSeen!)
  }

  private handleIncidentCreate(data: IncidentReport) {
    const incidentStore = useIncidentStore.getState()
    incidentStore.addIncident(data)
  }

  private handleAlertTrigger(data: Alert) {
    const trackingStore = useTrackingStore.getState()
    trackingStore.addAlert(data)
  }

  private handleRoutePrediction(data: any) {
    const trackingStore = useTrackingStore.getState()
    if (data.suspectId) {
      trackingStore.setActiveSuspect({
        ...trackingStore.activeSuspect!,
        predictedRoute: data.route,
      })
    }
  }
}

export const realtimeService = new RealtimeService()
