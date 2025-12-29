"use client"

import { useEffect, useState } from "react"
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, SafeAreaView, Platform } from "react-native"
import { useAuthStore } from "@store/authStore"
import { useTrackingStore } from "@store/trackingStore"
import { mockTrackingService } from "@mocks/trackingMock"

export default function DashboardScreen({ navigation }: any) {
  const officer = useAuthStore((state) => state.officer)
  const suspects = useTrackingStore((state) => state.suspects)
  const addSuspect = useTrackingStore((state) => state.addSuspect)
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    const loadSuspects = async () => {
      setLoadingData(true)
      try {
        const data = await mockTrackingService.getSuspects()
        data.forEach((suspect) => addSuspect(suspect))
      } catch (error) {
        console.error("[v0] Error loading suspects:", error)
      } finally {
        setLoadingData(false)
      }
    }

    loadSuspects()
  }, [])

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>COMMAND CENTER</Text>
            <Text style={styles.officerName}>{officer?.name}</Text>
            <Text style={styles.badge}>{officer?.badgeNumber}</Text>
          </View>
        </View>

        <View style={styles.statusGrid}>
          <View style={[styles.statusCard, styles.activeStatus]}>
            <Text style={styles.statusValue}>{suspects.size}</Text>
            <Text style={styles.statusLabel}>ACTIVE SUSPECTS</Text>
          </View>
          <View style={[styles.statusCard, styles.criticalStatus]}>
            <Text style={styles.statusValue}>
              {Array.from(suspects.values()).filter((s) => s.threatLevel === "critical").length}
            </Text>
            <Text style={styles.statusLabel}>CRITICAL THREATS</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>WATCHLIST</Text>
          {Array.from(suspects.values()).map((suspect) => (
            <TouchableOpacity
              key={suspect.id}
              style={styles.suspectCard}
              onPress={() => {
                useTrackingStore.getState().setActiveSuspect(suspect)
                navigation.navigate("Tracking")
              }}
            >
              <View style={styles.suspectHeader}>
                <Text style={styles.suspectName}>{suspect.name}</Text>
                <View
                  style={[
                    styles.threatBadge,
                    suspect.threatLevel === "critical" && styles.threatCritical,
                    suspect.threatLevel === "high" && styles.threatHigh,
                  ]}
                >
                  <Text style={styles.threatText}>{suspect.threatLevel.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.suspectId}>ID: {suspect.id}</Text>
              {suspect.lastSeen && (
                <Text style={styles.lastSeen}>
                  Last: {suspect.lastSeen.latitude.toFixed(4)}, {suspect.lastSeen.longitude.toFixed(4)}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0e27",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  header: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  greeting: {
    fontSize: 12,
    color: "#4a5568",
    letterSpacing: 2,
    marginBottom: 4,
  },
  officerName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#00ff88",
    marginBottom: 4,
  },
  badge: {
    fontSize: 12,
    color: "#4a5568",
  },
  statusGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statusCard: {
    flex: 1,
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  activeStatus: {
    borderColor: "#00ff88",
  },
  criticalStatus: {
    borderColor: "#ff0055",
  },
  statusValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#00ff88",
    marginBottom: 4,
  },
  statusLabel: {
    fontSize: 10,
    color: "#4a5568",
    letterSpacing: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#4a5568",
    letterSpacing: 2,
    marginBottom: 12,
    textTransform: "uppercase",
  },
  suspectCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  suspectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  suspectName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ffffff",
  },
  threatBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#1a1f3a",
  },
  threatCritical: {
    backgroundColor: "#ff0055",
  },
  threatHigh: {
    backgroundColor: "#ffaa00",
  },
  threatText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#ffffff",
  },
  suspectId: {
    fontSize: 11,
    color: "#4a5568",
    marginBottom: 4,
  },
  lastSeen: {
    fontSize: 10,
    color: "#00ff88",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
})
