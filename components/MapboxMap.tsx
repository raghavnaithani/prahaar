"use client"

/**
 * MAPBOX 3D MAP COMPONENT
 * Renders 3D city map with animated layers, suspects, incidents, and routes
 */

import React, { useEffect, useRef, useState } from "react"
import { View, StyleSheet, Animated } from "react-native"
import MapboxGL from "@rnmapbox/maps"
import { useTrackingStore } from "@/src/store/trackingStore"
import { useIncidentStore } from "@/src/store/incidentStore"
import { MapboxService } from "@/src/services/mapboxService"
import { theme } from "@/src/theme"

MapboxGL.setAccessToken(MapboxService.MAPBOX_TOKEN)

interface MapboxMapProps {
  centerLat: number
  centerLon: number
  zoom: number
  selectedSuspectId?: string
  onSuspectSelect?: (suspectId: string) => void
}

export const MapboxMap = React.forwardRef<any, MapboxMapProps>(
  ({ centerLat, centerLon, zoom, selectedSuspectId, onSuspectSelect }, ref) => {
    const mapRef = useRef<MapboxGL.MapView>(null)
    const suspects = useTrackingStore((state) => state.suspects)
    const incidents = useIncidentStore((state) => state.incidents)
    const [pulseAnimation] = useState(new Animated.Value(0))

    // Animate pulsing rings
    useEffect(() => {
      const pulseAnim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: false,
          }),
        ]),
      )
      pulseAnim.start()
      return () => pulseAnim.stop()
    }, [pulseAnimation])

    const suspectGeoJSON = MapboxService.generateSuspectGeoJSON(suspects)
    const incidentGeoJSON = MapboxService.generateIncidentGeoJSON(incidents)

    return (
      <View style={styles.container}>
        <MapboxGL.MapView
          ref={mapRef}
          style={styles.map}
          styleURL={MapboxGL.StyleURL.Dark}
          zoomLevel={zoom}
          centerCoordinate={[centerLon, centerLat]}
          pitch={45}
          bearing={0}
          onPress={(feature) => {
            if (feature.geometry.type === "Point") {
              const id = feature.properties?.id
              if (id && onSuspectSelect) {
                onSuspectSelect(id)
              }
            }
          }}
        >
          {/* 3D Buildings Layer */}
          <MapboxGL.FillLayer
            id="3d-buildings"
            style={{
              fillColor: "#1a1a2e",
              fillOpacity: 0.8,
            }}
          />

          {/* Suspect Locations with Pulsing Rings */}
          <MapboxGL.ShapeSource id="suspect-source" shape={suspectGeoJSON}>
            {/* Main suspect marker circles */}
            <MapboxGL.CircleLayer
              id="suspect-markers"
              style={{
                circleRadius: ["interpolate", ["linear"], ["zoom"], 10, 8, 16, 20, 18, 30],
                circleColor: [
                  "case",
                  ["boolean", ["feature-state", "selected"], false],
                  "#FFD700",
                  [
                    "match",
                    ["get", "threatLevel"],
                    "critical",
                    "#FF0000",
                    "high",
                    "#FF6600",
                    "medium",
                    "#FFFF00",
                    "#00FF00",
                  ],
                ],
                circleOpacity: 0.9,
                circlePitchAlignment: "map",
              }}
            />

            {/* Pulsing outer rings */}
            <MapboxGL.CircleLayer
              id="suspect-pulse"
              style={{
                circleRadius: ["interpolate", ["linear"], ["zoom"], 10, 15, 16, 35, 18, 50],
                circleColor: [
                  "match",
                  ["get", "threatLevel"],
                  "critical",
                  "#FF0000",
                  "high",
                  "#FF6600",
                  "medium",
                  "#FFFF00",
                  "#00FF00",
                ],
                circleOpacity: ["interpolate", ["linear"], ["feature-state", "pulse"], 0, 0.2, 1, 0.01],
                circlePitchAlignment: "map",
              }}
            />
          </MapboxGL.ShapeSource>

          {/* Incidents Layer */}
          <MapboxGL.ShapeSource id="incident-source" shape={incidentGeoJSON}>
            <MapboxGL.SymbolLayer
              id="incident-markers"
              style={{
                iconImage: "incident-icon",
                iconSize: 1.5,
                iconColor: "#FFA500",
                textField: ["get", "type"],
                textSize: 10,
                textColor: "#FFFFFF",
              }}
            />
          </MapboxGL.ShapeSource>

          {/* Center crosshair */}
          <View style={styles.centerCrosshair}>
            <View style={styles.crosshairH} />
            <View style={styles.crosshairV} />
          </View>
        </MapboxGL.MapView>
      </View>
    )
  },
)

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  map: {
    flex: 1,
  },
  centerCrosshair: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 40,
    height: 40,
    marginTop: -20,
    marginLeft: -20,
  },
  crosshairH: {
    position: "absolute",
    top: "50%",
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#00FF00",
    opacity: 0.6,
  },
  crosshairV: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: "50%",
    width: 2,
    backgroundColor: "#00FF00",
    opacity: 0.6,
    marginLeft: -1,
  },
})

export default MapboxMap
