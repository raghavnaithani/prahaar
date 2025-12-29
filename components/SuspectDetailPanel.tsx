"use client"

/**
 * RIGHT PANEL - SUSPECT DETAILS
 * Real-time suspect information with metrics and route options
 */

import React, { useState } from "react"
import { View, StyleSheet, ScrollView, Text, TouchableOpacity, SafeAreaView, Animated } from "react-native"
import { theme } from "@/src/theme"
import type { Suspect } from "@/src/types/index"

interface SuspectDetailPanelProps {
  suspect: Suspect | null
}

export const SuspectDetailPanel = ({ suspect }: SuspectDetailPanelProps) => {
  const [pulseAnim] = useState(new Animated.Value(0))

  // Animate threat indicator pulse
  React.useEffect(() => {
    if (!suspect) return

    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ]),
    )
    anim.start()
    return () => anim.stop()
  }, [suspect])

  if (!suspect) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Select a suspect to view details</Text>
        </View>
      </SafeAreaView>
    )
  }

  const threatColor = getThreatColor(suspect.threatLevel)
  const scaleValue = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  })

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header with threat level */}
        <View style={styles.header}>
          <Animated.View
            style={[
              styles.threatIndicator,
              {
                backgroundColor: threatColor,
                transform: [{ scale: scaleValue }],
              },
            ]}
          />
          <View style={styles.headerText}>
            <Text style={styles.name}>{suspect.name}</Text>
            <Text style={styles.threatLevel}>{suspect.threatLevel.toUpperCase()}</Text>
          </View>
        </View>

        {/* Status badges */}
        <View style={styles.statusSection}>
          {suspect.isWanted && (
            <View style={styles.wantedBadge}>
              <Text style={styles.badgeText}>🚨 WANTED</Text>
            </View>
          )}
          <View style={[styles.statusBadge, suspect.knownLocations.length > 0 && styles.activeBadge]}>
            <Text style={styles.badgeText}>{suspect.knownLocations.length > 0 ? "ACTIVE" : "INACTIVE"}</Text>
          </View>
        </View>

        {/* Location info */}
        {suspect.lastSeen && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>CURRENT LOCATION</Text>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Latitude:</Text>
              <Text style={styles.metricValue}>{suspect.lastSeen.latitude.toFixed(6)}°</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Longitude:</Text>
              <Text style={styles.metricValue}>{suspect.lastSeen.longitude.toFixed(6)}°</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Updated:</Text>
              <Text style={styles.metricValue}>{formatRelativeTime(suspect.lastSeen.timestamp)}</Text>
            </View>
          </View>
        )}

        {/* Known locations history */}
        {suspect.knownLocations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>KNOWN LOCATIONS ({suspect.knownLocations.length})</Text>
            {suspect.knownLocations.slice(-5).map((loc, idx) => (
              <View key={idx} style={styles.historyItem}>
                <Text style={styles.historyTime}>{formatRelativeTime(loc.timestamp)}</Text>
                <Text style={styles.historyLocation}>
                  {loc.latitude.toFixed(4)}° / {loc.longitude.toFixed(4)}°
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Predicted route info */}
        {suspect.predictedRoute && suspect.predictedRoute.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PREDICTED ROUTE ({suspect.predictedRoute.length} WAYPOINTS)</Text>
            {suspect.predictedRoute.slice(0, 5).map((waypoint, idx) => (
              <View key={idx} style={styles.waypointItem}>
                <Text style={styles.waypointIndex}>#{idx + 1}</Text>
                <View style={styles.waypointDetails}>
                  <Text style={styles.waypointLocation}>
                    {waypoint.latitude.toFixed(4)}° / {waypoint.longitude.toFixed(4)}°
                  </Text>
                  <Text style={styles.waypointDistance}>~{(idx * 0.5).toFixed(1)} km</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.button, styles.buttonPrimary]}>
            <Text style={styles.buttonText}>INTERCEPT</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.buttonSecondary]}>
            <Text style={styles.buttonText}>ALERT UNITS</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const getThreatColor = (threatLevel: string): string => {
  switch (threatLevel) {
    case "critical":
      return "#FF0000"
    case "high":
      return "#FF6600"
    case "medium":
      return "#FFFF00"
    default:
      return "#00FF00"
  }
}

const formatRelativeTime = (timestamp: number): string => {
  const now = Date.now()
  const diff = now - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (seconds < 60) return `${seconds}s ago`
  if (minutes < 60) return `${minutes}m ago`
  return `${hours}h ago`
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderLeftWidth: 1,
    borderLeftColor: theme.colors.border,
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing.md,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    textAlign: "center",
  },
  header: {
    padding: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  threatIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  headerText: {
    flex: 1,
  },
  name: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "bold",
  },
  threatLevel: {
    color: theme.colors.primary,
    fontSize: 10,
    marginTop: 2,
  },
  statusSection: {
    padding: theme.spacing.sm,
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  wantedBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    backgroundColor: "#FF0000",
    borderRadius: 3,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    backgroundColor: theme.colors.surfaceDark,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: theme.colors.textSecondary,
  },
  activeBadge: {
    borderColor: theme.colors.primary,
  },
  badgeText: {
    color: theme.colors.text,
    fontSize: 9,
    fontWeight: "bold",
  },
  section: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sectionTitle: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    paddingVertical: 2,
  },
  metricLabel: {
    color: theme.colors.textSecondary,
    fontSize: 9,
  },
  metricValue: {
    color: theme.colors.primary,
    fontSize: 9,
    fontFamily: "monospace",
  },
  historyItem: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  historyTime: {
    color: theme.colors.textSecondary,
    fontSize: 8,
  },
  historyLocation: {
    color: theme.colors.text,
    fontSize: 9,
    marginTop: 2,
    fontFamily: "monospace",
  },
  waypointItem: {
    flexDirection: "row",
    padding: 6,
    marginBottom: 6,
    backgroundColor: theme.colors.surfaceDark,
    borderRadius: 3,
    alignItems: "flex-start",
    gap: theme.spacing.sm,
  },
  waypointIndex: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "bold",
    minWidth: 24,
  },
  waypointDetails: {
    flex: 1,
  },
  waypointLocation: {
    color: theme.colors.text,
    fontSize: 9,
    fontFamily: "monospace",
  },
  waypointDistance: {
    color: theme.colors.textSecondary,
    fontSize: 8,
    marginTop: 2,
  },
  actions: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  button: {
    paddingVertical: theme.spacing.sm,
    borderRadius: 4,
    alignItems: "center",
  },
  buttonPrimary: {
    backgroundColor: theme.colors.primary,
  },
  buttonSecondary: {
    backgroundColor: theme.colors.accent,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  buttonText: {
    color: theme.colors.background,
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
})
