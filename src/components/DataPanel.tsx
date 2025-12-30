/**
 * DATA PANEL
 * Event details and system statistics dashboard
 * Adapted from v0-digital-address-project for React Native
 */

import React, { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView } from "react-native"
import type { Alert, Suspect } from "@/src/types/index"

interface DataPanelProps {
  event: Alert | null
  suspect: Suspect | null
  stats: { active: number; resolved: number; responseTime: number }
}

export default function DataPanel({ event, suspect, stats }: DataPanelProps) {
  const [pulse, setPulse] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => setPulse((p) => !p), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Event Details Dashboard</Text>

        {/* Global Stats */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>System Statistics</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Active Incidents:</Text>
              <Text style={[styles.statValue, stats.active > 0 ? styles.statWarning : styles.statSuccess]}>
                {stats.active}
              </Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Resolved:</Text>
              <Text style={[styles.statValue, styles.statSuccess]}>{stats.resolved}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Avg Response Time:</Text>
              <Text style={[styles.statValue, styles.statInfo]}>{stats.responseTime}min</Text>
            </View>
          </View>
        </View>

        {/* Selected Event Details */}
        {event ? (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>{event.title}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    event.acknowledged ? styles.statusResolved : styles.statusActive,
                  ]}
                >
                  <Text style={styles.statusBadgeText}>
                    {event.acknowledged ? "Resolved" : "In Progress"}
                  </Text>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Description</Text>
                <Text style={styles.detailValue}>{event.message}</Text>
              </View>

              <View style={styles.detailGrid}>
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>Event ID</Text>
                  <Text style={styles.detailValueMono}>{event.id.substring(0, 12)}</Text>
                </View>
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>Type</Text>
                  <Text style={styles.detailValueMono}>{event.type}</Text>
                </View>
              </View>

              {event.location && (
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Location Coordinates</Text>
                  <View style={styles.coordGrid}>
                    <View style={styles.coordBox}>
                      <Text style={styles.coordLabel}>Latitude</Text>
                      <Text style={styles.coordValue}>{event.location.latitude.toFixed(4)}°</Text>
                    </View>
                    <View style={styles.coordBox}>
                      <Text style={styles.coordLabel}>Longitude</Text>
                      <Text style={styles.coordValue}>{event.location.longitude.toFixed(4)}°</Text>
                    </View>
                  </View>
                </View>
              )}

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Timestamp</Text>
                <Text style={styles.detailValueMono}>
                  {new Date(event.createdAt).toLocaleString()}
                </Text>
              </View>
            </View>

            {/* Live Tracking Data */}
            {!event.acknowledged && suspect && (
              <View style={[styles.card, styles.liveCard]}>
                <Text style={[styles.cardTitle, styles.liveCardTitle]}>Live Tracking Data</Text>
                <View style={styles.statsContainer}>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Speed:</Text>
                    <Text style={[styles.statValue, styles.statWarning]}>
                      {(Math.random() * 100 + 20).toFixed(1)} km/h
                    </Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Heading:</Text>
                    <Text style={[styles.statValue, styles.statWarning]}>
                      {Math.floor(Math.random() * 360)}°
                    </Text>
                  </View>
                  <View style={styles.signalRow}>
                    <Text style={styles.statLabel}>Signal Strength:</Text>
                    <View style={styles.signalBarContainer}>
                      <View style={[styles.signalBar, { width: pulse ? "80%" : "60%" }]} />
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* Suspect Details */}
            {suspect && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Suspect Information</Text>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Name</Text>
                  <Text style={styles.detailValue}>{suspect.name}</Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Threat Level</Text>
                  <Text
                    style={[
                      styles.detailValue,
                      suspect.threatLevel === "critical" && styles.threatCritical,
                      suspect.threatLevel === "high" && styles.threatHigh,
                      suspect.threatLevel === "medium" && styles.threatMedium,
                    ]}
                  >
                    {suspect.threatLevel.toUpperCase()}
                  </Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Status</Text>
                  {suspect.isWanted && (
                    <View style={styles.wantedBadge}>
                      <Text style={styles.wantedText}>WANTED</Text>
                    </View>
                  )}
                </View>
              </View>
            )}
          </>
        ) : (
          <View style={styles.card}>
            <Text style={styles.emptyText}>Select an event to view details</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: 320,
    backgroundColor: "rgba(10, 14, 39, 0.5)",
    borderLeftWidth: 1,
    borderLeftColor: "rgba(0, 255, 136, 0.3)",
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ffaa",
    marginBottom: 16,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: "rgba(15, 20, 39, 0.5)",
    borderWidth: 1,
    borderColor: "rgba(0, 255, 136, 0.3)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  liveCard: {
    borderColor: "rgba(255, 170, 0, 0.5)",
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 11,
    color: "#00ffaa",
    fontWeight: "bold",
    marginBottom: 12,
  },
  liveCardTitle: {
    color: "#ffaa00",
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    borderWidth: 1,
  },
  statusActive: {
    backgroundColor: "rgba(255, 170, 0, 0.3)",
    borderColor: "#ffaa00",
  },
  statusResolved: {
    backgroundColor: "rgba(0, 255, 136, 0.3)",
    borderColor: "#00ff88",
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#ffffff",
  },
  statsContainer: {
    gap: 8,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    color: "#94a3b8",
  },
  statValue: {
    fontSize: 12,
    fontWeight: "bold",
  },
  statWarning: {
    color: "#ffaa00",
  },
  statSuccess: {
    color: "#00ff88",
  },
  statInfo: {
    color: "#00ffaa",
  },
  detailSection: {
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 10,
    color: "#94a3b8",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 11,
    color: "#e2e8f0",
  },
  detailValueMono: {
    fontSize: 11,
    color: "#00ffaa",
    fontFamily: "monospace",
  },
  detailGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  detailBox: {
    flex: 1,
  },
  coordGrid: {
    flexDirection: "row",
    gap: 8,
  },
  coordBox: {
    flex: 1,
    backgroundColor: "rgba(30, 41, 59, 0.5)",
    padding: 8,
    borderRadius: 4,
  },
  coordLabel: {
    fontSize: 10,
    color: "#94a3b8",
    marginBottom: 2,
  },
  coordValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ffaa",
  },
  signalRow: {
    flexDirection: "column",
    gap: 4,
  },
  signalBarContainer: {
    height: 6,
    backgroundColor: "#1a1f3a",
    borderRadius: 3,
    overflow: "hidden",
  },
  signalBar: {
    height: "100%",
    backgroundColor: "#ffaa00",
    borderRadius: 3,
  },
  threatCritical: {
    color: "#ff0055",
  },
  threatHigh: {
    color: "#ffaa00",
  },
  threatMedium: {
    color: "#ffff00",
  },
  wantedBadge: {
    backgroundColor: "#ff0055",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  wantedText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#ffffff",
  },
  emptyText: {
    fontSize: 11,
    color: "#94a3b8",
    textAlign: "center",
    paddingVertical: 16,
  },
})
