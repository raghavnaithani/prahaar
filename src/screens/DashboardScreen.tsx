"use client"

import { useEffect, useState } from "react"
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, SafeAreaView, Platform } from "react-native"
import { useAuthStore } from "@store/authStore"
import { useTrackingStore } from "@store/trackingStore"
import { mockTrackingService } from "@mocks/trackingMock"
import Map3D from "@/src/components/Map3D"
import EventLog from "@/src/components/EventLog"
import DataPanel from "@/src/components/DataPanel"
import type { Alert } from "@/src/types/index"

export default function DashboardScreen({ navigation }: any) {
  const officer = useAuthStore((state) => state.officer)
  const suspects = useTrackingStore((state) => state.suspects)
  const addSuspect = useTrackingStore((state) => state.addSuspect)
  const alerts = useTrackingStore((state) => state.alerts)
  const addAlert = useTrackingStore((state) => state.addAlert)
  const [loadingData, setLoadingData] = useState(true)
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)
  const [selectedSuspect, setSelectedSuspect] = useState(useTrackingStore.getState().activeSuspect)
  const [stats, setStats] = useState({ active: 0, resolved: 0, responseTime: 0 })

  useEffect(() => {
    const loadSuspects = async () => {
      setLoadingData(true)
      try {
        const data = await mockTrackingService.getSuspects()
        data.forEach((suspect) => addSuspect(suspect))

        // Generate mock alerts
        generateMockAlerts()
      } catch (error) {
        console.error("[v0] Error loading suspects:", error)
      } finally {
        setLoadingData(false)
      }
    }

    loadSuspects()
  }, [])

  // Generate mock alerts similar to v0 project
  const generateMockAlerts = () => {
    const mockAlertTypes = [
      { type: "suspect_detected", title: "Suspect Apprehension", message: "Suspicious individual detected in designated area" },
      { type: "location_breach", title: "Zone Alert", message: "Target moving at high speed on main arterial road" },
      { type: "watchlist_match", title: "Anomaly Detection", message: "Multiple units deployed to incident location" },
    ]

    for (let i = 0; i < 8; i++) {
      const alertData = mockAlertTypes[Math.floor(Math.random() * mockAlertTypes.length)]
      const alert: Alert = {
        id: `EVT${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        type: alertData.type as any,
        severity: Math.random() > 0.5 ? "critical" : "warning",
        title: alertData.title,
        message: alertData.message,
        location: {
          latitude: 34.0522 + (Math.random() - 0.5) * 0.05,
          longitude: -118.2437 + (Math.random() - 0.5) * 0.05,
          timestamp: Date.now(),
        },
        createdAt: Date.now() - Math.random() * 3600000,
        acknowledged: Math.random() > 0.3,
      }
      addAlert(alert)
    }

    // Set first alert as selected
    if (alerts.length > 0) {
      setSelectedAlert(alerts[0])
    }
  }

  // Update stats
  useEffect(() => {
    const active = alerts.filter((a) => !a.acknowledged).length
    const resolved = alerts.filter((a) => a.acknowledged).length
    setStats({
      active,
      resolved,
      responseTime: Math.floor(Math.random() * 15) + 5,
    })
  }, [alerts])

  // Real-time event stream simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const mockAlertTypes = [
        { type: "suspect_detected", title: "Suspect Apprehension", message: "New suspicious activity detected" },
        { type: "location_breach", title: "Zone Alert", message: "Perimeter breach detected" },
      ]
      const alertData = mockAlertTypes[Math.floor(Math.random() * mockAlertTypes.length)]
      const alert: Alert = {
        id: `EVT${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        type: alertData.type as any,
        severity: "warning",
        title: alertData.title,
        message: alertData.message,
        location: {
          latitude: 34.0522 + (Math.random() - 0.5) * 0.05,
          longitude: -118.2437 + (Math.random() - 0.5) * 0.05,
          timestamp: Date.now(),
        },
        createdAt: Date.now(),
        acknowledged: false,
      }
      addAlert(alert)
    }, 8000)

    return () => clearInterval(interval)
  }, [])

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.dashboardLayout}>
        {/* Left Panel - Event Log */}
        <EventLog events={alerts} selectedEvent={selectedAlert} onSelectEvent={setSelectedAlert} />

        {/* Center Panel - 3D Map */}
        <View style={styles.mapContainer}>
          <View style={styles.headerBar}>
            <Text style={styles.headerTitle}>TACTICAL TRACKING</Text>
            <Text style={styles.headerSubtitle}>Real-time Suspect Localization & Route Prediction</Text>
          </View>
          <Map3D suspects={suspects} selectedSuspect={selectedSuspect} alerts={alerts} />
        </View>

        {/* Right Panel - Data Dashboard */}
        <DataPanel event={selectedAlert} suspect={selectedSuspect} stats={stats} />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0e27",
  },
  dashboardLayout: {
    flex: 1,
    flexDirection: "row",
  },
  mapContainer: {
    flex: 1,
  },
  headerBar: {
    padding: 12,
    backgroundColor: "rgba(10, 14, 39, 0.8)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 255, 136, 0.3)",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#00ff88",
    letterSpacing: 2,
  },
  headerSubtitle: {
    fontSize: 11,
    color: "#4a5568",
    marginTop: 4,
  },
})
