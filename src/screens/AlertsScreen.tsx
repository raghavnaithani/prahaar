"use client"

import { useState, useEffect } from "react"
import {
  View,
  StyleSheet,
  Text,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Platform,
  RefreshControl,
  ActivityIndicator,
} from "react-native"
import { useAuthStore } from "@/src/store/authStore"
import { useAlertStore } from "@/src/store/alertStore"
import { apiService } from "@/src/services/apiService"
import { auditService } from "@/src/services/auditService"
import type { Alert } from "@/src/types/index"

export default function AlertsScreen() {
  const auth = useAuthStore()
  const alerts = useAlertStore((state) => state.alerts)
  const unacknowledgedCount = useAlertStore((state) => state.unacknowledgedCount)
  const acknowledgeAlert = useAlertStore((state) => state.acknowledgeAlert)

  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all")
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    loadAlerts()
  }, [])

  const loadAlerts = async () => {
    if (!auth.officer) return
    setLoading(true)
    try {
      const response = await apiService.getAlerts(auth.officer.id)
      if (response.alerts) {
        response.alerts.forEach((alert) => {
          // Add only new unacknowledged alerts to store
          if (!alert.acknowledged) {
            useAlertStore.getState().addAlert(alert)
          }
        })
      }
    } catch (error) {
      console.error("[v0] Error loading alerts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadAlerts()
    setRefreshing(false)
  }

  const handleAcknowledgeAlert = async (alert: Alert) => {
    try {
      await apiService.acknowledgeAlert(alert.id)
      acknowledgeAlert(alert.id)

      if (auth.officer) {
        await auditService.logAction(auth.officer, "ACKNOWLEDGE_ALERT", {
          alertId: alert.id,
          type: alert.type,
        })
      }
    } catch (error) {
      console.error("[v0] Error acknowledging alert:", error)
    }
  }

  const filteredAlerts = alerts.filter((alert) => (filter === "all" ? true : alert.severity === filter))

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "#ff0055"
      case "warning":
        return "#ffaa00"
      default:
        return "#00ff88"
    }
  }

  const getIconForType = (type: string) => {
    switch (type) {
      case "suspect_detected":
        return "🎯"
      case "location_breach":
        return "⚠️"
      case "watchlist_match":
        return "🚨"
      case "officer_duress":
        return "🆘"
      default:
        return "●"
    }
  }

  const criticalCount = alerts.filter((a) => a.severity === "critical").length
  const warningCount = alerts.filter((a) => a.severity === "warning").length

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>ALERTS & NOTIFICATIONS</Text>
        <Text style={styles.subtitle}>Real-time Threat Notifications</Text>
        {unacknowledgedCount > 0 && (
          <View style={styles.unacknowledgedBadge}>
            <Text style={styles.unacknowledgedText}>{unacknowledgedCount} UNACKNOWLEDGED</Text>
          </View>
        )}
      </View>

      <View style={styles.filterBar}>
        {(["all", "critical", "warning", "info"] as const).map((f) => {
          let count = 0
          if (f === "critical") count = criticalCount
          else if (f === "warning") count = warningCount
          else if (f === "info") count = alerts.filter((a) => a.severity === "info").length
          else count = alerts.length

          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterButton, filter === f && styles.filterButtonActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f.toUpperCase()}</Text>
              <Text style={[styles.filterCount, filter === f && styles.filterCountActive]}>{count}</Text>
            </TouchableOpacity>
          )
        })}
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00ff88" />
          <Text style={styles.loadingText}>LOADING ALERTS</Text>
        </View>
      )}

      {!loading && filteredAlerts.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>●</Text>
          <Text style={styles.emptyText}>No {filter !== "all" ? filter + " " : ""}alerts</Text>
        </View>
      )}

      {!loading && (
        <FlatList
          data={filteredAlerts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#00ff88" />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.alertCard,
                item.severity === "critical" && styles.alertCritical,
                item.severity === "warning" && styles.alertWarning,
                item.acknowledged && styles.alertAcknowledged,
              ]}
              onPress={() => handleAcknowledgeAlert(item)}
              activeOpacity={0.8}
            >
              <View style={styles.alertHeader}>
                <Text style={styles.alertIcon}>{getIconForType(item.type)}</Text>
                <View style={styles.alertTitleContainer}>
                  <Text style={styles.alertTitle}>{item.title}</Text>
                  <Text style={styles.alertType}>{item.type.replace(/_/g, " ").toUpperCase()}</Text>
                </View>
                <View
                  style={[
                    styles.severityDot,
                    { backgroundColor: getSeverityColor(item.severity) },
                    item.acknowledged && styles.severityDotAcknowledged,
                  ]}
                />
              </View>

              <Text style={styles.alertMessage}>{item.message}</Text>

              {item.location && (
                <View style={styles.locationBox}>
                  <Text style={styles.locationLabel}>LOCATION</Text>
                  <Text style={styles.locationCoords}>
                    {item.location.latitude.toFixed(4)}°, {item.location.longitude.toFixed(4)}°
                  </Text>
                </View>
              )}

              {item.suspectId && (
                <View style={styles.suspectBox}>
                  <Text style={styles.suspectLabel}>SUSPECT ID</Text>
                  <Text style={styles.suspectId}>{item.suspectId}</Text>
                </View>
              )}

              <View style={styles.alertFooter}>
                <Text style={styles.alertTimeText}>{new Date(item.createdAt).toLocaleTimeString()}</Text>
                <TouchableOpacity
                  style={[styles.acknowledgeBadge, item.acknowledged && styles.acknowledgedBadge]}
                  onPress={() => handleAcknowledgeAlert(item)}
                >
                  <Text style={styles.acknowledgeBadgeText}>{item.acknowledged ? "✓ ACK" : "TAP TO ACK"}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0e27",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#00ff88",
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 11,
    color: "#4a5568",
    marginTop: 4,
  },
  unacknowledgedBadge: {
    marginTop: 8,
    backgroundColor: "#ff0055",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  unacknowledgedText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#ffffff",
  },
  filterBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
    gap: 6,
  },
  filterButton: {
    flex: 1,
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: "center",
  },
  filterButtonActive: {
    borderColor: "#00ff88",
    backgroundColor: "#1a1f3a",
  },
  filterText: {
    fontSize: 8,
    color: "#4a5568",
    fontWeight: "bold",
  },
  filterCount: {
    fontSize: 10,
    color: "#4a5568",
    fontWeight: "bold",
    marginTop: 2,
  },
  filterCountActive: {
    color: "#00ff88",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 12,
    color: "#4a5568",
    letterSpacing: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  emptyIcon: {
    fontSize: 32,
    color: "#4a5568",
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 14,
    color: "#4a5568",
  },
  alertCard: {
    backgroundColor: "#0f1427",
    borderLeftWidth: 4,
    borderLeftColor: "#00ff88",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1a1f3a",
  },
  alertCritical: {
    borderLeftColor: "#ff0055",
    borderColor: "#ff0055",
    backgroundColor: "rgba(255, 0, 85, 0.08)",
  },
  alertWarning: {
    borderLeftColor: "#ffaa00",
    borderColor: "#ffaa00",
    backgroundColor: "rgba(255, 170, 0, 0.08)",
  },
  alertAcknowledged: {
    opacity: 0.7,
  },
  alertHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
    gap: 8,
  },
  alertIcon: {
    fontSize: 18,
  },
  alertTitleContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#ffffff",
  },
  alertType: {
    fontSize: 8,
    color: "#4a5568",
    marginTop: 2,
    letterSpacing: 0.5,
  },
  severityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 2,
  },
  severityDotAcknowledged: {
    opacity: 0.5,
  },
  alertMessage: {
    fontSize: 11,
    color: "#ffffff",
    lineHeight: 16,
    marginBottom: 8,
  },
  locationBox: {
    backgroundColor: "#0a0e27",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  locationLabel: {
    fontSize: 8,
    color: "#4a5568",
    fontWeight: "bold",
    marginBottom: 2,
  },
  locationCoords: {
    fontSize: 9,
    color: "#00ff88",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  suspectBox: {
    backgroundColor: "#0a0e27",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  suspectLabel: {
    fontSize: 8,
    color: "#4a5568",
    fontWeight: "bold",
    marginBottom: 2,
  },
  suspectId: {
    fontSize: 10,
    color: "#ff0055",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "bold",
  },
  alertFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  alertTimeText: {
    fontSize: 9,
    color: "#4a5568",
  },
  acknowledgeBadge: {
    backgroundColor: "#ff0055",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  acknowledgedBadge: {
    backgroundColor: "#00ff88",
  },
  acknowledgeBadgeText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#0a0e27",
    letterSpacing: 0.5,
  },
})
