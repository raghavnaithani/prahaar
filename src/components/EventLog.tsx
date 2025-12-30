/**
 * EVENT LOG PANEL
 * Real-time event log displaying active tracking events
 * Adapted from v0-digital-address-project for React Native
 */

import React, { useState } from "react"
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native"
import type { Alert } from "@/src/types/index"

interface EventLogProps {
  events: Alert[]
  selectedEvent: Alert | null
  onSelectEvent: (event: Alert) => void
}

export default function EventLog({ events, selectedEvent, onSelectEvent }: EventLogProps) {
  const [filter, setFilter] = useState<"all" | "active" | "resolved">("all")

  const filtered = events.filter((e) => {
    if (filter === "active") return !e.acknowledged
    if (filter === "resolved") return e.acknowledged
    return true
  })

  const getStatusColor = (acknowledged: boolean) => {
    return acknowledged ? "#00ff88" : "#ffaa00"
  }

  const getStatusText = (acknowledged: boolean) => {
    return acknowledged ? "Resolved" : "In Progress"
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Real-Time Event Log</Text>
        <View style={styles.filterButtons}>
          <TouchableOpacity
            style={[styles.filterButton, filter === "all" && styles.filterButtonActive]}
            onPress={() => setFilter("all")}
          >
            <Text style={[styles.filterText, filter === "all" && styles.filterTextActive]}>All Events</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === "active" && styles.filterButtonActiveYellow]}
            onPress={() => setFilter("active")}
          >
            <Text style={[styles.filterText, filter === "active" && styles.filterTextActive]}>Active</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === "resolved" && styles.filterButtonActiveGreen]}
            onPress={() => setFilter("resolved")}
          >
            <Text style={[styles.filterText, filter === "resolved" && styles.filterTextActive]}>Resolved</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Events List */}
      <ScrollView style={styles.eventsList} showsVerticalScrollIndicator={false}>
        {filtered.map((event) => (
          <TouchableOpacity
            key={event.id}
            style={[styles.eventCard, selectedEvent?.id === event.id && styles.eventCardSelected]}
            onPress={() => onSelectEvent(event)}
          >
            <View style={styles.eventHeader}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <View
                style={[
                  styles.statusBadge,
                  { borderColor: getStatusColor(event.acknowledged), backgroundColor: `${getStatusColor(event.acknowledged)}20` },
                ]}
              >
                <Text style={[styles.statusText, { color: getStatusColor(event.acknowledged) }]}>
                  {getStatusText(event.acknowledged)}
                </Text>
              </View>
            </View>

            <Text style={styles.eventDescription}>{event.message}</Text>

            <View style={styles.eventFooter}>
              <Text style={styles.eventTime}>{new Date(event.createdAt).toLocaleTimeString()}</Text>
              <Text style={styles.eventId}>ID: {event.id.substring(0, 8)}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No events to display</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: 280,
    backgroundColor: "rgba(10, 14, 39, 0.5)",
    borderRightWidth: 1,
    borderRightColor: "rgba(0, 255, 136, 0.3)",
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 255, 136, 0.3)",
  },
  title: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ffaa",
    marginBottom: 12,
    letterSpacing: 1,
  },
  filterButtons: {
    flexDirection: "row",
    gap: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: "#1a1f3a",
    borderRadius: 4,
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "rgba(0, 255, 136, 0.3)",
  },
  filterButtonActiveYellow: {
    backgroundColor: "rgba(255, 170, 0, 0.3)",
  },
  filterButtonActiveGreen: {
    backgroundColor: "rgba(0, 255, 136, 0.3)",
  },
  filterText: {
    fontSize: 10,
    color: "#94a3b8",
  },
  filterTextActive: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  eventsList: {
    flex: 1,
    padding: 8,
  },
  eventCard: {
    backgroundColor: "rgba(15, 20, 39, 0.5)",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  eventCardSelected: {
    borderColor: "#00ffaa",
    backgroundColor: "rgba(0, 255, 136, 0.2)",
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  eventTitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ffaa",
    marginRight: 8,
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "bold",
  },
  eventDescription: {
    fontSize: 11,
    color: "#94a3b8",
    marginBottom: 8,
  },
  eventFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  eventTime: {
    fontSize: 10,
    color: "#64748b",
  },
  eventId: {
    fontSize: 10,
    color: "#64748b",
    fontFamily: "monospace",
  },
  emptyState: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 12,
    color: "#64748b",
  },
})
