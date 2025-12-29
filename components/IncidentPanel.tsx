"use client"

/**
 * LEFT PANEL - INCIDENT LIST
 * Real-time incident list with filtering and selection
 */

import { useMemo } from "react"
import { View, StyleSheet, FlatList, TouchableOpacity, Text, SafeAreaView } from "react-native"
import { useIncidentStore } from "@/src/store/incidentStore"
import { theme } from "@/src/theme"
import type { IncidentReport } from "@/src/types/index"

interface IncidentPanelProps {
  selectedIncidentId?: string
  onIncidentSelect: (incident: IncidentReport) => void
}

export const IncidentPanel = ({ selectedIncidentId, onIncidentSelect }: IncidentPanelProps) => {
  const incidents = useIncidentStore((state) => state.incidents)

  const sortedIncidents = useMemo(() => {
    return Array.from(incidents.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 20)
  }, [incidents])

  const renderIncidentItem = ({ item }: { item: IncidentReport }) => {
    const isSelected = selectedIncidentId === item.id
    const severityColor = getSeverityColor(item.severity)

    return (
      <TouchableOpacity
        style={[styles.incidentCard, isSelected && styles.selectedCard]}
        onPress={() => onIncidentSelect(item)}
      >
        {/* Header with severity indicator */}
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <View style={[styles.severityDot, { backgroundColor: severityColor }]} />
            <Text style={styles.incidentType}>{item.type}</Text>
          </View>
          <Text style={styles.timestamp}>{formatTime(item.createdAt)}</Text>
        </View>

        {/* Status and location */}
        <Text style={styles.status}>Status: {item.status}</Text>
        <Text style={styles.location} numberOfLines={1}>
          📍 {item.location.latitude.toFixed(4)}°, {item.location.longitude.toFixed(4)}°
        </Text>

        {/* Description */}
        {item.description && (
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        {/* Officer and units */}
        <View style={styles.footer}>
          <Text style={styles.officer}>Officer: {item.officerId}</Text>
          {item.assignedUnits && item.assignedUnits.length > 0 && (
            <Text style={styles.units}>Units: {item.assignedUnits.length}</Text>
          )}
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>INCIDENTS</Text>
        <Text style={styles.count}>{sortedIncidents.length}</Text>
      </View>

      <FlatList
        data={sortedIncidents}
        renderItem={renderIncidentItem}
        keyExtractor={(item) => item.id}
        scrollEnabled={true}
        nestedScrollEnabled={true}
      />
    </SafeAreaView>
  )
}

const getSeverityColor = (severity: number): string => {
  if (severity >= 4) return "#FF0000" // Critical - Red
  if (severity === 3) return "#FF6600" // High - Orange
  if (severity === 2) return "#FFFF00" // Medium - Yellow
  return "#00FF00" // Low - Green
}

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
  },
  header: {
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  count: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: "bold",
  },
  incidentCard: {
    padding: theme.spacing.sm,
    marginHorizontal: theme.spacing.sm,
    marginVertical: 4,
    backgroundColor: theme.colors.surfaceDark,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
  },
  selectedCard: {
    backgroundColor: theme.colors.accent,
    borderLeftColor: theme.colors.success,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  incidentType: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  timestamp: {
    color: theme.colors.textSecondary,
    fontSize: 10,
  },
  status: {
    color: theme.colors.textSecondary,
    fontSize: 10,
    marginVertical: 2,
  },
  location: {
    color: theme.colors.primary,
    fontSize: 10,
    marginVertical: 2,
  },
  description: {
    color: theme.colors.text,
    fontSize: 9,
    marginVertical: 4,
    lineHeight: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  officer: {
    color: theme.colors.textSecondary,
    fontSize: 8,
  },
  units: {
    color: theme.colors.primary,
    fontSize: 8,
    fontWeight: "bold",
  },
})
