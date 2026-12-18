import * as THREE from 'three'
import type { TimeOfDay } from '../../../data/monuments'

export interface LightingRig {
  sun: THREE.DirectionalLight
  hemi: THREE.HemisphereLight
  rim: THREE.DirectionalLight
  skyMesh: THREE.Mesh
  skyCanvas: HTMLCanvasElement
  skyTexture: THREE.CanvasTexture
  applyTimeOfDay: (tod: TimeOfDay, scene: THREE.Scene) => void
  dispose: () => void
}

const SKY_PRESETS: Record<
  TimeOfDay,
  {
    top: string
    mid: string
    horizon: string
    fog: number
    sunColor: number
    sunIntensity: number
    sunPos: [number, number, number]
    hemiSky: number
    hemiGround: number
    hemiIntensity: number
    rimColor: number
    rimIntensity: number
  }
> = {
  dawn: {
    top: '#1e3a6e',
    mid: '#6ba4b8',
    horizon: '#f9c58d',
    fog: 0xebd0b0,
    sunColor: 0xffc68a,
    sunIntensity: 1.9,
    sunPos: [56, 22, 36],
    hemiSky: 0xffe4c4,
    hemiGround: 0x6b5344,
    hemiIntensity: 0.9,
    rimColor: 0x7dd3fc,
    rimIntensity: 0.45,
  },
  noon: {
    top: '#1d6fa5',
    mid: '#62b6d9',
    horizon: '#f5e7cf',
    fog: 0xe8dec9,
    sunColor: 0xfff4dc,
    sunIntensity: 2.35,
    sunPos: [38, 66, 34],
    hemiSky: 0xdff4ff,
    hemiGround: 0xb08b63,
    hemiIntensity: 1.05,
    rimColor: 0x99f6e4,
    rimIntensity: 0.35,
  },
  sunset: {
    top: '#1a2456',
    mid: '#b85042',
    horizon: '#fbbf24',
    fog: 0xd99b66,
    sunColor: 0xff9b42,
    sunIntensity: 2.2,
    sunPos: [-58, 17, 32],
    hemiSky: 0xfdba74,
    hemiGround: 0x5c3726,
    hemiIntensity: 0.85,
    rimColor: 0x38bdf8,
    rimIntensity: 0.5,
  },
  night: {
    top: '#050a1c',
    mid: '#0e1d42',
    horizon: '#1e355e',
    fog: 0x0b1630,
    sunColor: 0x93c5fd,
    sunIntensity: 0.72,
    sunPos: [-34, 48, -28],
    hemiSky: 0x3b5998,
    hemiGround: 0x1e1b2e,
    hemiIntensity: 0.55,
    rimColor: 0xf59e0b,
    rimIntensity: 0.45,
  },
}

export function createEnvironment(scene: THREE.Scene): LightingRig {
  const skyCanvas = document.createElement('canvas')
  skyCanvas.width = 64
  skyCanvas.height = 256
  const skyTexture = new THREE.CanvasTexture(skyCanvas)
  skyTexture.colorSpace = THREE.SRGBColorSpace

  const skyGeo = new THREE.SphereGeometry(240, 24, 16)
  const skyMat = new THREE.MeshBasicMaterial({
    map: skyTexture,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  })
  const skyMesh = new THREE.Mesh(skyGeo, skyMat)
  scene.add(skyMesh)

  const sun = new THREE.DirectionalLight(0xfff4dc, 2.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.near = 4
  sun.shadow.camera.far = 190
  const d = 58
  sun.shadow.camera.left = -d
  sun.shadow.camera.right = d
  sun.shadow.camera.top = d
  sun.shadow.camera.bottom = -d
  sun.shadow.bias = -0.0005
  scene.add(sun)

  const hemi = new THREE.HemisphereLight(0xdff4ff, 0xb08b63, 1.0)
  scene.add(hemi)

  const rim = new THREE.DirectionalLight(0x99f6e4, 0.35)
  rim.position.set(-40, 24, -36)
  scene.add(rim)

  const applyTimeOfDay = (tod: TimeOfDay, targetScene: THREE.Scene) => {
    const p = SKY_PRESETS[tod]
    const ctx = skyCanvas.getContext('2d')
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, skyCanvas.height)
      grad.addColorStop(0, p.top)
      grad.addColorStop(0.52, p.mid)
      grad.addColorStop(0.84, p.horizon)
      grad.addColorStop(1, p.horizon)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, skyCanvas.width, skyCanvas.height)
      if (tod === 'night') {
        ctx.fillStyle = 'rgba(255, 250, 230, 0.85)'
        for (let i = 0; i < 42; i++) {
          const sx = ((i * 37) % 60) + 2
          const sy = ((i * 53) % 120) + 6
          ctx.fillRect(sx, sy, 1.5, 1.5)
        }
      }
      skyTexture.needsUpdate = true
    }

    targetScene.fog = new THREE.FogExp2(p.fog, tod === 'night' ? 0.0052 : 0.0042)
    sun.color.setHex(p.sunColor)
    sun.intensity = p.sunIntensity
    sun.position.set(p.sunPos[0], p.sunPos[1], p.sunPos[2])
    hemi.color.setHex(p.hemiSky)
    hemi.groundColor.setHex(p.hemiGround)
    hemi.intensity = p.hemiIntensity
    rim.color.setHex(p.rimColor)
    rim.intensity = p.rimIntensity
  }

  applyTimeOfDay('noon', scene)

  return {
    sun,
    hemi,
    rim,
    skyMesh,
    skyCanvas,
    skyTexture,
    applyTimeOfDay,
    dispose: () => {
      skyGeo.dispose()
      skyMat.dispose()
      skyTexture.dispose()
    },
  }
}

