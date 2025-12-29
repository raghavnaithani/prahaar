"use client"

import React, { useEffect, useRef } from "react"
import maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { MapboxService } from "@/src/services/mapboxService"
import { useTrackingStore } from "@/src/store/trackingStore"
import * as THREE from "three"

interface MapboxMapWebProps {
  centerLat: number
  centerLon: number
  zoom: number
  selectedSuspectId?: string
  onSuspectSelect?: (suspectId: string) => void
}

export const MapboxMap: React.FC<MapboxMapWebProps> = ({ centerLat, centerLon, zoom, onSuspectSelect }) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<any>(null)
  const markersRef = useRef<Record<string, HTMLDivElement>>({})
  const markerContainerRef = useRef<HTMLDivElement | null>(null)
  const suspects = useTrackingStore((s) => Array.from(s.suspects.values()))
  const addSuspect = useTrackingStore((s) => s.addSuspect)

  useEffect(() => {
    if (!containerRef.current) return

    // Use a public MapLibre demo style so we don't require a Mapbox token for the demo
    mapRef.current = new maplibregl.Map({
      container: containerRef.current,
      style: "https://demotiles.maplibre.org/style.json",
      center: [centerLon, centerLat],
      zoom: zoom,
      pitch: 45,
      bearing: 0,
    })

    // Add controls
    mapRef.current.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right")

    // Example empty source for suspects (will set data dynamically if needed)
    mapRef.current.on("load", () => {
      mapRef.current.addSource("suspects", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [],
        },
      })

      // If there are no suspects yet, add a demo suspect so the overlay is visible
      if (suspects.length === 0) {
        addSuspect({
          id: 'demo-suspect',
          name: 'Demo Suspect',
          threatLevel: 'medium',
          lastSeen: { latitude: centerLat, longitude: centerLon },
          knownLocations: [],
          predictedRoute: [],
        } as any)
      }

      // Add a DOM container for custom markers (fast, simple, robust)
      markerContainerRef.current = document.createElement("div")
      markerContainerRef.current.style.position = "absolute"
      markerContainerRef.current.style.top = "0"
      markerContainerRef.current.style.left = "0"
      markerContainerRef.current.style.width = "100%"
      markerContainerRef.current.style.height = "100%"
      markerContainerRef.current.style.pointerEvents = "auto"
      markerContainerRef.current.style.zIndex = '2'
      containerRef.current!.appendChild(markerContainerRef.current)

      const updateMarkers = () => {
        if (!mapRef.current || !markerContainerRef.current) return

        suspects.forEach((suspect: any) => {
          const id = suspect.id
          let markerEl = markersRef.current[id]
          if (!markerEl) {
            markerEl = document.createElement("div")
            markerEl.className = "suspect-marker"
            markerEl.style.position = "absolute"
            markerEl.style.pointerEvents = "auto"
            markerEl.style.transform = "translate(-50%, -50%)"
            markerEl.style.display = "flex"
            markerEl.style.flexDirection = "column"
            markerEl.style.alignItems = "center"

            const dot = document.createElement("div")
            dot.style.width = "18px"
            dot.style.height = "18px"
            dot.style.borderRadius = "9px"
            dot.style.background = suspect.threatLevel === "critical" ? "#e11d48" : suspect.threatLevel === "high" ? "#fb923c" : "#60a5fa"
            dot.style.boxShadow = "0 6px 18px rgba(0,0,0,0.35)"
            dot.style.border = "2px solid #000"
            markerEl.appendChild(dot)

            const label = document.createElement("div")
            label.textContent = suspect.name
            label.style.marginTop = "4px"
            label.style.padding = "2px 6px"
            label.style.background = "rgba(0,0,0,0.6)"
            label.style.color = "#fff"
            label.style.fontSize = "11px"
            label.style.borderRadius = "4px"
            markerEl.appendChild(label)

            markerEl.onclick = () => onSuspectSelect && onSuspectSelect(id)

            markerContainerRef.current!.appendChild(markerEl)
            markersRef.current[id] = markerEl
          }

          if (suspect.lastSeen) {
            const p = mapRef.current.project([suspect.lastSeen.longitude, suspect.lastSeen.latitude])
            markerEl.style.left = `${p.x}px`
            markerEl.style.top = `${p.y}px`
            markerEl.style.display = "flex"
          } else {
            markerEl.style.display = "none"
          }
        })

        // Remove markers that no longer exist
        Object.keys(markersRef.current).forEach((id) => {
          if (!suspects.find((s: any) => s.id === id)) {
            const el = markersRef.current[id]
            el && el.remove()
            delete markersRef.current[id]
          }
        })
      }

      // Update positions on map movements
      mapRef.current.on('move', updateMarkers)
      mapRef.current.on('zoom', updateMarkers)

      // --- Simple Three.js overlay for basic 3D marker rendering ---
      // Create a canvas overlay and a minimal three scene that will place a small box at suspect positions
      const canvas = document.createElement('canvas')
      canvas.style.position = 'absolute'
      canvas.style.top = '0'
      canvas.style.left = '0'
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      canvas.style.pointerEvents = 'none'
      canvas.style.zIndex = '1'
      containerRef.current!.appendChild(canvas)

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
      renderer.setSize(containerRef.current!.clientWidth, containerRef.current!.clientHeight)
      renderer.setClearColor(0x000000, 0)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(45, containerRef.current!.clientWidth / containerRef.current!.clientHeight, 0.1, 1000)
      camera.position.set(0, 0, 100)

      const light = new THREE.DirectionalLight(0xffffff, 0.8)
      light.position.set(0, 50, 50)
      scene.add(light)
      scene.add(new THREE.AmbientLight(0xffffff, 0.4))

      // Map suspect id -> mesh
      const meshMap: Record<string, THREE.Mesh> = {}

      function ensureMeshForSuspect(suspect: any) {
        if (meshMap[suspect.id]) return meshMap[suspect.id]
        const geom = new THREE.BoxGeometry(6, 6, 6)
        const mat = new THREE.MeshStandardMaterial({ color: suspect.threatLevel === 'critical' ? 0xe11d48 : suspect.threatLevel === 'high' ? 0xfb923c : 0x60a5fa })
        const mesh = new THREE.Mesh(geom, mat)
        scene.add(mesh)
        meshMap[suspect.id] = mesh
        return mesh
      }

      function updateThreeOverlay() {
        if (!mapRef.current) return
        const w = containerRef.current!.clientWidth
        const h = containerRef.current!.clientHeight
        renderer.setSize(w, h)
        camera.aspect = w / h
        camera.updateProjectionMatrix()

        suspects.forEach((suspect: any) => {
          if (!suspect.lastSeen) return
          const p = mapRef.current.project([suspect.lastSeen.longitude, suspect.lastSeen.latitude])
          // convert screen coordinates to NDC
          const nx = (p.x / w) * 2 - 1
          const ny = -(p.y / h) * 2 + 1
          // place object in front of camera using unproject
          const vec = new THREE.Vector3(nx, ny, 0.5).unproject(camera)
          const mesh = ensureMeshForSuspect(suspect)
          mesh.position.copy(vec)
          const scale = Math.max(0.6, Math.min(2.2, 1.0 + (mapRef.current.getZoom() - 12) * 0.08))
          mesh.scale.setScalar(scale)
        })

        // hide meshes for removed suspects
        Object.keys(meshMap).forEach((id) => {
          if (!suspects.find((s: any) => s.id === id)) {
            const m = meshMap[id]
            scene.remove(m)
            delete meshMap[id]
          }
        })

        renderer.render(scene, camera)
      }

      mapRef.current.on('move', updateThreeOverlay)
      mapRef.current.on('zoom', updateThreeOverlay)
      // also animate to keep Three.js rendering stable
      let raf = 0
      function animate() {
        updateThreeOverlay()
        raf = requestAnimationFrame(animate)
      }
      animate()

      // cleanup on unmount
      mapRef.current.on('remove', () => {
        cancelAnimationFrame(raf)
        renderer.dispose()
        canvas.remove()
      })

      // Initial render
      updateMarkers()

      mapRef.current.addLayer({
        id: "suspect-circles",
        type: "circle",
        source: "suspects",
        paint: {
          "circle-radius": 8,
          "circle-color": ["get", "color"],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#000",
        },
      })

      mapRef.current.addLayer({
        id: "suspect-labels",
        type: "symbol",
        source: "suspects",
        layout: {
          "text-field": ["get", "name"],
          "text-offset": [0, 1.2],
          "text-size": 12,
        },
        paint: {
          "text-color": "#fff",
        },
      })

      // click handler to find features and bubble up
      mapRef.current.on("click", (e: any) => {
        const features = mapRef.current.queryRenderedFeatures(e.point, { layers: ["suspect-circles"] })
        if (features && features.length > 0) {
          const id = features[0].properties?.id
          if (id && onSuspectSelect) onSuspectSelect(id)
        }
      })
    })

    return () => {
      mapRef.current && mapRef.current.remove()
      mapRef.current = null
    }
  }, [])

  // When suspects change, update markers positions / add new markers
  useEffect(() => {
    if (!mapRef.current || !markerContainerRef.current) return

    suspects.forEach((suspect: any) => {
      const id = suspect.id
      let markerEl = markersRef.current[id]
      if (!markerEl) {
        markerEl = document.createElement("div")
        markerEl.className = "suspect-marker"
        markerEl.style.position = "absolute"
        markerEl.style.pointerEvents = "auto"
        markerEl.style.transform = "translate(-50%, -50%)"
        markerEl.style.display = "flex"
        markerEl.style.flexDirection = "column"
        markerEl.style.alignItems = "center"

        const dot = document.createElement("div")
        dot.style.width = "18px"
        dot.style.height = "18px"
        dot.style.borderRadius = "9px"
        dot.style.boxShadow = "0 6px 18px rgba(0,0,0,0.35)"
        dot.style.border = "2px solid #000"
        markerEl.appendChild(dot)

        const label = document.createElement("div")
        label.style.marginTop = "4px"
        label.style.padding = "2px 6px"
        label.style.background = "rgba(0,0,0,0.6)"
        label.style.color = "#fff"
        label.style.fontSize = "11px"
        label.style.borderRadius = "4px"
        markerEl.appendChild(label)

        markerEl.onclick = () => onSuspectSelect && onSuspectSelect(id)

        markerContainerRef.current!.appendChild(markerEl)
        markersRef.current[id] = markerEl
      }

      if (suspect.lastSeen) {
        const p = mapRef.current.project([suspect.lastSeen.longitude, suspect.lastSeen.latitude])
        markerEl.style.left = `${p.x}px`
        markerEl.style.top = `${p.y}px`
        markerEl.style.display = "flex"
      } else {
        markerEl.style.display = "none"
      }
    })

    // cleanup removed suspects
    Object.keys(markersRef.current).forEach((id) => {
      if (!suspects.find((s: any) => s.id === id)) {
        const el = markersRef.current[id]
        el && el.remove()
        delete markersRef.current[id]
      }
    })
  }, [suspects])

  // Keep simple for now: do not implement live updates here. The native component handles more advanced features.
  // We can wire suspects' geojson updates later by exposing an API or props.

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
}

export default MapboxMap
