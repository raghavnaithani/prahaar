"use client"

import { useState, useEffect } from "react"
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  FlatList,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native"
import * as Location from "expo-location"
import { useAuthStore } from "@/src/store/authStore"
import { useIncidentStore } from "@/src/store/incidentStore"
import { apiService } from "@/src/services/apiService"
import { auditService } from "@/src/services/auditService"
import { syncService } from "@/src/services/syncService"
import { useTrackingStore } from "@/src/store/trackingStore"
import type { IncidentReport, Location as LocationType } from "@/src/types/index"

export default function IncidentReportScreen() {
  const auth = useAuthStore()
  const suspects = useTrackingStore((state) => state.suspects)
  const addIncident = useIncidentStore((state) => state.addIncident)
  const updateIncident = useIncidentStore((state) => state.updateIncident)

  const [mode, setMode] = useState<"list" | "create" | "detail">("list")
  const [incidents, setIncidents] = useState<IncidentReport[]>([])
  const [selectedIncident, setSelectedIncident] = useState<IncidentReport | null>(null)
  const [loading, setLoading] = useState(false)

  // Form state
  const [incidentType, setIncidentType] = useState("felony_stop")
  const [description, setDescription] = useState("")
  const [selectedSuspects, setSelectedSuspects] = useState<string[]>([])
  const [currentLocation, setCurrentLocation] = useState<LocationType | null>(null)

  const incidentTypes = [
    { id: "felony_stop", label: "Felony Stop" },
    { id: "apprehension", label: "Apprehension" },
    { id: "assault_officer", label: "Assault on Officer" },
    { id: "pursuit", label: "Vehicle Pursuit" },
    { id: "welfare_check", label: "Welfare Check" },
    { id: "property_crime", label: "Property Crime" },
  ]

  // Load incidents on mount
  useEffect(() => {
    loadIncidents()
  }, [])

  const loadIncidents = async () => {
    if (!auth.officer) return
    setLoading(true)
    try {
      const response = await apiService.getIncidents(auth.officer.id)
      if (response.incidents) {
        setIncidents(response.incidents)
        response.incidents.forEach((incident) => addIncident(incident))
      }
    } catch (error) {
      console.error("[v0] Error loading incidents:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateIncident = async () => {
    if (!auth.officer || !description.trim()) {
      Alert.alert("Error", "Please fill in required fields")
      return
    }

    setLoading(true)
    try {
      const location =
        currentLocation ||
        (await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        })
          .then((pos) => ({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            timestamp: Date.now(),
            accuracy: pos.coords.accuracy || undefined,
          }))
          .catch(() => ({
            latitude: 37.7749,
            longitude: -122.4194,
            timestamp: Date.now(),
          })))

      const incidentId = `INC_${Date.now()}`

      const incident: IncidentReport = {
        id: incidentId,
        officerId: auth.officer.id,
        type: incidentType,
        location,
        description,
        suspects: selectedSuspects,
        evidence: [],
        status: "open",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      // Add to local store
      addIncident(incident)
      setIncidents([incident, ...incidents])

      // Queue for sync
      await syncService.addToQueue(auth.deviceId, "incident", "create", incident, "high")

      // Log audit trail
      await auditService.logAction(auth.officer, "CREATE_INCIDENT", {
        incidentId,
        type: incidentType,
        suspectCount: selectedSuspects.length,
      })

      Alert.alert("Success", `Incident ${incidentId} created and queued for sync`)

      // Reset form
      setDescription("")
      setSelectedSuspects([])
      setCurrentLocation(null)
      setMode("list")
    } catch (error) {
      console.error("[v0] Error creating incident:", error)
      Alert.alert("Error", "Failed to create incident")
    } finally {
      setLoading(false)
    }
  }

  const handleCloseIncident = async () => {
    if (!selectedIncident || !auth.officer) return

    setLoading(true)
    try {
      const updated: IncidentReport = {
        ...selectedIncident,
        status: "closed",
        updatedAt: Date.now(),
      }

      updateIncident(selectedIncident.id, { status: "closed", updatedAt: Date.now() })
      setIncidents(incidents.map((i) => (i.id === selectedIncident.id ? updated : i)))

      await syncService.addToQueue(auth.deviceId, "incident", "update", updated, "high")

      await auditService.logAction(auth.officer, "CLOSE_INCIDENT", {
        incidentId: selectedIncident.id,
      })

      setSelectedIncident(updated)
      Alert.alert("Success", "Incident closed")
    } catch (error) {
      console.error("[v0] Error closing incident:", error)
      Alert.alert("Error", "Failed to close incident")
    } finally {
      setLoading(false)
    }
  }

  const toggleSuspectSelection = (suspectId: string) => {
    setSelectedSuspects((prev) =>
      prev.includes(suspectId) ? prev.filter((id) => id !== suspectId) : [...prev, suspectId],
    )
  }

  const handleGetLocation = async () => {
    try {
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      })
      setCurrentLocation({
        latitude: coords.latitude,
        longitude: coords.longitude,
        timestamp: Date.now(),
        accuracy: coords.accuracy || undefined,
      })
      Alert.alert("Location", `Captured: ${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`)
    } catch (error) {
      Alert.alert("Error", "Unable to get location")
    }
  }

  const renderListMode = () => (
    <View style={styles.content}>
      {incidents.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>NO INCIDENTS</Text>
          <Text style={styles.emptyText}>Create your first incident report</Text>
        </View>
      )}

      <FlatList
        data={incidents}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.incidentCard}
            onPress={() => {
              setSelectedIncident(item)
              setMode("detail")
            }}
          >
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardId}>{item.id}</Text>
                <Text style={styles.cardType}>{item.type.replace(/_/g, " ").toUpperCase()}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  item.status === "open" && styles.statusOpen,
                  item.status === "closed" && styles.statusClosed,
                ]}
              >
                <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={styles.cardDescription}>{item.description}</Text>
            <View style={styles.cardMeta}>
              <Text style={styles.cardLocation}>
                {item.location.latitude.toFixed(4)}, {item.location.longitude.toFixed(4)}
              </Text>
              <Text style={styles.cardTime}>{new Date(item.createdAt).toLocaleString()}</Text>
            </View>
            {item.evidence.length > 0 && <Text style={styles.cardEvidence}>Evidence: {item.evidence.length}</Text>}
          </TouchableOpacity>
        )}
      />
    </View>
  )

  const renderCreateMode = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>INCIDENT TYPE</Text>
        <View style={styles.typeGrid}>
          {incidentTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[styles.typeButton, incidentType === type.id && styles.typeButtonActive]}
              onPress={() => setIncidentType(type.id)}
            >
              <Text style={[styles.typeButtonText, incidentType === type.id && styles.typeButtonTextActive]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>DESCRIPTION</Text>
        <TextInput
          style={styles.descriptionInput}
          placeholder="Detailed incident description..."
          placeholderTextColor="#4a5568"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>LOCATION</Text>
        <TouchableOpacity style={styles.locationButton} onPress={handleGetLocation}>
          <Text style={styles.locationButtonText}>GET GPS LOCATION</Text>
        </TouchableOpacity>
        {currentLocation && (
          <View style={styles.locationDisplay}>
            <Text style={styles.locationText}>Lat: {currentLocation.latitude.toFixed(4)}</Text>
            <Text style={styles.locationText}>Lon: {currentLocation.longitude.toFixed(4)}</Text>
            {currentLocation.accuracy && (
              <Text style={styles.accuracyText}>Accuracy: ±{currentLocation.accuracy?.toFixed(1)} m</Text>
            )}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>INVOLVED SUSPECTS</Text>
        {Array.from(suspects.values()).map((suspect) => (
          <TouchableOpacity
            key={suspect.id}
            style={[styles.suspectCheckbox, selectedSuspects.includes(suspect.id) && styles.checkboxChecked]}
            onPress={() => toggleSuspectSelection(suspect.id)}
          >
            <Text style={styles.checkboxMarker}>{selectedSuspects.includes(suspect.id) ? "☑" : "☐"}</Text>
            <Text style={styles.checkboxLabel}>{suspect.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handleCreateIncident}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#0a0e27" /> : <Text style={styles.submitButtonText}>CREATE REPORT</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={() => setMode("list")}>
          <Text style={styles.cancelButtonText}>CANCEL</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )

  const renderDetailMode = () => (
    <ScrollView style={styles.content}>
      {selectedIncident && (
        <View>
          <View style={styles.detailHeader}>
            <Text style={styles.detailId}>{selectedIncident.id}</Text>
            <View
              style={[
                styles.detailStatus,
                selectedIncident.status === "open" && styles.statusOpen,
                selectedIncident.status === "closed" && styles.statusClosed,
              ]}
            >
              <Text style={styles.statusText}>{selectedIncident.status.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>TYPE</Text>
            <Text style={styles.detailValue}>{selectedIncident.type.replace(/_/g, " ")}</Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>DESCRIPTION</Text>
            <Text style={styles.detailValue}>{selectedIncident.description}</Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>LOCATION</Text>
            <Text style={styles.detailValue}>
              {selectedIncident.location.latitude.toFixed(4)}, {selectedIncident.location.longitude.toFixed(4)}
            </Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>SUSPECTS ({selectedIncident.suspects.length})</Text>
            {selectedIncident.suspects.length === 0 ? (
              <Text style={styles.detailValue}>None</Text>
            ) : (
              selectedIncident.suspects.map((suspectId) => (
                <Text key={suspectId} style={styles.detailValue}>
                  • {suspectId}
                </Text>
              ))
            )}
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>EVIDENCE ({selectedIncident.evidence.length})</Text>
            {selectedIncident.evidence.length === 0 ? (
              <Text style={styles.detailValue}>None</Text>
            ) : (
              selectedIncident.evidence.map((evId) => (
                <Text key={evId} style={styles.detailValue}>
                  • {evId}
                </Text>
              ))
            )}
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>TIMESTAMPS</Text>
            <Text style={styles.detailValue}>Created: {new Date(selectedIncident.createdAt).toLocaleString()}</Text>
            <Text style={styles.detailValue}>Updated: {new Date(selectedIncident.updatedAt).toLocaleString()}</Text>
          </View>

          {selectedIncident.status === "open" && (
            <TouchableOpacity
              style={[styles.closeButtonDetail, loading && styles.buttonDisabled]}
              onPress={handleCloseIncident}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.closeButtonText}>CLOSE INCIDENT</Text>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.backButtonDetail} onPress={() => setMode("list")}>
            <Text style={styles.backButtonText}>BACK TO LIST</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>INCIDENT REPORTS</Text>
        <Text style={styles.subtitle}>Field Documentation & Evidence</Text>
      </View>

      {mode === "list" && (
        <>
          {renderListMode()}
          <TouchableOpacity
            style={styles.fab}
            onPress={() => {
              setDescription("")
              setSelectedSuspects([])
              setCurrentLocation(null)
              setMode("create")
            }}
          >
            <Text style={styles.fabText}>+</Text>
          </TouchableOpacity>
        </>
      )}

      {mode === "create" && renderCreateMode()}
      {mode === "detail" && renderDetailMode()}
    </SafeAreaView>
  )
}

// ... existing styles ...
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4a5568",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 12,
    color: "#4a5568",
  },
  incidentCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  cardId: {
    fontSize: 10,
    color: "#4a5568",
    marginBottom: 4,
  },
  cardType: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ff88",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#1a1f3a",
  },
  statusOpen: {
    backgroundColor: "#ff0055",
  },
  statusClosed: {
    backgroundColor: "#00ff88",
  },
  statusText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#ffffff",
  },
  cardDescription: {
    fontSize: 11,
    color: "#ffffff",
    marginBottom: 8,
    lineHeight: 16,
  },
  cardMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  cardLocation: {
    fontSize: 9,
    color: "#4a5568",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  cardTime: {
    fontSize: 9,
    color: "#4a5568",
  },
  cardEvidence: {
    fontSize: 10,
    color: "#00ff88",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#00ff88",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#00ff88",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#0a0e27",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#4a5568",
    letterSpacing: 1,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeButton: {
    flex: 0.48,
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  typeButtonActive: {
    borderColor: "#00ff88",
    backgroundColor: "#1a1f3a",
  },
  typeButtonText: {
    fontSize: 10,
    color: "#4a5568",
    textAlign: "center",
    fontWeight: "bold",
  },
  typeButtonTextActive: {
    color: "#00ff88",
  },
  descriptionInput: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: "#ffffff",
    fontSize: 12,
    textAlignVertical: "top",
  },
  locationButton: {
    backgroundColor: "#00ff88",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 12,
  },
  locationButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#0a0e27",
    letterSpacing: 1,
  },
  locationDisplay: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 6,
    padding: 12,
  },
  locationText: {
    fontSize: 11,
    color: "#00ff88",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    marginBottom: 4,
  },
  accuracyText: {
    fontSize: 10,
    color: "#4a5568",
  },
  suspectCheckbox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  checkboxChecked: {
    borderColor: "#00ff88",
    backgroundColor: "#1a1f3a",
  },
  checkboxMarker: {
    fontSize: 14,
    marginRight: 12,
    color: "#00ff88",
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 12,
    color: "#ffffff",
  },
  buttonGroup: {
    gap: 8,
    marginBottom: 24,
  },
  submitButton: {
    backgroundColor: "#00ff88",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#0a0e27",
    letterSpacing: 1,
  },
  cancelButton: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#4a5568",
    letterSpacing: 1,
  },
  detailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  detailId: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#00ff88",
  },
  detailStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#1a1f3a",
  },
  detailSection: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  detailLabel: {
    fontSize: 10,
    color: "#4a5568",
    letterSpacing: 1,
    marginBottom: 6,
    fontWeight: "bold",
  },
  detailValue: {
    fontSize: 12,
    color: "#ffffff",
    lineHeight: 18,
  },
  closeButtonDetail: {
    backgroundColor: "#ff0055",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 12,
  },
  closeButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 1,
  },
  backButtonDetail: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 24,
  },
  backButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#4a5568",
    letterSpacing: 1,
  },
})
