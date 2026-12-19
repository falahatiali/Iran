import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { CameraPresetId, Monument, MonumentHotspot, TimeOfDay } from '../../../data/monuments'
import { fa } from '../../../lib/format'
import { getMonumentBuilder, type BuiltMonument } from './builders'
import { createEnvironment } from './environment'
import { MonumentSoundscape } from './soundscape'
import { ProceduralTextureBank } from './textures'

export interface MonumentViewportProps {
  monument: Monument
  /** 0 = Today (امروز), 1 = Reconstructed (بازسازی‌شده) */
  morph: number
  timeOfDay: TimeOfDay
  cameraPreset: CameraPresetId
  /** Incremented to re-trigger a camera preset animation */
  presetNonce: number
  walkMode: boolean
  tourActive: boolean
  soundEnabled: boolean
  activeHotspotId: string | null
  onSelectHotspot: (hotspot: MonumentHotspot | null) => void
  /** Compact mode for the /monuments landing hero */
  compact?: boolean
  showMiniMap?: boolean
}

interface ProjectedPin {
  hotspot: MonumentHotspot
  x: number
  y: number
  visible: boolean
}

interface MiniMapPose {
  x: number
  z: number
  yaw: number
}

function getPresetVectors(monument: Monument, preset: CameraPresetId): { pos: THREE.Vector3; target: THREE.Vector3 } {
  const r = monument.camera.scaleRadius
  const t = new THREE.Vector3(...monument.camera.target)
  switch (preset) {
    case 'top':
      return { pos: new THREE.Vector3(0.01, r * 1.15, r * 0.28), target: t }
    case 'front':
      return { pos: new THREE.Vector3(0, t.y + 4, r * 0.92), target: t }
    case 'right':
      return { pos: new THREE.Vector3(r * 0.95, t.y + 6, 0), target: t }
    case 'left':
      return { pos: new THREE.Vector3(-r * 0.95, t.y + 6, 0), target: t }
    case 'inside':
      return {
        pos: new THREE.Vector3(...monument.camera.inside),
        target: new THREE.Vector3(...monument.camera.insideTarget),
      }
    case 'overview':
    default:
      return { pos: new THREE.Vector3(...monument.camera.overview), target: t }
  }
}

