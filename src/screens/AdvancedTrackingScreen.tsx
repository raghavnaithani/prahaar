"use client"

/**
 * ADVANCED 3D TRACKING SCREEN
 * Multi-panel layout with 3D Mapbox, incident list, and suspect details
 * Real-time event-driven updates with animated overlays
 */

import { useEffect, useState, useCallback } from "react"
import { View, StyleSheet, Dimensions } from "react-native"
import { useTrackingStore } from "@/src/store/trackingStore"
import { useIncidentStore } from "@/src/store/incidentStore"
import { useAuthStore } from "@/src/store/authStore"
import { apiService } from "@/src/services/apiService"
import { auditService } from "@/src/services/auditService"
import { realtimeService } from "@/src/services/realtimeService"
import { MapboxMap } from "../../components/MapboxMap"
import { IncidentPanel } from "../../components/IncidentPanel"
import { SuspectDetailPanel } from "../../components/SuspectDetailPanel"
import { theme } from "@/src/theme"
import type { IncidentReport } from "@/src/types/index"

const { width, height } = Dimensions.get("window")

export default function AdvancedTrackingScreen() {
  const activeSuspect = useTrackingStore((state) => state.activeSuspect)
  const setActiveSuspect = useTrackingStore((state) => state.setActiveSuspect)
  const addSuspect = useTrackingStore((state) => state.addSuspect)
  const selectedIncident = useIncidentStore((state) => state.incidents)
  const addIncident = useIncidentStore((state) => state.addIncident)
  const auth = useAuthStore()

  const [mapCenter, setMapCenter] = useState({ lat: 37.7749, lon: -122.4194 })
  const [zoom, setZoom] = useState(14)
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>()
  const [loading, setLoading] = useState(true)

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true)

        // Load suspects
        const suspects = await apiService.getSuspectLocations()
        suspects.forEach((suspect) => addSuspect(suspect))

        // Load incidents
        const incidents = await apiService.getIncidents()
        incidents.forEach((incident) => addIncident(incident))

        // Log audit trail
        if (auth.officer) {
          auditService.logAction(auth.officer, "TRACKING_SESSION_START", {
            suspectCount: suspects.length,
            incidentCount: incidents.length,
          })
        }

        setLoading(false)
      } catch (error) {
        console.error("[v0] Error loading tracking data:", error)
        setLoading(false)
      }
    }

    loadInitialData()
  }, [])

  // Start real-time event stream
  useEffect(() => {
    realtimeService.startEventStream()
    return () => realtimeService.stopEventStream()
  }, [])

  const handleSuspectSelect = useCallback((suspectId: string) => {
    const suspects = useTrackingStore.getState().suspects
    const suspect = suspects.get(suspectId)
    if (suspect) {
      setActiveSuspect(suspect)

      // Update map center to suspect location
      if (suspect.lastSeen) {
        setMapCenter({
          lat: suspect.lastSeen.latitude,
          lon: suspect.lastSeen.longitude,
        })
      }

      // Log audit
      if (auth.officer) {
        auditService.logAction(auth.officer, "SUSPECT_SELECTED", {
          suspectId: suspect.id,
          name: suspect.name,
          threatLevel: suspect.threatLevel,
        })
      }
    }
  }, [])

  const handleIncidentSelect = useCallback((incident: IncidentReport) => {
    setSelectedIncidentId(incident.id)

    // Update map to incident location
    setMapCenter({
      lat: incident.location.latitude,
      lon: incident.location.longitude,
    })

    // Log audit
    if (auth.officer) {
      auditService.logAction(auth.officer, "INCIDENT_SELECTED", {
        incidentId: incident.id,
        type: incident.type,
      })
    }
  }, [])

  // Layout: Left panel (incidents) | Center (map) | Right panel (suspect details)
  const isTablet = width > 900

  if (isTablet) {
    return (
      <View style={styles.containerTablet}>
        {/* Left Panel - Incidents */}
        <View style={styles.leftPanelTablet}>
          <IncidentPanel selectedIncidentId={selectedIncidentId} onIncidentSelect={handleIncidentSelect} />
        </View>

        {/* Center - Map */}
        <View style={styles.mapPanelTablet}>
          <MapboxMap
            centerLat={mapCenter.lat}
            centerLon={mapCenter.lon}
            zoom={zoom}
            selectedSuspectId={activeSuspect?.id}
            onSuspectSelect={handleSuspectSelect}
          />
        </View>

        {/* Right Panel - Suspect Details */}
        <View style={styles.rightPanelTablet}>
          <SuspectDetailPanel suspect={activeSuspect || null} />
        </View>
      </View>
    )
  }

  // Mobile layout: Fullscreen map with overlaid panels
  return (
    <View style={styles.containerMobile}>
      <MapboxMap
        centerLat={mapCenter.lat}
        centerLon={mapCenter.lon}
        zoom={zoom}
        selectedSuspectId={activeSuspect?.id}
        onSuspectSelect={handleSuspectSelect}
      />

      {/* Bottom sheet - Incident list */}
      <View style={styles.bottomSheetMobile}>
        <IncidentPanel selectedIncidentId={selectedIncidentId} onIncidentSelect={handleIncidentSelect} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  containerTablet: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: theme.colors.background,
  },
  leftPanelTablet: {
    flex: 0,
    width: 280,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
  },
  mapPanelTablet: {
    flex: 1,
  },
  rightPanelTablet: {
    flex: 0,
    width: 300,
    borderLeftWidth: 1,
    borderLeftColor: theme.colors.border,
  },
  containerMobile: {
    flex: 1,
  },
  bottomSheetMobile: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "40%",
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    zIndex: 10,
  },
})
