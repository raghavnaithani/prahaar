"use client"

import { useState, useEffect } from "react"
import {
  View,
  StyleSheet,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from "react-native"
import { useAuthStore } from "@/src/store/authStore"
import { auditService } from "@/src/services/auditService"
import { featureFlagService } from "@/src/services/featureFlagService"
import { backgroundSyncService } from "@/src/services/backgroundSyncService"
import type { AuditLog } from "@/src/services/auditService"

export default function SettingsScreen() {
  const auth = useAuthStore()
  const setBiometricEnabled = useAuthStore((state) => state.setBiometricEnabled)
  const logout = useAuthStore((state) => state.logout)

  const [mode, setMode] = useState<"settings" | "audit" | "features" | "sync">("settings")
  const [biometricEnabled, setBioMetric] = useState(auth.biometricEnabled)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(false)
  const [availableFeatures, setAvailableFeatures] = useState<Record<string, boolean>>({})
  const [syncStats, setSyncStats] = useState<any>(null)

  useEffect(() => {
    if (mode === "audit") {
      loadAuditLogs()
    } else if (mode === "features") {
      loadFeatureFlags()
    } else if (mode === "sync") {
      loadSyncStats()
    }
  }, [mode])

  const loadAuditLogs = async () => {
    if (!auth.officer) return
    setLoading(true)
    try {
      const logs = await auditService.getLogs(auth.officer.id, 100)
      setAuditLogs(logs)
    } catch (error) {
      console.error("[v0] Error loading audit logs:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadFeatureFlags = async () => {
    if (!auth.officer) return
    setLoading(true)
    try {
      const response = await featureFlagService.getAvailableFeatures()
      const flags: Record<string, boolean> = {}
      response.forEach((f) => {
        flags[f] = true
      })
      setAvailableFeatures(flags)
    } catch (error) {
      console.error("[v0] Error loading features:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadSyncStats = async () => {
    setLoading(true)
    try {
      const stats = await backgroundSyncService.getSyncStats()
      setSyncStats(stats)
    } catch (error) {
      console.error("[v0] Error loading sync stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    Alert.alert("End Session", "Terminate current session?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          if (auth.officer) {
            await auditService.logAction(auth.officer, "SESSION_LOGOUT", {
              timestamp: Date.now(),
            })
          }
          logout()
        },
      },
    ])
  }

  const handleBiometricChange = async (value: boolean) => {
    setBioMetric(value)
    setBiometricEnabled(value)
    if (auth.officer) {
      await auditService.logAction(auth.officer, "CHANGE_BIOMETRIC_SETTING", {
        enabled: value,
      })
    }
  }

  const renderSettingsMode = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>OFFICER INFORMATION</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Badge</Text>
            <Text style={styles.infoValue}>{auth.officer?.badgeNumber}</Text>
          </View>
          <View style={[styles.infoRow, styles.infoRowBorder]}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{auth.officer?.name}</Text>
          </View>
          <View style={[styles.infoRow, styles.infoRowBorder]}>
            <Text style={styles.infoLabel}>Rank</Text>
            <Text style={styles.infoValue}>{auth.officer?.rank}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Department</Text>
            <Text style={styles.infoValue}>{auth.officer?.department}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>SECURITY</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Biometric Authentication</Text>
            <Text style={styles.settingDescription}>Face/fingerprint login</Text>
          </View>
          <Switch
            value={biometricEnabled}
            onValueChange={handleBiometricChange}
            trackColor={{ false: "#1a1f3a", true: "#00ff88" }}
            thumbColor={biometricEnabled ? "#0a0e27" : "#4a5568"}
          />
        </View>

        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>End-to-End Encryption</Text>
            <Text style={styles.settingDescription}>Messages encrypted locally</Text>
          </View>
          <Text style={styles.statusBadge}>ACTIVE</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Data Encryption</Text>
            <Text style={styles.settingDescription}>Evidence encrypted at rest</Text>
          </View>
          <Text style={styles.statusBadge}>ACTIVE</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>APPLICATION</Text>
        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Offline Mode</Text>
            <Text style={styles.settingDescription}>Works without internet</Text>
          </View>
          <Text style={styles.statusBadge}>ENABLED</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Auto-Sync</Text>
            <Text style={styles.settingDescription}>Sync when connected</Text>
          </View>
          <Text style={styles.statusBadge}>ON</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Location Tracking</Text>
            <Text style={styles.settingDescription}>GPS enabled for geo-tagging</Text>
          </View>
          <Text style={styles.statusBadge}>ON</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ABOUT</Text>
        <View style={styles.aboutCard}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Application</Text>
            <Text style={styles.aboutValue}>LEO-TACTICAL</Text>
          </View>
          <View style={[styles.aboutRow, styles.aboutRowBorder]}>
            <Text style={styles.aboutLabel}>Version</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={[styles.aboutRow, styles.aboutRowBorder]}>
            <Text style={styles.aboutLabel}>Build</Text>
            <Text style={styles.aboutValue}>20250126</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Classification</Text>
            <Text style={styles.aboutValue}>TS/SCI</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>END SESSION</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>© 2025 Law Enforcement Operations Authority</Text>
    </ScrollView>
  )

  const renderAuditMode = () => (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00ff88" />
          <Text style={styles.loadingText}>LOADING AUDIT LOGS</Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.auditSectionTitle}>IMMUTABLE AUDIT TRAIL ({auditLogs.length})</Text>

          {auditLogs.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No audit logs</Text>
            </View>
          ) : (
            auditLogs.map((log) => (
              <View key={log.id} style={styles.auditLogCard}>
                <View style={styles.auditHeader}>
                  <Text style={styles.auditAction}>{log.action}</Text>
                  <View style={styles.immutableBadge}>
                    <Text style={styles.immutableText}>🔒 IMMUTABLE</Text>
                  </View>
                </View>
                <Text style={styles.auditTime}>{new Date(log.timestamp).toLocaleString()}</Text>
                <View style={styles.auditDetails}>
                  {Object.entries(log.details).map(([key, value]) => (
                    <Text key={key} style={styles.auditDetail}>
                      {key}: {JSON.stringify(value)}
                    </Text>
                  ))}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  )

  const renderFeaturesMode = () => (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00ff88" />
          <Text style={styles.loadingText}>LOADING FEATURES</Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.auditSectionTitle}>ROLE-BASED FEATURES</Text>
          <Text style={styles.featureSubtitle}>Rank: {auth.officer?.rank}</Text>

          {Object.entries(availableFeatures).map(([feature, enabled]) => (
            <View key={feature} style={styles.featureCard}>
              <View style={styles.featureHeader}>
                <Text style={styles.featureName}>{feature.replace(/_/g, " ").toUpperCase()}</Text>
                <View style={[styles.featureBadge, enabled && styles.featureBadgeEnabled]}>
                  <Text style={styles.featureBadgeText}>{enabled ? "✓ ENABLED" : "○ DISABLED"}</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  )

  const renderSyncMode = () => (
    <View style={styles.container}>
      {loading || !syncStats ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00ff88" />
          <Text style={styles.loadingText}>LOADING SYNC STATUS</Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.auditSectionTitle}>OFFLINE SYNC STATUS</Text>

          <View style={styles.syncCard}>
            <View style={styles.syncRow}>
              <Text style={styles.syncLabel}>Total Items</Text>
              <Text style={styles.syncValue}>{syncStats.totalItems}</Text>
            </View>
            <View style={[styles.syncRow, styles.syncRowBorder]}>
              <Text style={styles.syncLabel}>Synced</Text>
              <Text style={[styles.syncValue, styles.syncValueSuccess]}>{syncStats.syncedItems}</Text>
            </View>
            <View style={[styles.syncRow, styles.syncRowBorder]}>
              <Text style={styles.syncLabel}>Failed</Text>
              <Text style={[styles.syncValue, styles.syncValueError]}>{syncStats.failedItems}</Text>
            </View>
            <View style={[styles.syncRow, styles.syncRowBorder]}>
              <Text style={styles.syncLabel}>Pending</Text>
              <Text style={[styles.syncValue, styles.syncValueWarning]}>{syncStats.pendingItems}</Text>
            </View>
            <View style={styles.syncRow}>
              <Text style={styles.syncLabel}>Last Sync</Text>
              <Text style={styles.syncValue}>
                {syncStats.lastSyncTime ? new Date(syncStats.lastSyncTime).toLocaleTimeString() : "Never"}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.syncButton}
            onPress={async () => {
              setLoading(true)
              await backgroundSyncService.processPendingSync()
              loadSyncStats()
            }}
          >
            <Text style={styles.syncButtonText}>SYNC NOW</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>SETTINGS</Text>
        <Text style={styles.subtitle}>Device & Account Configuration</Text>
      </View>

      <View style={styles.modeSelector}>
        {["settings", "features", "audit", "sync"].map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.modeButton, mode === m && styles.modeButtonActive]}
            onPress={() => setMode(m as any)}
          >
            <Text style={[styles.modeButtonText, mode === m && styles.modeButtonTextActive]}>
              {m === "settings" ? "SETTINGS" : m === "features" ? "FEATURES" : m === "audit" ? "AUDIT" : "SYNC"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {mode === "settings" && renderSettingsMode()}
      {mode === "audit" && renderAuditMode()}
      {mode === "features" && renderFeaturesMode()}
      {mode === "sync" && renderSyncMode()}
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
  modeSelector: {
    flexDirection: "row",
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
    gap: 4,
  },
  modeButton: {
    flex: 1,
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 4,
    paddingVertical: 8,
    alignItems: "center",
  },
  modeButtonActive: {
    borderColor: "#00ff88",
    backgroundColor: "#1a1f3a",
  },
  modeButtonText: {
    fontSize: 8,
    color: "#4a5568",
    fontWeight: "bold",
  },
  modeButtonTextActive: {
    color: "#00ff88",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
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
  emptyState: {
    paddingVertical: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 12,
    color: "#4a5568",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#4a5568",
    letterSpacing: 2,
    marginBottom: 12,
    textTransform: "uppercase",
  },
  infoCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  infoLabel: {
    fontSize: 11,
    color: "#4a5568",
    fontWeight: "bold",
  },
  infoValue: {
    fontSize: 11,
    color: "#00ff88",
    fontWeight: "bold",
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 10,
    color: "#4a5568",
  },
  statusBadge: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#00ff88",
    backgroundColor: "#1a1f3a",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
  },
  aboutCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    overflow: "hidden",
  },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  aboutRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  aboutLabel: {
    fontSize: 11,
    color: "#4a5568",
    fontWeight: "bold",
  },
  aboutValue: {
    fontSize: 11,
    color: "#00ff88",
  },
  logoutButton: {
    backgroundColor: "#ff0055",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
    marginVertical: 24,
  },
  logoutButtonText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 1,
  },
  footer: {
    fontSize: 9,
    color: "#2a3050",
    textAlign: "center",
    marginBottom: 32,
  },
  auditSectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ff88",
    letterSpacing: 1,
    marginBottom: 4,
  },
  featureSubtitle: {
    fontSize: 10,
    color: "#4a5568",
    marginBottom: 16,
  },
  auditLogCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  auditHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  auditAction: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#00ff88",
  },
  immutableBadge: {
    backgroundColor: "#00ff88",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  immutableText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#0a0e27",
  },
  auditTime: {
    fontSize: 9,
    color: "#4a5568",
    marginBottom: 8,
  },
  auditDetails: {
    backgroundColor: "#0a0e27",
    borderRadius: 4,
    padding: 8,
  },
  auditDetail: {
    fontSize: 9,
    color: "#00ff88",
    fontFamily: "monospace",
    marginBottom: 4,
  },
  featureCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  featureHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  featureName: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#ffffff",
  },
  featureBadge: {
    backgroundColor: "#4a5568",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
  },
  featureBadgeEnabled: {
    backgroundColor: "#00ff88",
  },
  featureBadgeText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#0a0e27",
  },
  syncCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 16,
  },
  syncRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  syncRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  syncLabel: {
    fontSize: 11,
    color: "#4a5568",
    fontWeight: "bold",
  },
  syncValue: {
    fontSize: 11,
    color: "#00ff88",
    fontWeight: "bold",
  },
  syncValueSuccess: {
    color: "#00ff88",
  },
  syncValueError: {
    color: "#ff0055",
  },
  syncValueWarning: {
    color: "#ffaa00",
  },
  syncButton: {
    backgroundColor: "#00ff88",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  syncButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#0a0e27",
    letterSpacing: 1,
  },
})
