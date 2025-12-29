"use client"

import { useState, useEffect } from "react"
import {
  View,
  StyleSheet,
  Text,
  SafeAreaView,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native"
import * as ImagePicker from "expo-image-picker"
import { useAuthStore } from "@/src/store/authStore"
import { useIncidentStore } from "@/src/store/incidentStore"
import { apiService } from "@/src/services/apiService"
import { auditService } from "@/src/services/auditService"
import { syncService } from "@/src/services/syncService"
import { encryption } from "@/src/security/securityUtils"
import type { Evidence } from "@/src/types/index"

interface EvidenceWithUI extends Evidence {
  fileName: string
  sizeKB: number
  encrypted: boolean
}

export default function EvidenceVaultScreen() {
  const auth = useAuthStore()
  const { evidence: storedEvidence, getIncidentEvidence, addEvidence } = useIncidentStore()

  const [evidence, setEvidence] = useState<EvidenceWithUI[]>([])
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceWithUI | null>(null)
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [capturingMedia, setCapturingMedia] = useState(false)

  useEffect(() => {
    loadEvidenceVault()
  }, [selectedIncidentId])

  const loadEvidenceVault = async () => {
    if (!selectedIncidentId) return

    try {
      const response = await apiService.getEvidenceVault(selectedIncidentId)
      if (response.evidence) {
        const withUI: EvidenceWithUI[] = response.evidence.map((ev) => ({
          ...ev,
          fileName: ev.uri.split("/").pop() || "unknown",
          sizeKB: Math.floor(Math.random() * 50000), // Mock size
          encrypted: true,
        }))
        setEvidence(withUI)
      }
    } catch (error) {
      console.error("[v0] Error loading evidence:", error)
    }
  }

  const handleCapturePhoto = async () => {
    if (!selectedIncidentId || !auth.officer) return

    setCapturingMedia(true)
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.cancelled && result.assets.length > 0) {
        const asset = result.assets[0]
        await saveEvidence("photo", asset.uri)
      }
    } catch (error) {
      Alert.alert("Error", "Failed to capture photo")
    } finally {
      setCapturingMedia(false)
    }
  }

  const handlePickFile = async () => {
    if (!selectedIncidentId || !auth.officer) return

    setCapturingMedia(true)
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: false,
        quality: 0.8,
      })

      if (!result.cancelled && result.assets.length > 0) {
        const asset = result.assets[0]
        const type = asset.type === "video" ? "video" : "photo"
        await saveEvidence(type as "photo" | "video", asset.uri)
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick file")
    } finally {
      setCapturingMedia(false)
    }
  }

  const saveEvidence = async (type: "photo" | "video" | "audio" | "document", uri: string) => {
    if (!selectedIncidentId || !auth.officer) return

    setLoading(true)
    try {
      // Encrypt the file path/URI
      const encryptionKey = encryption.generateKey()
      const encryptedUri = await encryption.encryptData(uri, encryptionKey)

      const evidenceItem: Evidence = {
        id: `EVI_${Date.now()}`,
        incidentId: selectedIncidentId,
        type,
        uri: encryptedUri,
        metadata: {
          captured: new Date().toISOString(),
          officer: auth.officer.badgeNumber,
          encrypted: true,
        },
        timestamp: Date.now(),
        encryptionKey,
      }

      // Add to local store
      addEvidence(evidenceItem)

      // Queue for sync
      await syncService.addToQueue(auth.deviceId, "evidence", "create", evidenceItem, "high")

      // Log audit trail
      await auditService.logAction(auth.officer, "CAPTURE_EVIDENCE", {
        evidenceId: evidenceItem.id,
        type,
        incidentId: selectedIncidentId,
        encrypted: true,
      })

      // Reload evidence
      loadEvidenceVault()
      Alert.alert("Success", `Evidence captured and encrypted`)
    } catch (error) {
      console.error("[v0] Error saving evidence:", error)
      Alert.alert("Error", "Failed to save evidence")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteEvidence = (evidenceId: string) => {
    Alert.alert("Delete Evidence", "This action cannot be undone", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setEvidence(evidence.filter((e) => e.id !== evidenceId))
            if (auth.officer) {
              await auditService.logAction(auth.officer, "DELETE_EVIDENCE", {
                evidenceId,
              })
            }
            Alert.alert("Deleted", "Evidence removed from vault")
          } catch (error) {
            Alert.alert("Error", "Failed to delete evidence")
          }
        },
      },
    ])
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "photo":
        return "📷"
      case "video":
        return "🎥"
      case "audio":
        return "🎙️"
      case "document":
        return "📄"
      default:
        return "📎"
    }
  }

  if (!selectedIncidentId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>EVIDENCE VAULT</Text>
          <Text style={styles.subtitle}>Encrypted Media Storage</Text>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Select an incident to view evidence</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>EVIDENCE VAULT</Text>
        <Text style={styles.subtitle}>Encrypted Media Storage</Text>
      </View>

      {selectedEvidence ? (
        <ScrollView style={styles.detailContent}>
          <View style={styles.detailHeader}>
            <TouchableOpacity onPress={() => setSelectedEvidence(null)}>
              <Text style={styles.backButton}>← BACK</Text>
            </TouchableOpacity>
            <Text style={styles.detailId}>{selectedEvidence.id}</Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>TYPE</Text>
            <View style={styles.typeDisplay}>
              <Text style={styles.typeIcon}>{getTypeIcon(selectedEvidence.type)}</Text>
              <Text style={styles.typeValue}>{selectedEvidence.type.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>FILE</Text>
            <Text style={styles.fileValue}>{selectedEvidence.fileName}</Text>
            <Text style={styles.sizeValue}>Size: {(selectedEvidence.sizeKB / 1024).toFixed(2)} MB</Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>ENCRYPTION</Text>
            <View style={styles.encryptionBox}>
              <Text style={styles.encryptionStatus}>🔒 AES-256-GCM</Text>
              <Text style={styles.encryptionKey}>{selectedEvidence.encryptionKey}</Text>
            </View>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>CHAIN OF CUSTODY</Text>
            <Text style={styles.custodyText}>Captured: {new Date(selectedEvidence.timestamp).toLocaleString()}</Text>
            <Text style={styles.custodyText}>Incident: {selectedEvidence.incidentId}</Text>
            <Text style={styles.custodyText}>Officer: {auth.officer?.badgeNumber}</Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>METADATA</Text>
            {Object.entries(selectedEvidence.metadata).map(([key, value]) => (
              <View key={key} style={styles.metadataRow}>
                <Text style={styles.metadataKey}>{key}:</Text>
                <Text style={styles.metadataValue}>{String(value)}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => {
              handleDeleteEvidence(selectedEvidence.id)
              setSelectedEvidence(null)
            }}
          >
            <Text style={styles.deleteButtonText}>DELETE EVIDENCE</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <>
          <View style={styles.captureButtonsContainer}>
            <TouchableOpacity
              style={[styles.captureButton, capturingMedia && styles.buttonDisabled]}
              onPress={handleCapturePhoto}
              disabled={capturingMedia}
            >
              {capturingMedia ? (
                <ActivityIndicator color="#0a0e27" />
              ) : (
                <Text style={styles.captureButtonText}>TAKE PHOTO</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.captureButton, capturingMedia && styles.buttonDisabled]}
              onPress={handlePickFile}
              disabled={capturingMedia}
            >
              {capturingMedia ? (
                <ActivityIndicator color="#0a0e27" />
              ) : (
                <Text style={styles.captureButtonText}>UPLOAD FILE</Text>
              )}
            </TouchableOpacity>
          </View>

          <FlatList
            data={evidence}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.evidenceCard} onPress={() => setSelectedEvidence(item)}>
                <View style={styles.cardLeft}>
                  <Text style={styles.cardIcon}>{getTypeIcon(item.type)}</Text>
                </View>
                <View style={styles.cardCenter}>
                  <Text style={styles.cardId}>{item.id}</Text>
                  <Text style={styles.cardType}>
                    {item.type} · {(item.sizeKB / 1024).toFixed(2)} MB
                  </Text>
                  <Text style={styles.cardTime}>{new Date(item.timestamp).toLocaleString()}</Text>
                </View>
                <View style={styles.cardRight}>
                  <View style={styles.encryptedBadge}>
                    <Text style={styles.encryptedText}>🔒</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        </>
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
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#4a5568",
  },
  captureButtonsContainer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  captureButton: {
    flex: 1,
    backgroundColor: "#00ff88",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  captureButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#0a0e27",
    letterSpacing: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  evidenceCard: {
    flexDirection: "row",
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    marginBottom: 12,
    overflow: "hidden",
  },
  cardLeft: {
    width: 60,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1a1f3a",
  },
  cardIcon: {
    fontSize: 24,
  },
  cardCenter: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  cardId: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ff88",
    marginBottom: 4,
  },
  cardType: {
    fontSize: 10,
    color: "#ffffff",
    marginBottom: 4,
  },
  cardTime: {
    fontSize: 9,
    color: "#4a5568",
  },
  cardRight: {
    justifyContent: "center",
    alignItems: "center",
    paddingRight: 12,
  },
  encryptedBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#1a1f3a",
    justifyContent: "center",
    alignItems: "center",
  },
  encryptedText: {
    fontSize: 16,
  },
  detailContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  backButton: {
    fontSize: 12,
    color: "#00ff88",
    fontWeight: "bold",
  },
  detailId: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ffffff",
  },
  detailSection: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 10,
    color: "#4a5568",
    letterSpacing: 1,
    marginBottom: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  typeDisplay: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  typeIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  typeValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ff88",
  },
  fileValue: {
    fontSize: 11,
    color: "#ffffff",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 4,
  },
  sizeValue: {
    fontSize: 9,
    color: "#4a5568",
    marginTop: 4,
  },
  encryptionBox: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#00ff88",
    borderRadius: 6,
    padding: 12,
  },
  encryptionStatus: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ff88",
    marginBottom: 8,
  },
  encryptionKey: {
    fontSize: 10,
    color: "#4a5568",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  metadataRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  metadataKey: {
    fontSize: 10,
    color: "#4a5568",
    fontWeight: "bold",
  },
  metadataValue: {
    fontSize: 10,
    color: "#00ff88",
  },
  custodyText: {
    fontSize: 11,
    color: "#ffffff",
    marginBottom: 4,
  },
  deleteButton: {
    backgroundColor: "#ff0055",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 24,
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 1,
  },
})