/** Stylized Persian oasis date palm (low-poly, casts crisp shadows). */
export function createDatePalm(height = 7.5, lean = 0.25): THREE.Group {
  const g = new THREE.Group()
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5434, roughness: 0.92 })
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x2f7d57, roughness: 0.78, side: THREE.DoubleSide })

  const segs = 5
  const segH = height / segs
  let curX = 0
  for (let i = 0; i < segs; i++) {
    const rBot = 0.34 - i * 0.035
    const rTop = 0.31 - i * 0.035
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.05, 7), trunkMat)
    seg.position.set(curX, i * segH + segH / 2, 0)
    seg.rotation.z = -lean * 0.16 * (i + 1)
    seg.castShadow = true
    g.add(seg)
    curX += lean * 0.16 * segH
  }

  const crown = new THREE.Group()
  crown.position.set(curX, height, 0)
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.2, 4), frondMat)
    frond.scale.set(1, 1, 0.22)
    frond.position.set(Math.cos(angle) * 1.25, 0.15, Math.sin(angle) * 1.25)
    frond.rotation.y = -angle + Math.PI / 2
    frond.rotation.x = Math.PI * 0.38
    frond.castShadow = true
    crown.add(frond)
  }
  g.add(crown)
  return g
}

/** Iconic Persian cypress tree (سرو ایرانی). */
export function createCypress(height = 7.5): THREE.Group {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, height * 0.22, 6),
    new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.92 }),
  )
  trunk.position.y = height * 0.11
  g.add(trunk)

  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1b5e43, roughness: 0.85 })
  const cone1 = new THREE.Mesh(new THREE.ConeGeometry(height * 0.14, height * 0.72, 7), foliageMat)
  cone1.position.y = height * 0.54
  cone1.castShadow = true
  g.add(cone1)

  const cone2 = new THREE.Mesh(new THREE.ConeGeometry(height * 0.1, height * 0.42, 7), foliageMat)
  cone2.position.y = height * 0.78
  cone2.castShadow = true
  g.add(cone2)
  return g
}

/** 1.75m human-scale silhouette figure so monumental heights (37m, 53m, 20m) feel genuinely awe-inspiring. */
export function createHumanFigure(robeColor = 0x1e3a8a): THREE.Group {
  const g = new THREE.Group()
  const robeMat = new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.82 })
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a87c, roughness: 0.75 })
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.38, 7), robeMat)
  body.position.y = 0.69
  body.castShadow = true
  g.add(body)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), skinMat)
  head.position.y = 1.54
  head.castShadow = true
  g.add(head)
  return g
}

export interface BrazierHandle {
  group: THREE.Group
  flame: THREE.Mesh
  light: THREE.PointLight
}

/** Warm Persian bronze fire brazier with animated flame & PointLight. */
export function createFireBrazier(): BrazierHandle {
  const group = new THREE.Group()
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x6b4c2e, metalness: 0.55, roughness: 0.4 })
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 1.05, 8), bronzeMat)
  stand.position.y = 0.525
  stand.castShadow = true
  group.add(stand)

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.24, 0.36, 10), bronzeMat)
  bowl.position.y = 1.15
  group.add(bowl)

  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa62b })
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 6), flameMat)
  flame.position.y = 1.7
  group.add(flame)

  const light = new THREE.PointLight(0xff8c24, 3.2, 22, 1.5)
  light.position.y = 2.0
  group.add(light)

  return { group, flame, light }
}

/** Subtle additive sunbeam cone for oculi / colonnades. */
export function createSunbeam(topRadius: number, bottomRadius: number, height: number): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 14, 1, true)
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffe8a3,
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const mesh = new THREE.Mesh(geo, mat)
  return mesh
}

/** Smooth cubic easing helper for 0..1 morphs. */
export function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

/** Remap morph [start, end] to eased 0..1. */
export function morphSlice(morph: number, start: number, end: number): number {
  if (end <= start) return morph >= end ? 1 : 0
  return easeInOutCubic((morph - start) / (end - start))
}
