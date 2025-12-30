"use client"

import { useEffect, useState, useRef } from "react"
import { View, StyleSheet, Text, TouchableOpacity, SafeAreaView, Dimensions, Platform, ScrollView } from "react-native"
import { useTrackingStore } from "@/src/store/trackingStore"
import { useAuthStore } from "@/src/store/authStore"
import { apiService } from "@/src/services/apiService"
import { auditService } from "@/src/services/auditService"
import { calculateDistance } from "@/src/utils/routePrediction"
import { APP_CONFIG } from "@/src/config/app-config"
import { MapboxMap } from "../../components/MapboxMap"
import Map3D from "@/src/components/Map3D"
import type { Location, Suspect } from "@/src/types/index"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

interface RouteOption {
  id: string
  name: string
  duration: number
  distance: number
  polyline: string
  riskLevel: "low" | "medium" | "high"
}

export default function TrackingMapScreen() {
  const activeSuspect = useTrackingStore((state) => state.activeSuspect)
  const setActiveSuspect = useTrackingStore((state) => state.setActiveSuspect)
  const suspects = useTrackingStore((state) => state.suspects)
  const updateSuspectLocation = useTrackingStore((state) => state.updateSuspectLocation)

  const [selectedSuspect, setSelectedSuspect] = useState<Suspect | null>(activeSuspect || null)
  const [predictedRoute, setPredictedRoute] = useState<Location[]>([])
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([])
  const [mapCenter, setMapCenter] = useState({ lat: 37.7749, lon: -122.4194 })
  const [zoom, setZoom] = useState(13)
  const [loading, setLoading] = useState(false)
  const [liveTracking, setLiveTracking] = useState(false)
  const updateInterval = useRef<NodeJS.Timeout>()
  const auth = useAuthStore()

  // Load initial suspect locations
  useEffect(() => {
    const loadSuspects = async () => {
      try {
        const locations = await apiService.getSuspectLocations()
        locations.forEach((suspect) => {
          useTrackingStore.getState().addSuspect(suspect)
        })
      } catch (error) {
        console.error("[v0] Error loading suspects:", error)
      }
    }
    loadSuspects()
  }, [])

  // Track active suspect
  useEffect(() => {
    if (activeSuspect) {
      setSelectedSuspect(activeSuspect)
      if (activeSuspect.lastSeen) {
        setMapCenter({
          lat: activeSuspect.lastSeen.latitude,
          lon: activeSuspect.lastSeen.longitude,
        })
      }
    }
  }, [activeSuspect])

  // Load route options for selected suspect
  useEffect(() => {
    if (selectedSuspect && selectedSuspect.lastSeen) {
      loadRouteOptions()
      loadPredictedRoute()
      if (liveTracking) {
        startLiveTracking()
      }
    }

    return () => {
      if (updateInterval.current) {
        clearInterval(updateInterval.current)
      }
    }
  }, [selectedSuspect, liveTracking])

  const loadRouteOptions = async () => {
    if (!selectedSuspect?.lastSeen) return

    setLoading(true)
    try {
      // Get multiple route options like Google Maps
      const routes = await apiService.getRouteOptions(
        selectedSuspect.lastSeen.latitude,
        selectedSuspect.lastSeen.longitude,
        selectedSuspect.lastSeen.latitude + 0.02, // Simulate destination 2km away
        selectedSuspect.lastSeen.longitude + 0.02,
      )

      if (routes.routes) {
        setRouteOptions(routes.routes)
      }
    } catch (error) {
      console.error("[v0] Route options error:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadPredictedRoute = async () => {
    if (!selectedSuspect?.lastSeen) return

    try {
      const prediction = await apiService.predictSuspectMovement(selectedSuspect.id)

      if (prediction.predictedLocations) {
        setPredictedRoute(prediction.predictedLocations)
      }
    } catch (error) {
      console.error("[v0] Route prediction error:", error)
    }
  }

  const startLiveTracking = () => {
    if (!selectedSuspect) return

    updateInterval.current = setInterval(async () => {
      try {
        const locations = await apiService.getSuspectLocations(selectedSuspect.id)
        if (locations && locations.length > 0) {
          const suspect = locations[0]
          if (suspect.lastSeen) {
            // Update store
            updateSuspectLocation(selectedSuspect.id, suspect.lastSeen)

            // Update map center
            setMapCenter({
              lat: suspect.lastSeen.latitude,
              lon: suspect.lastSeen.longitude,
            })

            // Log audit trail
            if (auth.officer) {
              auditService.logAction(auth.officer, "TRACK_SUSPECT_LOCATION", {
                suspectId: selectedSuspect.id,
                lat: suspect.lastSeen.latitude,
                lon: suspect.lastSeen.longitude,
              })
            }

            setSelectedSuspect(suspect)
          }
        }
      } catch (error) {
        console.error("[v0] Live tracking error:", error)
      }
    }, 2000) // Update every 2 seconds
  }

  const toggleLiveTracking = () => {
    const newState = !liveTracking
    setLiveTracking(newState)

    if (!newState && updateInterval.current) {
      clearInterval(updateInterval.current)
    }

    // If enabling live tracking but nothing is selected, pick the first available suspect
    if (newState && !selectedSuspect) {
      const first = suspects.values().next()
      if (!first.done) {
        const s = first.value
        setSelectedSuspect(s)
        setActiveSuspect(s)
      }
    }
  }

  const handleSuspectSelection = (suspect: Suspect) => {
    setSelectedSuspect(suspect)
    setActiveSuspect(suspect)
  }

  const calculateMapPosition = (lat: number, lon: number) => {
    // Calculate pixel position on map based on lat/lon
    const latRange = 0.05 * (20 / zoom)
    const lonRange = 0.05 * (20 / zoom)

    const relLat = (lat - mapCenter.lat) / latRange
    const relLon = (lon - mapCenter.lon) / lonRange

    return {
      top: (relLat + 1) * 50 + "%",
      left: (relLon + 1) * 50 + "%",
    }
  }

  const renderMapVisualization = () => {
    // Prefer 3D map on web (GL-based), fallback to Mapbox/MapLibre
    if (Platform.OS === "web") {
      return (
        <View style={styles.mapContainer}>
          <Map3D suspects={suspects} selectedSuspect={selectedSuspect} alerts={[]} trackingMode={liveTracking} />
        </View>
      )
    }

    // If provider is mapbox, show the Mapbox/MapLibre map component (native)
    if (APP_CONFIG.map.provider === "mapbox") {
      return (
        <View style={styles.mapContainer}>
          <MapboxMap centerLat={mapCenter.lat} centerLon={mapCenter.lon} zoom={zoom} onSuspectSelect={(id) => console.log("suspect selected", id)} />
        </View>
      )
    }

    return (
      <View style={styles.mapContainer}>
        <View style={styles.mapBackground}>
          {/* Coordinates display */}
          <View style={styles.coordsDisplay}>
            <Text style={styles.coordText}>
              {mapCenter.lat.toFixed(4)}° N, {mapCenter.lon.toFixed(4)}° W
            </Text>
            <Text style={styles.zoomText}>Z: {zoom}</Text>
          </View>

          {/* Grid overlay */}
          <View style={styles.gridLines}>
            {Array.from({ length: 5 }).map((_, i) => (
              <View key={`h-${i}`} style={[styles.gridLine, { top: `${i * 25}%` }]} />
            ))}
            {Array.from({ length: 5 }).map((_, i) => (
              <View key={`v-${i}`} style={[styles.gridLine, styles.verticalLine, { left: `${i * 25}%` }]} />
            ))}
          </View>

          {/* Center crosshair */}
          <View style={styles.centerCrosshair}>
            <View style={styles.crosshairH} />
            <View style={styles.crosshairV} />
          </View>

          {/* Selected suspect marker */}
          {selectedSuspect && selectedSuspect.lastSeen && (
            <View
              style={[
                styles.suspectMarkerContainer,
                calculateMapPosition(selectedSuspect.lastSeen.latitude, selectedSuspect.lastSeen.longitude),
              ]}
            >
              <View
                style={[
                  styles.suspectMarker,
                  selectedSuspect.threatLevel === "critical" && styles.markerCritical,
                  selectedSuspect.threatLevel === "high" && styles.markerHigh,
                  selectedSuspect.threatLevel === "medium" && styles.markerMedium,
                ]}
              >
                <Text style={styles.markerIcon}>●</Text>
              </View>
              <Text style={styles.markerLabel}>{selectedSuspect.name}</Text>
            </View>
          )}

          {/* Predicted route visualization */}
          {predictedRoute.length > 0 && (
            <View style={styles.routeOverlay}>
              {predictedRoute.slice(0, 5).map((point, idx) => (
                <View
                  key={idx}
                  style={[styles.routeMarkerContainer, calculateMapPosition(point.latitude, point.longitude)]}
                >
                  <View
                    style={[
                      styles.routeMarker,
                      idx === 0 && styles.routeMarkerFirst,
                      idx === predictedRoute.length - 1 && styles.routeMarkerLast,
                    ]}
                  >
                    <Text style={styles.routeMarkerIcon}>◆</Text>
                  </View>
                  <Text style={styles.routeTimeEstimate}>T+{(idx + 1) * 1}m</Text>
                </View>
              ))}
            </View>
          )}

          {/* Other suspects on map */}
          {Array.from(suspects.values())
            .filter((s) => s.id !== selectedSuspect?.id && s.lastSeen)
            .slice(0, 5)
            .map((suspect) => (
              <View
                key={suspect.id}
                style={[
                  styles.otherMarkerContainer,
                  calculateMapPosition(suspect.lastSeen!.latitude, suspect.lastSeen!.longitude),
                ]}
              >
                <View style={[styles.otherMarker, { opacity: 0.6 }]}>
                  <Text style={styles.markerIcon}>○</Text>
                </View>
              </View>
            ))}

          {/* Zoom and controls */}
          <View style={styles.controlsPanel}>
            <TouchableOpacity style={styles.zoomButton} onPress={() => setZoom(Math.min(zoom + 1, 20))}>
              <Text style={styles.zoomButtonText}>+</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.zoomButton} onPress={() => setZoom(Math.max(zoom - 1, 5))}>
              <Text style={styles.zoomButtonText}>−</Text>
            </TouchableOpacity>
          </View>

          {/* Live tracking indicator */}
          {liveTracking && (
            <View style={styles.liveIndicator}>
              <View style={styles.liveLight} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          )}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, styles.markerCritical]} />
            <Text style={styles.legendLabel}>Critical</Text>
            <View style={[styles.legendDot, styles.markerHigh]} />
            <Text style={styles.legendLabel}>High</Text>
            <View style={[styles.legendDot, styles.routeMarker]} />
            <Text style={styles.legendLabel}>Route</Text>
          </View>
        </View>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>TACTICAL TRACKING</Text>
        <Text style={styles.subtitle}>Real-time Suspect Localization & Route Prediction</Text>
      </View>

      {renderMapVisualization()}

      <ScrollView style={styles.contentPanel} showsVerticalScrollIndicator={false}>
        {/* Live Tracking Control */}
        <View style={styles.controlSection}>
          <TouchableOpacity
            style={[styles.trackingButton, liveTracking && styles.trackingButtonActive]}
            onPress={toggleLiveTracking}
          >
            <Text style={styles.trackingButtonText}>
              {liveTracking ? "● LIVE TRACKING ACTIVE" : "○ START LIVE TRACKING"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Selected Suspect Info */}
        {selectedSuspect && (
          <View style={styles.suspectInfoPanel}>
            <Text style={styles.panelTitle}>TARGET INFORMATION</Text>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>NAME</Text>
              <Text style={styles.infoValue}>{selectedSuspect.name}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>THREAT LEVEL</Text>
              <Text
                style={[
                  styles.infoValue,
                  selectedSuspect.threatLevel === "critical" && styles.valueCritical,
                  selectedSuspect.threatLevel === "high" && styles.valueHigh,
                ]}
              >
                {selectedSuspect.threatLevel.toUpperCase()}
              </Text>
            </View>

            {selectedSuspect.lastSeen && (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>LAST SEEN</Text>
                  <Text style={styles.infoValue}>
                    {selectedSuspect.lastSeen.latitude.toFixed(4)}, {selectedSuspect.lastSeen.longitude.toFixed(4)}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>DISTANCE FROM CENTER</Text>
                  <Text style={styles.infoValue}>
                    {calculateDistance(mapCenter as any, selectedSuspect.lastSeen).toFixed(2)} km
                  </Text>
                </View>
              </>
            )}
          </View>
        )}

        {/* Route Options */}
        {routeOptions.length > 0 && (
          <View style={styles.routesPanel}>
            <Text style={styles.panelTitle}>ROUTE OPTIONS</Text>

            {routeOptions.map((route) => (
              <TouchableOpacity key={route.id} style={styles.routeCard}>
                <View style={styles.routeHeader}>
                  <Text style={styles.routeName}>{route.name}</Text>
                  <View
                    style={[
                      styles.routeRiskBadge,
                      route.riskLevel === "high" && styles.riskHigh,
                      route.riskLevel === "medium" && styles.riskMedium,
                      route.riskLevel === "low" && styles.riskLow,
                    ]}
                  >
                    <Text style={styles.riskText}>{route.riskLevel.toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.routeMetrics}>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>DURATION</Text>
                    <Text style={styles.metricValue}>{Math.round(route.duration / 60)} min</Text>
                  </View>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>DISTANCE</Text>
                    <Text style={styles.metricValue}>{route.distance.toFixed(1)} km</Text>
                  </View>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>SPEED</Text>
                    <Text style={styles.metricValue}>{(route.distance / (route.duration / 3600)).toFixed(0)} km/h</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Suspect List */}
        <View style={styles.suspectsPanel}>
          <Text style={styles.panelTitle}>ACTIVE TARGETS ({suspects.size})</Text>

          {Array.from(suspects.values()).map((suspect) => (
            <TouchableOpacity
              key={suspect.id}
              style={[styles.suspectListCard, selectedSuspect?.id === suspect.id && styles.selectedCard]}
              onPress={() => handleSuspectSelection(suspect)}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardName}>{suspect.name}</Text>
                <View
                  style={[
                    styles.threatIndicator,
                    suspect.threatLevel === "critical" && styles.threatIndicatorCritical,
                    suspect.threatLevel === "high" && styles.threatIndicatorHigh,
                  ]}
                >
                  <Text style={styles.threatDot}>●</Text>
                </View>
              </View>

              <Text style={styles.cardId}>{suspect.id}</Text>

              {suspect.lastSeen && (
                <Text style={styles.cardLocation}>
                  {suspect.lastSeen.latitude.toFixed(4)}° / {suspect.lastSeen.longitude.toFixed(4)}°
                </Text>
              )}

              <View style={styles.cardWantedStatus}>
                {suspect.isWanted && <Text style={styles.wantedBadge}>WANTED</Text>}
              </View>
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
  mapContainer: {
    height: screenHeight * 0.4,
    marginHorizontal: 12,
    marginVertical: 12,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#00ff88",
  },
  mapBackground: {
    flex: 1,
    backgroundColor: "#0f1427",
    position: "relative",
  },
  coordsDisplay: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#0a0e27",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#00ff88",
    zIndex: 10,
  },
  coordText: {
    fontSize: 9,
    color: "#00ff88",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  zoomText: {
    fontSize: 8,
    color: "#4a5568",
    marginTop: 2,
  },
  gridLines: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  gridLine: {
    position: "absolute",
    backgroundColor: "#1a1f3a",
    opacity: 0.2,
  },
  verticalLine: {
    width: 1,
    height: "100%",
  },
  centerCrosshair: {
    position: "absolute",
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
  crosshairH: {
    position: "absolute",
    width: 40,
    height: 1,
    backgroundColor: "#00ff88",
    opacity: 0.3,
  },
  crosshairV: {
    position: "absolute",
    width: 1,
    height: 40,
    backgroundColor: "#00ff88",
    opacity: 0.3,
  },
  suspectMarkerContainer: {
    position: "absolute",
    alignItems: "center",
    transform: [{ translateX: -20 }, { translateY: -40 }],
  },
  suspectMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#00ff88",
    borderWidth: 2,
    borderColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
  },
  markerCritical: {
    backgroundColor: "#ff0055",
    borderColor: "#ff0055",
  },
  markerHigh: {
    backgroundColor: "#ff8800",
    borderColor: "#ff8800",
  },
  markerMedium: {
    backgroundColor: "#00ff88",
    borderColor: "#00ff88",
  },
  markerIcon: {
    fontSize: 12,
    color: "#0a0e27",
    fontWeight: "bold",
  },
  markerLabel: {
    fontSize: 8,
    color: "#00ff88",
    marginTop: 4,
    backgroundColor: "#0a0e27",
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
    fontWeight: "bold",
  },
  routeOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  routeMarkerContainer: {
    position: "absolute",
    alignItems: "center",
    transform: [{ translateX: -15 }, { translateY: -30 }],
  },
  routeMarker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#00ff88",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#0a0e27",
  },
  routeMarkerFirst: {
    backgroundColor: "#ffaa00",
    borderColor: "#ffaa00",
  },
  routeMarkerLast: {
    backgroundColor: "#ff0055",
    borderColor: "#ff0055",
  },
  routeMarkerIcon: {
    fontSize: 8,
    color: "#0a0e27",
    fontWeight: "bold",
  },
  routeTimeEstimate: {
    fontSize: 7,
    color: "#00ff88",
    marginTop: 2,
  },
  otherMarkerContainer: {
    position: "absolute",
    transform: [{ translateX: -8 }, { translateY: -8 }],
  },
  otherMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#4a5568",
  },
  controlsPanel: {
    position: "absolute",
    right: 8,
    top: 8,
    gap: 8,
  },
  zoomButton: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: "#00ff88",
    justifyContent: "center",
    alignItems: "center",
  },
  zoomButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0a0e27",
  },
  liveIndicator: {
    position: "absolute",
    bottom: 8,
    left: 8,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ff0055",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
    gap: 6,
  },
  liveLight: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ffffff",
  },
  liveText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#ffffff",
  },
  legend: {
    backgroundColor: "#0f1427",
    borderTopWidth: 1,
    borderTopColor: "#1a1f3a",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendLabel: {
    fontSize: 8,
    color: "#4a5568",
  },
  contentPanel: {
    flex: 1,
    paddingHorizontal: 12,
  },
  controlSection: {
    marginVertical: 12,
    gap: 8,
  },
  trackingButton: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  trackingButtonActive: {
    borderColor: "#ff0055",
    backgroundColor: "#1a0010",
  },
  trackingButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#00ff88",
  },
  suspectInfoPanel: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  panelTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#00ff88",
    letterSpacing: 1,
    marginBottom: 12,
    textTransform: "uppercase",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1f3a",
  },
  infoLabel: {
    fontSize: 10,
    color: "#4a5568",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 10,
    color: "#00ff88",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "bold",
  },
  valueCritical: {
    color: "#ff0055",
  },
  valueHigh: {
    color: "#ff8800",
  },
  routesPanel: {
    marginBottom: 12,
  },
  routeCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  routeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  routeName: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#ffffff",
  },
  routeRiskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#1a1f3a",
  },
  riskHigh: {
    backgroundColor: "#ff0055",
  },
  riskMedium: {
    backgroundColor: "#ff8800",
  },
  riskLow: {
    backgroundColor: "#00ff88",
  },
  riskText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#0a0e27",
  },
  routeMetrics: {
    flexDirection: "row",
    gap: 8,
  },
  metricBox: {
    flex: 1,
    backgroundColor: "#0a0e27",
    borderRadius: 4,
    padding: 8,
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 8,
    color: "#4a5568",
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#00ff88",
  },
  suspectsPanel: {
    marginBottom: 20,
  },
  suspectListCard: {
    backgroundColor: "#0f1427",
    borderWidth: 1,
    borderColor: "#1a1f3a",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  selectedCard: {
    borderColor: "#00ff88",
    backgroundColor: "#1a1f3a",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  cardName: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#ffffff",
  },
  threatIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4a5568",
  },
  threatIndicatorCritical: {
    backgroundColor: "#ff0055",
  },
  threatIndicatorHigh: {
    backgroundColor: "#ff8800",
  },
  cardId: {
    fontSize: 9,
    color: "#4a5568",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    marginBottom: 4,
  },
  cardLocation: {
    fontSize: 9,
    color: "#00ff88",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    marginBottom: 6,
  },
  cardWantedStatus: {
    flexDirection: "row",
  },
  wantedBadge: {
    backgroundColor: "#ff0055",
    color: "#ffffff",
    fontSize: 8,
    fontWeight: "bold",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
})
