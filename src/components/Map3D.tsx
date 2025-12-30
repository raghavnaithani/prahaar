/**
 * MAP 3D COMPONENT FOR REACT NATIVE (WEB COMPATIBLE)
 * Renders a 3D city map with animated tracking markers using three.js
 * On web: Uses direct WebGL canvas. On native: Fallback.
 */

import React, { useEffect, useRef, useState } from "react"
import { View, Text, Platform } from "react-native"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import type { Suspect, Alert } from "@/src/types/index"

interface Map3DProps {
  suspects: Map<string, Suspect>
  selectedSuspect: Suspect | null
  alerts: Alert[]
  onSuspectSelect?: (suspectId: string) => void
  trackingMode?: boolean
}

export default function Map3D({ suspects, selectedSuspect, alerts, onSuspectSelect, trackingMode = false }: Map3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<View | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const markersRef = useRef<Map<string, THREE.Group>>(new Map())
  const animationFrameRef = useRef<number | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const userInteractingRef = useRef<boolean>(false)
  const selectedSuspectRef = useRef<Suspect | null>(null)
  const [status, setStatus] = useState("init")

  const createScene = () => {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0a0e27)
    scene.fog = new THREE.Fog(0x0a0e27, 50, 300)

    const ambientLight = new THREE.AmbientLight(0x6699dd, 0.8)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.6)
    directionalLight.position.set(150, 180, 100)
    directionalLight.castShadow = true
    scene.add(directionalLight)

    const pointLight1 = new THREE.PointLight(0x0099ff, 0.7, 200)
    pointLight1.position.set(0, 40, 0)
    scene.add(pointLight1)

    const pointLight2 = new THREE.PointLight(0xff8844, 0.5, 200)
    pointLight2.position.set(-80, 30, -80)
    scene.add(pointLight2)

    createSatelliteGround(scene)
    scene.add(createCityBuildings())

    return scene
  }

  useEffect(() => {
    if (Platform.OS !== "web" || !canvasRef.current) return

    try {
      console.log("[Map3D] Initializing WebGL renderer on web")

      const canvas = canvasRef.current
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
      // Clamp pixel ratio for performance on high-DPI screens
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
      renderer.setClearColor(0x0a0e27)
      // Subtle realism tweaks
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      rendererRef.current = renderer

      const scene = createScene()
      sceneRef.current = scene
      console.log("[Map3D] Scene created")

      const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 500)
      camera.position.set(70, 85, 70)
      camera.lookAt(0, 15, 0)
      cameraRef.current = camera

      // Interactive orbit + zoom + pan
      const controls = new OrbitControls(camera, canvas)
      controls.enableDamping = true
      controls.dampingFactor = 0.08
      controls.enablePan = true
      controls.screenSpacePanning = true
      controls.minDistance = 15
      controls.maxDistance = 220
      controls.maxPolarAngle = Math.PI / 2.05
      controls.target.set(0, 15, 0)
      controls.update()
      controls.addEventListener("start", () => { userInteractingRef.current = true })
      controls.addEventListener("end", () => { userInteractingRef.current = false })
      controlsRef.current = controls

      const handleResize = () => {
        const w = canvas.clientWidth
        const h = canvas.clientHeight
        if (w > 0 && h > 0) {
          renderer.setSize(w, h, false)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          controlsRef.current?.update()
        }
      }

      handleResize()
      window.addEventListener("resize", handleResize)

      let frameCount = 0
      const animate = () => {
        frameCount++
        animationFrameRef.current = requestAnimationFrame(animate)

        // Auto-follow with tracking mode (bird's eye) or normal view
        const curSelected = selectedSuspectRef.current
        if (!userInteractingRef.current && cameraRef.current && curSelected?.lastSeen) {
          let baseLat = 34.0522, baseLon = -118.2437
          for (const s of suspects.values()) {
            if (s.lastSeen) { baseLat = s.lastSeen.latitude; baseLon = s.lastSeen.longitude; break }
          }
          const scale = 1000
          const worldX = (curSelected.lastSeen.longitude - baseLon) * scale
          const worldZ = (curSelected.lastSeen.latitude - baseLat) * scale
          
          if (trackingMode) {
            // Bird's eye view: high above target, looking straight down
            const targetPos = new THREE.Vector3(worldX, 140, worldZ)
            cameraRef.current.position.lerp(targetPos, 0.08)
            cameraRef.current.lookAt(worldX, 0, worldZ)
          } else {
            // Normal isometric view
            const targetPos = new THREE.Vector3(worldX + 70, 85, worldZ + 70)
            cameraRef.current.position.lerp(targetPos, 0.08)
            cameraRef.current.lookAt(worldX, 15, worldZ)
          }
        }

        // Smooth out camera via OrbitControls damping
        controlsRef.current?.update()

        markersRef.current.forEach((marker) => {
          const children = marker.children
          if (children.length >= 3) {
            const isSelected = selectedSuspectRef.current?.id === marker.userData.suspectId
            const pulse = children[0] as THREE.Mesh
            const t = Date.now() * (isSelected ? 0.008 : 0.003)
            const pulseAmount = isSelected ? 0.6 : 0.4
            pulse.scale.setScalar(1 + Math.sin(t) * pulseAmount)
            const m = pulse.material as THREE.MeshStandardMaterial
            m.opacity = isSelected ? 0.7 + Math.cos(t) * 0.3 : 0.5 + Math.cos(t) * 0.25
            m.emissiveIntensity = isSelected ? 1.6 : 0.7

            const cone = children[1] as THREE.Mesh
            cone.position.y = 1.2 + Math.sin(t * 2) * 0.4

            const core = children[2] as THREE.Mesh
            core.rotation.z += 0.04
            const sprite = children[3] as THREE.Sprite
            if (sprite && sprite.material) {
              const sm = sprite.material as THREE.SpriteMaterial
              sm.opacity = isSelected ? 0.9 + Math.abs(Math.sin(t) * 0.1) : 0.85 + Math.abs(Math.sin(t) * 0.05)
            }
          }

          const isSelected = selectedSuspect?.id === marker.userData.suspectId
          marker.scale.lerp(new THREE.Vector3(isSelected ? 2.2 : 1, isSelected ? 2.2 : 1, isSelected ? 2.2 : 1), 0.1)
        })

        renderer.render(scene, camera)

        if (frameCount === 1) {
          console.log("[Map3D] Render loop started successfully")
          setStatus("running")
        }
      }

      animate()
      console.log("[Map3D] Animation started")

      return () => {
        window.removeEventListener("resize", handleResize)
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
        controlsRef.current?.dispose()
        rendererRef.current?.dispose()
        controlsRef.current = null
        rendererRef.current = null
      }
    } catch (e) {
      console.error("[Map3D] WebGL init failed", e)
      setStatus("error")
    }
  }, [])

  // keep a ref of selectedSuspect so the animation loop (which is created once) can access latest
  useEffect(() => {
    selectedSuspectRef.current = selectedSuspect
  }, [selectedSuspect])

  const createSatelliteGround = (scene: THREE.Scene) => {
    const size = 512
    const data = new Uint8Array(size * size * 4)

    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const idx = (i * size + j) * 4
        const noise = Math.random()

        let r = 74, g = 92, b = 107
        if (noise < 0.3) { r = 90; g = 109; b = 125 }
        else if (noise < 0.5) { r = 45; g = 90; b = 60 }
        else if (noise < 0.6) { r = 26; g = 61; b = 77 }
        else { r = 107; g = 126; b = 143 }

        if (i % 64 < 2 || j % 64 < 2) { r = Math.min(r + 20, 255); g = Math.min(g + 20, 255); b = Math.min(b + 20, 255) }

        data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 255
      }
    }

    const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
    texture.needsUpdate = true
    texture.magFilter = THREE.LinearFilter
    texture.minFilter = THREE.LinearMipmapLinearFilter

    const geometry = new THREE.PlaneGeometry(240, 240, 64, 64)
    const positions = geometry.attributes.position.array as Float32Array
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i], z = positions[i + 1]
      positions[i + 2] = Math.sin(x * 0.01) * Math.cos(z * 0.01) * 0.5
    }
    geometry.attributes.position.needsUpdate = true
    geometry.computeVertexNormals()

    const material = new THREE.MeshStandardMaterial({ map: texture, metalness: 0.0, roughness: 0.95 })
    const ground = new THREE.Mesh(geometry, material)
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)
  }

  const createCityBuildings = (): THREE.Group => {
    const group = new THREE.Group()
    const citySize = 220
    const count = 85
    const colors = [0x5a6d7d, 0x4a5c6b, 0x6b7e8f, 0x4d6b7d, 0x6a7d8f]

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * citySize
      const z = (Math.random() - 0.5) * citySize
      const h = Math.random() * 35 + 8
      const w = Math.random() * 12 + 4
      const d = Math.random() * 12 + 4

      const geom = new THREE.BoxGeometry(w, h, d, 4, 8, 4)
      const mat = new THREE.MeshStandardMaterial({ color: colors[Math.floor(Math.random() * colors.length)], metalness: 0.3, roughness: 0.7 })
      const mesh = new THREE.Mesh(geom, mat)
      mesh.position.set(x, h / 2, z)
      mesh.castShadow = true
      mesh.receiveShadow = true
      group.add(mesh)

      const windowsPerSide = Math.floor(w / 0.8)
      const windowsPerHeight = Math.floor(h / 0.8)
      for (let a = 0; a < windowsPerSide; a++) {
        for (let b = 1; b < windowsPerHeight; b++) {
          if (Math.random() > 0.3) {
            const wg = new THREE.PlaneGeometry(0.6, 0.6)
            const wm = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, emissive: 0xffff88, emissiveIntensity: Math.random() * 0.6 + 0.3 })
            const wmesh = new THREE.Mesh(wg, wm)
            wmesh.position.set(x - w / 2 + a * 0.8 + 0.4, b * 0.8 + 1, z + d / 2 + 0.1)
            group.add(wmesh)
          }
        }
      }
    }

    return group
  }

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    markersRef.current.forEach((m) => scene.remove(m))
    markersRef.current.clear()

    suspects.forEach((sus) => {
      if (!sus.lastSeen) return
      const g = new THREE.Group()
      // Convert lat/lon to local world coords around the data cluster
      let baseLat = 34.0522
      let baseLon = -118.2437
      for (const s of suspects.values()) {
        if (s.lastSeen) { baseLat = s.lastSeen.latitude; baseLon = s.lastSeen.longitude; break }
      }
      const scale = 1000
      const worldX = (sus.lastSeen.longitude - baseLon) * scale
      const worldZ = (sus.lastSeen.latitude - baseLat) * scale
      g.position.set(worldX, 1, worldZ)

      const isActive = !sus.isWanted
      const markerColor = isActive ? 0xff3333 : 0x00ff88
      const glowColor = isActive ? 0xff6666 : 0x00ffbb
      const isSelected = selectedSuspect?.id === sus.id

      const pulseMat = new THREE.MeshStandardMaterial({ color: glowColor, emissive: glowColor, emissiveIntensity: isSelected ? 1.4 : 0.7, transparent: true, wireframe: true, opacity: isSelected ? 0.8 : 0.6 })
      const pulse = new THREE.Mesh(new THREE.SphereGeometry(2, 20, 20), pulseMat)
      g.add(pulse)

      const cone = new THREE.Mesh(new THREE.ConeGeometry(1, 2, 20), new THREE.MeshStandardMaterial({ color: markerColor, emissive: markerColor, emissiveIntensity: 1.4, metalness: 0.95, roughness: 0.05 }))
      cone.position.y = 1.2
      g.add(cone)

      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5), new THREE.MeshStandardMaterial({ color: markerColor, emissive: markerColor, emissiveIntensity: 1.6, metalness: 1, roughness: 0 }))
      g.add(core)

      // Add a top-down sprite so the target is always visible in bird's-eye
      const spriteMat = new THREE.SpriteMaterial({ color: markerColor, opacity: isSelected ? 1 : 0.9, transparent: true, depthTest: false })
      const sprite = new THREE.Sprite(spriteMat)
      sprite.scale.set(12, 12, 1)
      sprite.position.set(0, 45, 0)
      g.add(sprite)

      // Tag for easy lookup during render
      g.userData = { suspectId: sus.id }

      scene.add(g)
      markersRef.current.set(sus.id, g)
    })
  }, [suspects])

  useEffect(() => {
    return () => { if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current) }
  }, [])

  if (Platform.OS !== "web") {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0a0e27" }}>
        <Text style={{ color: "#fff", fontSize: 18 }}>3D map not available on this platform</Text>
      </View>
    )
  }

  if (Platform.OS !== "web") {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0a0e27" }}>
        <Text style={{ color: "#fff", fontSize: 18 }}>3D map not available on this platform</Text>
      </View>
    )
  }

  return (
    <View
      ref={containerRef}
      style={{
        flex: 1,
        position: "relative",
        backgroundColor: "#0a0e27",
        overflow: "hidden",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />
      {status !== "running" && (
        <View style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(10, 14, 39, 0.9)",
        }}>
          <Text style={{ color: "#0ff", fontSize: 16, fontWeight: "600" }}>
            {status === "loading" ? "Loading 3D map..." : status === "error" ? "Failed to load 3D" : "Initializing 3D..."}
          </Text>
        </View>
      )}
    </View>
  )
}