export default function MonumentViewport({
  monument,
  morph,
  timeOfDay,
  cameraPreset,
  presetNonce,
  walkMode,
  tourActive,
  soundEnabled,
  activeHotspotId,
  onSelectHotspot,
  compact = false,
  showMiniMap = true,
}: MonumentViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglFailed, setWebglFailed] = useState(false)
  const [pins, setPins] = useState<ProjectedPin[]>([])
  const [miniPose, setMiniPose] = useState<MiniMapPose>({ x: 0, z: 24, yaw: Math.PI })
  const [builtMeta, setBuiltMeta] = useState<Pick<BuiltMonument, 'waypoints' | 'bounds' | 'miniMapShapes'> | null>(null)

  // Live refs so the animation loop reads latest props without tearing down WebGL
  const morphRef = useRef(morph)
  morphRef.current = morph
  const todRef = useRef(timeOfDay)
  todRef.current = timeOfDay
  const walkRef = useRef(walkMode)
  walkRef.current = walkMode
  const tourRef = useRef(tourActive)
  tourRef.current = tourActive
  const onSelectHotspotRef = useRef(onSelectHotspot)
  onSelectHotspotRef.current = onSelectHotspot

  // Movement key state (keyboard + mobile D-pad)
  const moveKeysRef = useRef({ forward: false, back: false, left: false, right: false })

  // Camera transition target ref
  const transitionRef = useRef<{
    active: boolean
    startTime: number
    duration: number
    fromPos: THREE.Vector3
    toPos: THREE.Vector3
    fromTarget: THREE.Vector3
    toTarget: THREE.Vector3
  } | null>(null)

  // Orbit & walk camera state shared with imperative helpers
  const camStateRef = useRef<{
    pos: THREE.Vector3
    target: THREE.Vector3
    yaw: number
    pitch: number
    orbitTheta: number
    orbitPhi: number
    orbitRadius: number
    walkPhase: number
    lastStepSign: number
    applyTimeOfDay?: (tod: TimeOfDay) => void
    jumpToWaypoint?: (x: number, z: number, lookAt: [number, number, number]) => void
  }>({
    pos: new THREE.Vector3(...monument.camera.overview),
    target: new THREE.Vector3(...monument.camera.target),
    yaw: 0,
    pitch: 0,
    orbitTheta: 0.65,
    orbitPhi: 1.12,
    orbitRadius: monument.camera.scaleRadius,
    walkPhase: 0,
    lastStepSign: 1,
  })

  // Procedural Web Audio API soundscape
  const soundRef = useRef<MonumentSoundscape | null>(null)
  useEffect(() => {
    const s = new MonumentSoundscape()
    soundRef.current = s
    return () => {
      s.stop()
      soundRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!soundRef.current) return
    if (soundEnabled) soundRef.current.start()
    else soundRef.current.stop()
  }, [soundEnabled])

  // Apply Time-of-Day changes immediately
  useEffect(() => {
    camStateRef.current.applyTimeOfDay?.(timeOfDay)
  }, [timeOfDay])

  // Trigger smooth camera preset animation
  useEffect(() => {
    if (walkMode) return
    const { pos, target } = getPresetVectors(monument, cameraPreset)
    transitionRef.current = {
      active: true,
      startTime: performance.now(),
      duration: 750,
      fromPos: camStateRef.current.pos.clone(),
      toPos: pos,
      fromTarget: camStateRef.current.target.clone(),
      toTarget: target,
    }
  }, [cameraPreset, presetNonce, monument, walkMode])

  // Enter Walk Mode smoothly at eye level
  useEffect(() => {
    if (!walkMode) return
    const startPos = new THREE.Vector3(...monument.camera.walkStart)
    const look = new THREE.Vector3(...monument.camera.walkLookAt)
    transitionRef.current = {
      active: true,
      startTime: performance.now(),
      duration: 700,
      fromPos: camStateRef.current.pos.clone(),
      toPos: startPos,
      fromTarget: camStateRef.current.target.clone(),
      toTarget: look,
    }
    const dx = look.x - startPos.x
    const dy = look.y - startPos.y
    const dz = look.z - startPos.z
    camStateRef.current.yaw = Math.atan2(dx, dz)
    camStateRef.current.pitch = Math.atan2(dy, Math.hypot(dx, dz))
  }, [walkMode, monument])

  // Main WebGL setup & animation loop
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false })
    } catch {
      setWebglFailed(true)
      return
    }
    setWebglFailed(false)

    const gl = renderer.getContext()
    const rendererInfo = String(gl?.getParameter(gl.RENDERER) ?? '')
    const debugExt = gl?.getExtension('WEBGL_debug_renderer_info')
    const unmasked = debugExt ? String(gl?.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? '') : ''
    // Chromium masks gl.RENDERER as "WebKit WebGL"; the unmasked name reveals SwiftShader on GPU-less CI
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Mesa OffScreen|Basic Render Driver/i.test(
      `${rendererInfo} ${unmasked}`,
    )

    // Software rasterisers pay per pixel: cap total drawing-buffer pixels (~110k px) equally on desktop & portrait mobile
    const softwarePixelRatio = (w: number, h: number) =>
      Math.min(1, Math.sqrt(110_000 / Math.max(1, w * h)))
    const initW = container.clientWidth || 800
    const initH = Math.max(1, container.clientHeight || 500)
    renderer.setPixelRatio(
      isSoftwareGl ? softwarePixelRatio(initW, initH) : Math.min(window.devicePixelRatio || 1, 2),
    )
    renderer.setSize(initW, initH)
    renderer.shadowMap.enabled = !isSoftwareGl
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08

    container.innerHTML = ''
    container.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || 800) / Math.max(1, container.clientHeight || 500),
      0.25,
      420,
    )

    const env = createEnvironment(scene)
    env.applyTimeOfDay(todRef.current, scene)
    const textures = new ProceduralTextureBank()
    const builder = getMonumentBuilder(monument.slug)
    const built = builder(textures)
    scene.add(built.root)

    setBuiltMeta({
      waypoints: built.waypoints,
      bounds: built.bounds,
      miniMapShapes: built.miniMapShapes,
    })

    // Initialize camera spherical coords from monument overview
    const initPos = new THREE.Vector3(...monument.camera.overview)
    const initTarget = new THREE.Vector3(...monument.camera.target)
    const offset = initPos.clone().sub(initTarget)
    const radius = offset.length()
    const cs = camStateRef.current
    cs.pos.copy(initPos)
    cs.target.copy(initTarget)
    cs.orbitRadius = radius
    cs.orbitTheta = Math.atan2(offset.x, offset.z)
    cs.orbitPhi = Math.acos(Math.max(-0.98, Math.min(0.98, offset.y / Math.max(0.01, radius))))
    cs.applyTimeOfDay = (tod: TimeOfDay) => env.applyTimeOfDay(tod, scene)
    cs.jumpToWaypoint = (x: number, z: number, lookAt: [number, number, number]) => {
      const toPos = new THREE.Vector3(x, walkRef.current ? 1.75 : 4.2, z)
      const toTarget = new THREE.Vector3(...lookAt)
      transitionRef.current = {
        active: true,
        startTime: performance.now(),
        duration: 650,
        fromPos: cs.pos.clone(),
        toPos,
        fromTarget: cs.target.clone(),
        toTarget,
      }
      const dx = toTarget.x - toPos.x
      const dy = toTarget.y - toPos.y
      const dz = toTarget.z - toPos.z
      cs.yaw = Math.atan2(dx, dz)
      cs.pitch = Math.atan2(dy, Math.hypot(dx, dz))
    }

    // Add clickable 3D floor waypoint rings
    const wpGroup = new THREE.Group()
    const wpMeshes: { mesh: THREE.Mesh; wp: (typeof built.waypoints)[number] }[] = []
    if (!compact) {
      for (const wp of built.waypoints) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.9, 1.35, 24),
          new THREE.MeshBasicMaterial({
            color: 0x14b8a6,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.75,
          }),
        )
        ring.rotation.x = -Math.PI / 2
        ring.position.set(wp.x, 0.32, wp.z)
        wpGroup.add(ring)
        wpMeshes.push({ mesh: ring, wp })
      }
      scene.add(wpGroup)
    }

    // Pointer interaction (orbit drag / walk look / waypoint click)
    let dragging = false
    let movedDist = 0
    let lastX = 0
    let lastY = 0
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()

    const onPointerDown = (e: PointerEvent) => {
      dragging = true
      movedDist = 0
      lastX = e.clientX
      lastY = e.clientY
      transitionRef.current = null
      try {
        renderer.domElement.setPointerCapture(e.pointerId)
      } catch {
        // ignore synthetic events
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      movedDist += Math.hypot(dx, dy)
      lastX = e.clientX
      lastY = e.clientY

      if (walkRef.current) {
        cs.yaw -= dx * 0.0045
        cs.pitch = Math.max(-0.65, Math.min(0.75, cs.pitch - dy * 0.0035))
      } else {
        cs.orbitTheta -= dx * 0.006
        cs.orbitPhi = Math.max(0.18, Math.min(Math.PI * 0.48, cs.orbitPhi - dy * 0.0055))
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      dragging = false
      if (movedDist < 7 && wpMeshes.length > 0) {
        const rect = renderer.domElement.getBoundingClientRect()
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
        raycaster.setFromCamera(ndc, camera)
        const hits = raycaster.intersectObjects(wpMeshes.map((w) => w.mesh))
        if (hits.length > 0) {
          const hit = wpMeshes.find((w) => w.mesh === hits[0].object)
          if (hit) cs.jumpToWaypoint?.(hit.wp.x, hit.wp.z, hit.wp.lookAt)
        }
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (compact) return
      e.preventDefault()
      transitionRef.current = null
      if (!walkRef.current) {
        cs.orbitRadius = Math.max(12, Math.min(monument.camera.scaleRadius * 1.9, cs.orbitRadius + e.deltaY * 0.04))
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (!walkRef.current) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const k = e.key.toLowerCase()
      if (k === 'w' || k === 'arrowup') moveKeysRef.current.forward = true
      if (k === 's' || k === 'arrowdown') moveKeysRef.current.back = true
      if (k === 'a' || k === 'arrowleft') moveKeysRef.current.left = true
      if (k === 'd' || k === 'arrowright') moveKeysRef.current.right = true
    }

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'w' || k === 'arrowup') moveKeysRef.current.forward = false
      if (k === 's' || k === 'arrowdown') moveKeysRef.current.back = false
      if (k === 'a' || k === 'arrowleft') moveKeysRef.current.left = false
      if (k === 'd' || k === 'arrowright') moveKeysRef.current.right = false
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 800
      const h = Math.max(1, container.clientHeight || 500)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      if (isSoftwareGl) renderer.setPixelRatio(softwarePixelRatio(w, h))
      renderer.setSize(w, h)
    })
    ro.observe(container)

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let rafId = 0
    let lastFrame = performance.now()
    let lastRenderEnd = 0
    let lastUiSync = 0
    let lastTourIndex = -1
    const projVec = new THREE.Vector3()

    let lastPinsKey = ''
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      // On software WebGL (e.g. GPU-less CI), enforce a post-render cooldown so even slow
      // frames on busy CPUs always leave idle main-thread time for input, hit-testing and React
      if (isSoftwareGl && now - lastRenderEnd < 180) return
      const dt = Math.min(0.05, (now - lastFrame) / 1000)
      lastFrame = now
      const elapsed = now * 0.001

      // Update monument morph & animated elements
      built.update(morphRef.current, elapsed, todRef.current)

      // Pulse floor waypoint rings
      for (let i = 0; i < wpMeshes.length; i++) {
        const s = 1 + Math.sin(elapsed * 2.6 + i) * 0.08
        wpMeshes[i].mesh.scale.set(s, s, 1)
      }

      // Camera motion
      const tr = transitionRef.current
      if (tr && tr.active) {
        const rawT = Math.min(1, (now - tr.startTime) / tr.duration)
        const ease = 1 - Math.pow(1 - rawT, 3)
        cs.pos.lerpVectors(tr.fromPos, tr.toPos, ease)
        cs.target.lerpVectors(tr.fromTarget, tr.toTarget, ease)
        const off = cs.pos.clone().sub(cs.target)
        cs.orbitRadius = Math.max(4, off.length())
        cs.orbitTheta = Math.atan2(off.x, off.z)
        cs.orbitPhi = Math.acos(Math.max(-0.98, Math.min(0.98, off.y / cs.orbitRadius)))
        if (rawT >= 1) transitionRef.current = null
      } else if (tourRef.current && !walkRef.current) {
        // Guided Cinematic Tour: glides smoothly around & highlights each hotspot
        const hs = monument.hotspots
        const segDur = 5.5
        const tourIdx = Math.floor(elapsed / segDur) % Math.max(1, hs.length)
        if (tourIdx !== lastTourIndex) {
          lastTourIndex = tourIdx
          if (hs[tourIdx]) onSelectHotspotRef.current(hs[tourIdx])
        }
        const anchor = hs[tourIdx] ? built.hotspotPositions[hs[tourIdx].id] : monument.camera.target
        const desiredTarget = new THREE.Vector3(...(anchor ?? monument.camera.target))
        cs.target.lerp(desiredTarget, dt * 1.8)
        cs.orbitTheta += dt * 0.24
        cs.orbitPhi = 1.05 + Math.sin(elapsed * 0.35) * 0.14
        cs.orbitRadius = THREE.MathUtils.lerp(cs.orbitRadius, monument.camera.scaleRadius * 0.85, dt * 1.5)
        cs.pos.set(
          cs.target.x + cs.orbitRadius * Math.sin(cs.orbitPhi) * Math.sin(cs.orbitTheta),
          Math.max(2.5, cs.target.y + cs.orbitRadius * Math.cos(cs.orbitPhi)),
          cs.target.z + cs.orbitRadius * Math.sin(cs.orbitPhi) * Math.cos(cs.orbitTheta),
        )
      } else if (walkRef.current) {
        // First-Person Walk Mode with subtle head-bob & clamped bounds
        const mk = moveKeysRef.current
        const fwd = (mk.forward ? 1 : 0) - (mk.back ? 1 : 0)
        const strafe = (mk.right ? 1 : 0) - (mk.left ? 1 : 0)
        const speed = 11 * dt
        if (fwd !== 0 || strafe !== 0) {
          const sinY = Math.sin(cs.yaw)
          const cosY = Math.cos(cs.yaw)
          cs.pos.x += (sinY * fwd - cosY * strafe) * speed
          cs.pos.z += (cosY * fwd + sinY * strafe) * speed
          cs.pos.x = Math.max(built.bounds.minX, Math.min(built.bounds.maxX, cs.pos.x))
          cs.pos.z = Math.max(built.bounds.minZ, Math.min(built.bounds.maxZ, cs.pos.z))
          cs.walkPhase += dt * 9.2
          const sign = Math.sin(cs.walkPhase) >= 0 ? 1 : -1
          if (sign !== cs.lastStepSign) {
            cs.lastStepSign = sign
            soundRef.current?.playFootstep('stone')
          }
        }
        const bob = reducedMotion ? 0 : Math.abs(Math.sin(cs.walkPhase)) * 0.12 * (fwd !== 0 || strafe !== 0 ? 1 : 0)
        cs.pos.y = 1.75 + bob
        cs.target.set(
          cs.pos.x + Math.sin(cs.yaw) * Math.cos(cs.pitch) * 10,
          cs.pos.y + Math.sin(cs.pitch) * 10,
          cs.pos.z + Math.cos(cs.yaw) * Math.cos(cs.pitch) * 10,
        )
      } else {
        // Smooth Orbit Mode (+ gentle showcase drift in compact hero mode)
        if (compact && !dragging && !reducedMotion) {
          cs.orbitTheta += dt * 0.16
        }
        cs.pos.set(
          cs.target.x + cs.orbitRadius * Math.sin(cs.orbitPhi) * Math.sin(cs.orbitTheta),
          Math.max(1.5, cs.target.y + cs.orbitRadius * Math.cos(cs.orbitPhi)),
          cs.target.z + cs.orbitRadius * Math.sin(cs.orbitPhi) * Math.cos(cs.orbitTheta),
        )
      }

      camera.position.copy(cs.pos)
      camera.lookAt(cs.target)
      renderer.render(scene, camera)
      if (isSoftwareGl) lastRenderEnd = performance.now()

      // Project 3D hotspots & mini-map pose (~18Hz on GPU, ~4Hz on software WebGL)
      const uiSyncInterval = isSoftwareGl ? 250 : 55
      if (!compact && now - lastUiSync > uiSyncInterval) {
        lastUiSync = now
        const w = container.clientWidth || 800
        const h = container.clientHeight || 500
        const nextPins: ProjectedPin[] = monument.hotspots.map((hs) => {
          const coord = built.hotspotPositions[hs.id]
          if (!coord) return { hotspot: hs, x: 0, y: 0, visible: false }
          projVec.set(coord[0], coord[1], coord[2]).project(camera)
          const visible =
            projVec.z >= -1 &&
            projVec.z <= 1 &&
            projVec.x >= -0.95 &&
            projVec.x <= 0.95 &&
            projVec.y >= -0.9 &&
            projVec.y <= 0.9 &&
            (hs.visibility !== 'reconstructed' || morphRef.current > 0.35)
          return {
            hotspot: hs,
            x: (projVec.x * 0.5 + 0.5) * w,
            y: (-projVec.y * 0.5 + 0.5) * h,
            visible,
          }
        })
        const lookDx = cs.target.x - cs.pos.x
        const lookDz = cs.target.z - cs.pos.z
        const yaw = Math.atan2(lookDx, lookDz)
        const pinsKey =
          nextPins.map((p) => `${p.visible ? 1 : 0}:${Math.round(p.x)}:${Math.round(p.y)}`).join('|') +
          `@${Math.round(cs.pos.x)}:${Math.round(cs.pos.z)}:${Math.round(yaw * 20)}`
        if (pinsKey !== lastPinsKey) {
          lastPinsKey = pinsKey
          setPins(nextPins)
          setMiniPose({ x: cs.pos.x, z: cs.pos.z, yaw })
        }
      }
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      renderer.domElement.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      for (const w of wpMeshes) {
        w.mesh.geometry.dispose()
        ;(w.mesh.material as THREE.Material).dispose()
      }
      built.dispose()
      textures.dispose()
      env.dispose()
      renderer.dispose()
    }
  }, [monument, compact])

  // Mini-map coordinate projector
  const mapProject = useMemo(() => {
    const b = builtMeta?.bounds ?? { minX: -36, maxX: 36, minZ: -36, maxZ: 36 }
    const spanX = Math.max(1, b.maxX - b.minX)
    const spanZ = Math.max(1, b.maxZ - b.minZ)
    return {
      x: (wx: number) => 10 + ((wx - b.minX) / spanX) * 100,
      y: (wz: number) => 10 + ((wz - b.minZ) / spanZ) * 100,
      w: (ww: number) => (ww / spanX) * 100,
      h: (wd: number) => (wd / spanZ) * 100,
    }
  }, [builtMeta])

  const bindDpad = (dir: 'forward' | 'back' | 'left' | 'right') => ({
    onPointerDown: () => {
      moveKeysRef.current[dir] = true
    },
    onPointerUp: () => {
      moveKeysRef.current[dir] = false
    },
    onPointerLeave: () => {
      moveKeysRef.current[dir] = false
    },
  })

  if (webglFailed) {
    // Graceful Interactive SVG Architectural Blueprint Fallback when WebGL is unavailable
    return (
      <div
        className="mon-fallback"
        data-testid="monument-svg-fallback"
        aria-label={`نمایش معماری ${monument.name}`}
      >
        <svg viewBox="0 0 800 420" className="w-full h-full" role="img" aria-label={monument.name}>
          <defs>
            <linearGradient id="mon-fb-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={timeOfDay === 'night' ? '#0b1630' : '#0f766e'} />
              <stop offset="65%" stopColor={timeOfDay === 'night' ? '#1e3a6e' : '#38bdf8'} />
              <stop offset="100%" stopColor={timeOfDay === 'night' ? '#312e81' : '#fde68a'} />
            </linearGradient>
          </defs>
          <rect width="800" height="420" fill="url(#mon-fb-sky)" />
          <rect y="315" width="800" height="105" fill="#d6b485" />
          {/* Parabolic vault / monumental silhouette */}
          <path
            d="M 270 315 Q 400 45 530 315 L 485 315 Q 400 120 315 315 Z"
            fill={monument.accentHex}
            stroke="#fef3c7"
            strokeWidth="2"
          />
          <rect x="130" y="165" width="140" height="150" fill="#b45309" opacity="0.92" />
          <rect
            x="530"
            y={165 + (1 - morph) * 150}
            width="140"
            height={150 * morph}
            fill={monument.secondaryHex}
            opacity={0.25 + morph * 0.7}
          />
          <text x="400" y="382" textAnchor="middle" fill="#1e293b" fontSize="18" fontWeight="700">
            {monument.name} — {morph >= 0.5 ? 'بازسازی‌شده' : 'وضعیت امروز'} ({fa(Math.round(morph * 100))}٪)
          </text>
        </svg>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full select-none overflow-hidden" data-testid="monument-3d-viewport">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Projected 3D Persian Hotspots */}
      {!compact &&
        pins.map(
          (p) =>
            p.visible && (
              <button
                key={p.hotspot.id}
                type="button"
                data-testid={`hotspot-${p.hotspot.id}`}
                onClick={() => onSelectHotspot(activeHotspotId === p.hotspot.id ? null : p.hotspot)}
                style={{ left: `${p.x}px`, top: `${p.y}px` }}
                className={`mon-hotspot-pin ${activeHotspotId === p.hotspot.id ? 'mon-hotspot-active' : ''}`}
              >
                <span className="mon-hotspot-dot" />
                <span className="mon-hotspot-label">{p.hotspot.title}</span>
              </button>
            ),
        )}

      {/* On-screen Mobile/Desktop Walk D-Pad when in Walk Mode */}
      {!compact && walkMode && (
        <div className="mon-dpad" aria-label="کنترل قدم‌زدن" data-testid="walk-dpad">
          <button type="button" className="mon-dpad-btn mon-dpad-up" aria-label="حرکت به جلو" {...bindDpad('forward')}>
            ▲
          </button>
          <div className="flex gap-1.5">
            <button type="button" className="mon-dpad-btn" aria-label="حرکت به راست" {...bindDpad('right')}>
              ◀
            </button>
            <button type="button" className="mon-dpad-btn" aria-label="حرکت به عقب" {...bindDpad('back')}>
              ▼
            </button>
            <button type="button" className="mon-dpad-btn" aria-label="حرکت به چپ" {...bindDpad('left')}>
              ▶
            </button>
          </div>
          <span className="text-[10px] text-amber-100/90 mt-0.5">WASD یا کشیدن برای نگاه</span>
        </div>
      )}

      {/* Live 2D Architectural Mini-Map */}
      {!compact && showMiniMap && builtMeta && (
        <div className="mon-minimap" data-testid="architectural-minimap" aria-label="نقشهٔ پلان بنا">
          <div className="flex items-center justify-between text-[10px] text-amber-100/90 mb-1 px-0.5">
            <span>پلان معماری</span>
            <span>{fa(monument.heightMeters)} متر</span>
          </div>
          <svg viewBox="0 0 120 120" className="w-28 h-28 sm:w-32 sm:h-32 block">
            <rect width="120" height="120" rx="8" fill="rgba(12, 22, 44, 0.72)" />
            {builtMeta.miniMapShapes.map((s, idx) => {
              const alpha = s.reconstructedOnly ? Math.max(0.08, morph * 0.85) : 0.85
              if (s.kind === 'circle') {
                return (
                  <ellipse
                    key={idx}
                    cx={mapProject.x(s.x)}
                    cy={mapProject.y(s.z)}
                    rx={mapProject.w(s.w) / 2}
                    ry={mapProject.h(s.d) / 2}
                    fill={s.color}
                    fillOpacity={alpha}
                  />
                )
              }
              return (
                <rect
                  key={idx}
                  x={mapProject.x(s.x - s.w / 2)}
                  y={mapProject.y(s.z - s.d / 2)}
                  width={mapProject.w(s.w)}
                  height={mapProject.h(s.d)}
                  rx="2"
                  fill={s.color}
                  fillOpacity={alpha}
                />
              )
            })}
            {/* Clickable Waypoints */}
            {builtMeta.waypoints.map((wp) => (
              <circle
                key={wp.id}
                cx={mapProject.x(wp.x)}
                cy={mapProject.y(wp.z)}
                r="3.2"
                fill="#2dd4bf"
                stroke="#0f172a"
                strokeWidth="1"
                className="cursor-pointer"
                onClick={() => camStateRef.current.jumpToWaypoint?.(wp.x, wp.z, wp.lookAt)}
              >
                <title>{wp.label}</title>
              </circle>
            ))}
            {/* Visitor position dot & live view-cone */}
            {(() => {
              const px = Math.max(6, Math.min(114, mapProject.x(miniPose.x)))
              const py = Math.max(6, Math.min(114, mapProject.y(miniPose.z)))
              const coneLen = 18
              const spread = 0.45
              const x1 = px + Math.sin(miniPose.yaw - spread) * coneLen
              const y1 = py + Math.cos(miniPose.yaw - spread) * coneLen
              const x2 = px + Math.sin(miniPose.yaw + spread) * coneLen
              const y2 = py + Math.cos(miniPose.yaw + spread) * coneLen
              return (
                <g>
                  <polygon points={`${px},${py} ${x1},${y1} ${x2},${y2}`} fill="rgba(251, 191, 36, 0.35)" />
                  <circle cx={px} cy={py} r="3.6" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.2" />
                </g>
              )
            })()}
          </svg>
        </div>
      )}
    </div>
  )
}
