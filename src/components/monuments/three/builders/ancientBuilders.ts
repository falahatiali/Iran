import * as THREE from 'three'
import {
  createCypress,
  createDatePalm,
  createFireBrazier,
  createHumanFigure,
  createSunbeam,
  morphSlice,
  type BrazierHandle,
} from '../environment'
import { disposeGroup, type MonumentBuilder } from './types'

/** Helper: create a parabolic arch extrusion (signature of Taq Kasra). */
function createParabolicVaultGeometry(
  innerSpan: number,
  innerHeight: number,
  wallThickness: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const halfInner = innerSpan / 2
  const halfOuter = halfInner + wallThickness
  const outerHeight = innerHeight + wallThickness * 1.15
  const shape = new THREE.Shape()

  const steps = 28
  // Outer parabola from left to right
  for (let i = 0; i <= steps; i++) {
    const t = -1 + (2 * i) / steps
    const x = t * halfOuter
    const y = outerHeight * (1 - t * t)
    if (i === 0) shape.moveTo(x, 0)
    shape.lineTo(x, Math.max(0, y))
  }
  shape.lineTo(halfOuter, 0)
  shape.lineTo(halfInner, 0)
  // Inner parabola from right to left
  for (let i = steps; i >= 0; i--) {
    const t = -1 + (2 * i) / steps
    const x = t * halfInner
    const y = innerHeight * (1 - t * t)
    shape.lineTo(x, Math.max(0, y))
  }
  shape.lineTo(-halfInner, 0)
  shape.closePath()

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 24,
  })
  geo.translate(0, 0, -depth / 2)
  return geo
}

/** Helper: blind-arcaded Sasanian palace wing (3 tiers of arched niches & pilasters). */
function createSasanianWing(
  width: number,
  height: number,
  brickMat: THREE.Material,
  recessMat: THREE.Material,
  trimMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group()
  const baseWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 3.2), brickMat)
  baseWall.position.y = height / 2
  baseWall.castShadow = true
  baseWall.receiveShadow = true
  g.add(baseWall)

  // Horizontal cornice bands separating 3 tiers
  const tiers = 3
  const tierH = height / tiers
  for (let t = 0; t <= tiers; t++) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.55, 3.7), trimMat)
    band.position.y = t * tierH + (t === 0 ? 0.3 : -0.1)
    band.castShadow = true
    g.add(band)
  }

  // Blind arches + pilasters on front face (+Z)
  const cols = 4
  const colW = width / cols
  for (let t = 0; t < tiers; t++) {
    for (let c = 0; c < cols; c++) {
      const cx = -width / 2 + colW * (c + 0.5)
      const cy = t * tierH + tierH * 0.48
      const niche = new THREE.Mesh(new THREE.BoxGeometry(colW * 0.58, tierH * 0.62, 0.45), recessMat)
      niche.position.set(cx, cy, 1.55)
      g.add(niche)

      const archTop = new THREE.Mesh(
        new THREE.CylinderGeometry(colW * 0.29, colW * 0.29, 0.45, 12, 1, false, 0, Math.PI),
        recessMat,
      )
      archTop.rotation.z = Math.PI / 2
      archTop.rotation.y = Math.PI / 2
      archTop.position.set(cx, cy + tierH * 0.31, 1.55)
      g.add(archTop)

      // Pilaster between bays
      if (c < cols - 1) {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, tierH * 0.85, 8), trimMat)
        pil.position.set(-width / 2 + colW * (c + 1), t * tierH + tierH * 0.5, 1.72)
        pil.castShadow = true
        g.add(pil)
      }
    }
  }
  return g
}

/** 1. TAQ KASRA (طاق کسری - تیسفون) */
export const buildTaqKasra: MonumentBuilder = (textures) => {
  const root = new THREE.Group()

  const groundMat = new THREE.MeshStandardMaterial({ map: textures.get('desert-ground', 18, 18), roughness: 0.96 })
  const ground = new THREE.Mesh(new THREE.CircleGeometry(140, 40), groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  root.add(ground)

  const brickMat = new THREE.MeshStandardMaterial({ map: textures.get('sasanian-brick', 3, 3), roughness: 0.86 })
  const weatheredMat = new THREE.MeshStandardMaterial({ map: textures.get('weathered-brick', 3, 3), roughness: 0.92 })
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x6e4f34, roughness: 0.94 })
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.82 })
  const plazaMat = new THREE.MeshStandardMaterial({ map: textures.get('stone-plaza', 8, 8), roughness: 0.88 })

  // Central iconic parabolic barrel vault (scaled cleanly: 18m span, 22m height, 26m depth in world units representing 25.5×37×43.5m)
  const vaultGeo = createParabolicVaultGeometry(15.5, 22, 3.2, 24)
  const vault = new THREE.Mesh(vaultGeo, brickMat)
  vault.position.set(0, 0, -4)
  vault.castShadow = true
  vault.receiveShadow = true
  root.add(vault)

  // Surviving left wing (South Wing - stands today)
  const leftWing = createSasanianWing(14, 19.5, weatheredMat, recessMat, trimMat)
  leftWing.position.set(-16.2, 0, 6.2)
  root.add(leftWing)

  // Subtle today-only rubble on collapsed right wing side
  const rubbleGroup = new THREE.Group()
  for (let i = 0; i < 8; i++) {
    const mound = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.1 + (i % 3) * 0.6, 0),
      weatheredMat,
    )
    mound.scale.set(1.6, 0.55, 1.3)
    mound.position.set(11.5 + i * 1.45, 0.45, 5.2 + ((i % 2) - 0.5) * 2.2)
    mound.receiveShadow = true
    rubbleGroup.add(mound)
  }
  root.add(rubbleGroup)

  // === RECONSTRUCTED ELEMENTS (morph 0 -> 1) ===
  const rightWing = createSasanianWing(14, 19.5, brickMat, recessMat, trimMat)
  rightWing.position.set(16.2, 0, 6.2)
  root.add(rightWing)

  // Rear royal throne hall wall & apse closing the back of the iwan
  const rearWall = new THREE.Group()
  const backSlab = new THREE.Mesh(new THREE.BoxGeometry(22, 23, 2.8), brickMat)
  backSlab.position.set(0, 11.5, -16.8)
  backSlab.castShadow = true
  backSlab.receiveShadow = true
  rearWall.add(backSlab)

  const throneArch = new THREE.Mesh(new THREE.BoxGeometry(6.5, 9.5, 0.8), recessMat)
  throneArch.position.set(0, 4.75, -15.3)
  rearWall.add(throneArch)

  const throneDais = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.1, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xe6c88a, roughness: 0.7 }),
  )
  throneDais.position.set(0, 0.55, -13.2)
  rearWall.add(throneDais)
  root.add(rearWall)

  // Ceremonial courtyard paving & Baharestan royal carpet
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(54, 0.25, 36), plazaMat)
  courtyard.position.set(0, 0.12, 16)
  courtyard.receiveShadow = true
  root.add(courtyard)

  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.12, 19),
    new THREE.MeshStandardMaterial({ map: textures.get('baharestan-carpet', 1, 2), roughness: 0.85 }),
  )
  carpet.position.set(0, 0.16, -2.5)
  carpet.receiveShadow = true
  root.add(carpet)

  // Oculi sunbeams inside the vault
  const beams: THREE.Mesh[] = []
  for (const bz of [-8, -1, 5]) {
    const beam = createSunbeam(0.9, 3.6, 19)
    beam.position.set(1.5, 10.5, bz)
    beam.rotation.z = -0.18
    root.add(beam)
    beams.push(beam)
  }

  // Flickering Sasanian fire braziers
  const braziers: BrazierHandle[] = []
  const brazierCoords: [number, number][] = [
    [-6.2, 6.2],
    [6.2, 6.2],
    [-5.8, -10.5],
    [5.8, -10.5],
  ]
  for (const [bx, bz] of brazierCoords) {
    const b = createFireBrazier()
    b.group.position.set(bx, 0.2, bz)
    root.add(b.group)
    braziers.push(b)
  }

  // Tigris Oasis palms & human scale silhouettes
  const palmPositions: [number, number, number][] = [
    [-28, 18, 8.2],
    [-31, 8, 7.2],
    [-26, -6, 8.8],
    [28, 17, 7.8],
    [32, 6, 8.5],
    [27, -7, 7.4],
  ]
  for (const [px, pz, ph] of palmPositions) {
    const palm = createDatePalm(ph, px < 0 ? -0.25 : 0.25)
    palm.position.set(px, 0, pz)
    root.add(palm)
  }

  const figures: [number, number, number][] = [
    [-3.2, 14, 0x1e3a8a],
    [-1.8, 15.2, 0x0d9488],
    [4.4, 18.5, 0x9f1239],
    [0.6, 4.5, 0xb45309],
  ]
  for (const [fx, fz, fc] of figures) {
    const fig = createHumanFigure(fc)
    fig.position.set(fx, 0.24, fz)
    root.add(fig)
  }

  const update = (morph: number, elapsed: number, timeOfDay: 'dawn' | 'noon' | 'sunset' | 'night') => {
    const wingT = morphSlice(morph, 0.05, 0.65)
    rightWing.visible = wingT > 0.01
    rightWing.scale.set(1, Math.max(0.01, wingT), 1)

    const rearT = morphSlice(morph, 0.2, 0.8)
    rearWall.visible = rearT > 0.01
    rearWall.scale.set(1, Math.max(0.01, rearT), 1)

    const decorT = morphSlice(morph, 0.4, 1.0)
    carpet.visible = decorT > 0.01
    carpet.scale.set(Math.max(0.01, decorT), 1, Math.max(0.01, decorT))
    courtyard.scale.set(1, Math.max(0.15, decorT), 1)

    rubbleGroup.visible = wingT < 0.7
    rubbleGroup.scale.setScalar(Math.max(0.01, 1 - wingT * 1.4))

    const isNight = timeOfDay === 'night'
    for (let i = 0; i < beams.length; i++) {
      beams[i].visible = !isNight && decorT > 0.25
      ;(beams[i].material as THREE.MeshBasicMaterial).opacity =
        (timeOfDay === 'sunset' ? 0.17 : 0.11) * decorT
    }

    for (let i = 0; i < braziers.length; i++) {
      const b = braziers[i]
      b.group.visible = decorT > 0.15 || isNight
      const flicker = 0.85 + Math.sin(elapsed * 9.5 + i * 2.1) * 0.15
      b.flame.scale.set(1, flicker, 1)
      b.light.intensity = (isNight ? 5.2 : 2.1) * Math.max(decorT, isNight ? 0.85 : 0) * flicker
    }
  }

  update(1, 0, 'noon')

  return {
    root,
    update,
    waypoints: [
      { id: 'plaza', label: 'حیاط ورودی', x: 0, z: 26, lookAt: [0, 10, -4] },
      { id: 'threshold', label: 'آستانهٔ ایوان', x: 0, z: 10, lookAt: [0, 11, -12] },
      { id: 'inside-hall', label: 'دل تالار و فرش بهارستان', x: 0, z: -3, lookAt: [0, 9, -16] },
      { id: 'south-wing', label: 'کنار بال جنوبی', x: -16, z: 18, lookAt: [-14, 10, 6] },
    ],
    hotspotPositions: {
      'parabolic-vault': [0, 21.5, 6.5],
      'arcade-facade': [-16, 13, 8.2],
      'baharestan-hall': [0, 2.5, -5],
      'tigris-oasis': [26, 6, 16],
    },
    bounds: { minX: -36, maxX: 36, minZ: -24, maxZ: 36 },
    miniMapShapes: [
      { kind: 'rect', x: 0, z: -4, w: 22, d: 24, color: '#d97706' },
      { kind: 'rect', x: -16.2, z: 6.2, w: 14, d: 3.4, color: '#b45309' },
      { kind: 'rect', x: 16.2, z: 6.2, w: 14, d: 3.4, color: '#14b8a6', reconstructedOnly: true },
      { kind: 'rect', x: 0, z: -2.5, w: 11.5, d: 19, color: '#be123c', reconstructedOnly: true },
    ],
    dispose: () => disposeGroup(root),
  }
}

/** 2. PERSEPOLIS (تخت جمشید - آپادانا و دروازهٔ ملل) */
export const buildPersepolis: MonumentBuilder = (textures) => {
  const root = new THREE.Group()

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(150, 40),
    new THREE.MeshStandardMaterial({ map: textures.get('desert-ground', 20, 20), roughness: 0.96 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  root.add(ground)

  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.get('limestone', 4, 4), roughness: 0.84 })
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x8e8679, roughness: 0.88 })
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, metalness: 0.35, roughness: 0.45 })
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.85 })
  const tileMat = new THREE.MeshStandardMaterial({ map: textures.get('turquoise-tile', 6, 1), roughness: 0.55 })

  // Grand Stone Terrace (صفهٔ تخت جمشید)
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(44, 4.2, 42), stoneMat)
  terrace.position.set(0, 2.1, -2)
  terrace.castShadow = true
  terrace.receiveShadow = true
  root.add(terrace)

  // Grand Double Staircase on front (+Z)
  for (let s = 0; s < 6; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(20 - s * 1.4, 0.7, 1.4), stoneMat)
    step.position.set(0, 0.35 + s * 0.65, 22.8 - s * 0.75)
    step.castShadow = true
    step.receiveShadow = true
    root.add(step)
  }

  // Build 6x6 = 36 Apadana columns (14 standing today, 22 rise during morph!)
  const standingSet = new Set([0, 1, 2, 5, 6, 7, 12, 13, 18, 23, 24, 29, 30, 35])
  const reconstructedColumns: THREE.Group[] = []

  const makeColumn = (fullHeight: number, withGoldCapital: boolean) => {
    const col = new THREE.Group()
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.9, 12), darkStoneMat)
    base.position.y = 0.45
    col.add(base)

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, fullHeight, 14), stoneMat)
    shaft.position.y = 0.9 + fullHeight / 2
    shaft.castShadow = true
    shaft.receiveShadow = true
    col.add(shaft)

    // Stylized double-bull capital
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 0.95), withGoldCapital ? goldMat : darkStoneMat)
    cap.position.y = 0.9 + fullHeight + 0.55
    cap.castShadow = true
    col.add(cap)
    return col
  }

  let idx = 0
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      const cx = -15 + c * 6
      const cz = -16 + r * 5.6
      if (standingSet.has(idx)) {
        const col = makeColumn(13.5, false)
        col.position.set(cx, 4.2, cz)
        root.add(col)
      } else {
        // Persistent stub base visible today
        const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 1.1, 12), darkStoneMat)
        stub.position.set(cx, 4.75, cz)
        root.add(stub)

        const fullCol = makeColumn(13.5, true)
        fullCol.position.set(cx, 4.2, cz)
        root.add(fullCol)
        reconstructedColumns.push(fullCol)
      }
      idx++
    }
  }

  // Gate of All Nations (دروازهٔ ملل) on front-left of terrace
  const gateGroup = new THREE.Group()
  gateGroup.position.set(-16, 4.2, 16.5)
  for (const gx of [-2.4, 2.4]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.8, 7.2, 3.6), stoneMat)
    pylon.position.set(gx, 3.6, 0)
    pylon.castShadow = true
    gateGroup.add(pylon)
    // Stylized Lamassu bull guardian relief block
    const bull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 4.3), darkStoneMat)
    bull.position.set(gx, 1.8, 0.2)
    gateGroup.add(bull)
  }
  root.add(gateGroup)

  const gateRoof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.1, 5.2), cedarMat)
  gateRoof.position.set(-16, 11.8, 16.5)
  gateRoof.castShadow = true
  root.add(gateRoof)

  // Reconstructed Cedar-Beam Roof & Glazed Turquoise Frieze
  const roofGroup = new THREE.Group()
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(38, 1.4, 34), cedarMat)
  roofSlab.position.set(0, 19.6, -2)
  roofSlab.castShadow = true
  roofGroup.add(roofSlab)

  const frieze = new THREE.Mesh(new THREE.BoxGeometry(38.6, 1.35, 34.6), tileMat)
  frieze.position.set(0, 20.9, -2)
  roofGroup.add(frieze)

  // Stepped Persian merlons along parapet
  for (let x = -18; x <= 18; x += 3) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 0.6), stoneMat)
    merlon.position.set(x, 22.1, 15.1)
    roofGroup.add(merlon)
  }
  root.add(roofGroup)

  // Braziers & human scale silhouettes
  const braziers: BrazierHandle[] = []
  for (const [bx, bz] of [
    [-11, 17.5],
    [11, 17.5],
    [-16, 20.5],
  ] as [number, number][]) {
    const b = createFireBrazier()
    b.group.position.set(bx, 4.2, bz)
    root.add(b.group)
    braziers.push(b)
  }

  for (const [fx, fy, fz, fc] of [
    [2, 0, 26, 0x1e3a8a],
    [-2.5, 4.2, 16, 0x0d9488],
    [6, 4.2, 8, 0xb45309],
  ] as [number, number, number, number][]) {
    const fig = createHumanFigure(fc)
    fig.position.set(fx, fy, fz)
    root.add(fig)
  }

  // Cypress trees framing Marvdasht plain
  for (const [cx, cz] of [
    [-30, 12],
    [-32, -8],
    [30, 14],
    [31, -6],
  ]) {
    const cy = createCypress(8.5)
    cy.position.set(cx, 0, cz)
    root.add(cy)
  }

  const update = (morph: number, elapsed: number, timeOfDay: 'dawn' | 'noon' | 'sunset' | 'night') => {
    const colT = morphSlice(morph, 0.05, 0.65)
    for (const col of reconstructedColumns) {
      col.visible = colT > 0.01
      col.scale.set(1, Math.max(0.01, colT), 1)
    }

    const roofT = morphSlice(morph, 0.45, 1.0)
    roofGroup.visible = roofT > 0.01
    roofGroup.position.y = (1 - roofT) * 5
    roofGroup.scale.set(1, Math.max(0.01, roofT), 1)
    gateRoof.visible = roofT > 0.01
    gateRoof.scale.set(1, Math.max(0.01, roofT), 1)

    const isNight = timeOfDay === 'night'
    for (let i = 0; i < braziers.length; i++) {
      const b = braziers[i]
      b.group.visible = roofT > 0.2 || isNight
      const flicker = 0.86 + Math.sin(elapsed * 8.5 + i * 1.9) * 0.14
      b.flame.scale.set(1, flicker, 1)
      b.light.intensity = (isNight ? 5.0 : 2.0) * Math.max(roofT, isNight ? 0.8 : 0) * flicker
    }
  }

  update(1, 0, 'noon')

  return {
    root,
    update,
    waypoints: [
      { id: 'stairs', label: 'پای پلکان بزرگ', x: 0, z: 30, lookAt: [0, 10, 0] },
      { id: 'gate', label: 'دروازهٔ ملل', x: -16, z: 24, lookAt: [-16, 9, 14] },
      { id: 'apadana', label: 'درون تالار آپادانا', x: 0, z: 6, lookAt: [0, 12, -12] },
    ],
    hotspotPositions: {
      'apadana-columns': [6, 16, -4],
      'grand-staircase': [0, 3.5, 22],
      'cedar-roof': [0, 21.8, 4],
      'gate-of-nations': [-16, 10, 16.5],
    },
    bounds: { minX: -36, maxX: 36, minZ: -28, maxZ: 36 },
    miniMapShapes: [
      { kind: 'rect', x: 0, z: -2, w: 44, d: 42, color: '#a8a29e' },
      { kind: 'rect', x: 0, z: -2, w: 36, d: 32, color: '#0d9488', reconstructedOnly: true },
      { kind: 'rect', x: -16, z: 16.5, w: 7, d: 5, color: '#d97706' },
    ],
    dispose: () => disposeGroup(root),
  }
}

/** 3. PASARGADAE - TOMB OF CYRUS THE GREAT (آرامگاه کوروش بزرگ) */
export const buildPasargadae: MonumentBuilder = (textures) => {
  const root = new THREE.Group()

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(140, 40),
    new THREE.MeshStandardMaterial({ map: textures.get('desert-ground', 22, 22), roughness: 0.96 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  root.add(ground)

  const limestoneMat = new THREE.MeshStandardMaterial({ map: textures.get('limestone', 2, 2), roughness: 0.78 })
  const brightStoneMat = new THREE.MeshStandardMaterial({ color: 0xeee8db, roughness: 0.68 })
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.get('water-tile', 6, 1),
    roughness: 0.18,
    metalness: 0.12,
  })
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x4b8b5b, roughness: 0.92 })

  // Authentic 6-tiered limestone stepped plinth (survives today!)
  const tierDims: [number, number, number][] = [
    [13.4, 1.45, 12.2],
    [11.8, 1.05, 10.6],
    [10.2, 1.0, 9.0],
    [8.8, 0.72, 7.6],
    [7.6, 0.68, 6.4],
    [6.6, 0.65, 5.4],
  ]
  let curY = 0
  for (const [w, h, d] of tierDims) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), limestoneMat)
    tier.position.y = curY + h / 2
    tier.castShadow = true
    tier.receiveShadow = true
    root.add(tier)
    curY += h
  }

  // Gabled cella tomb chamber
  const cellaH = 3.2
  const cella = new THREE.Mesh(new THREE.BoxGeometry(5.2, cellaH, 4.2), limestoneMat)
  cella.position.y = curY + cellaH / 2
  cella.castShadow = true
  cella.receiveShadow = true
  root.add(cella)

  // Low doorway on +Z
  const doorVoid = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.7, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.95 }),
  )
  doorVoid.position.set(0, curY + 0.9, 2.02)
  root.add(doorVoid)

  // Pitched gabled roof (prism)
  const gableShape = new THREE.Shape()
  gableShape.moveTo(-2.95, 0)
  gableShape.lineTo(2.95, 0)
  gableShape.lineTo(0, 2.15)
  gableShape.closePath()
  const roofGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 4.8, bevelEnabled: false })
  roofGeo.translate(0, 0, -2.4)
  const roof = new THREE.Mesh(roofGeo, limestoneMat)
  roof.position.y = curY + cellaH
  roof.castShadow = true
  root.add(roof)

  // === RECONSTRUCTED CHAHAR-BAGH PARADISE GARDEN ===
  const gardenGroup = new THREE.Group()

  // Four quadrant green beds
  const beds: [number, number][] = [
    [-12.5, -12.5],
    [12.5, -12.5],
    [-12.5, 12.5],
    [12.5, 12.5],
  ]
  for (const [bx, bz] of beds) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(11, 0.22, 11), lawnMat)
    bed.position.set(bx, 0.11, bz)
    bed.receiveShadow = true
    gardenGroup.add(bed)

    // Cypress trees at garden corners
    const c1 = createCypress(7.5)
    c1.position.set(bx - 3.6, 0.2, bz - 3.6)
    gardenGroup.add(c1)
    const c2 = createCypress(6.8)
    c2.position.set(bx + 3.6, 0.2, bz + 3.6)
    gardenGroup.add(c2)
  }

  // Stone water channels (جوی‌های سنگی پاسارگاد) forming a cross
  const chNS = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 42), brightStoneMat)
  chNS.position.set(0, 0.13, 0)
  gardenGroup.add(chNS)
  const waterNS = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 41), waterMat)
  waterNS.position.set(0, 0.14, 0)
  gardenGroup.add(waterNS)

  const chEW = new THREE.Mesh(new THREE.BoxGeometry(42, 0.26, 2.2), brightStoneMat)
  chEW.position.set(0, 0.13, 0)
  gardenGroup.add(chEW)
  const waterEW = new THREE.Mesh(new THREE.BoxGeometry(41, 0.3, 1.4), waterMat)
  waterEW.position.set(0, 0.14, 0)
  gardenGroup.add(waterEW)

  // Low ceremonial stone enclosure posts
  for (let i = -20; i <= 20; i += 8) {
    for (const edge of [-20, 20]) {
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.9), brightStoneMat)
      p1.position.set(i, 0.8, edge)
      p1.castShadow = true
      gardenGroup.add(p1)
      if (Math.abs(i) < 20) {
        const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.9), brightStoneMat)
        p2.position.set(edge, 0.8, i)
        p2.castShadow = true
        gardenGroup.add(p2)
      }
    }
  }
  root.add(gardenGroup)

  // Human scale figures
  for (const [fx, fz, fc] of [
    [-4.5, 11, 0x0d9488],
    [5.2, 13, 0x1e3a8a],
  ] as [number, number, number][]) {
    const fig = createHumanFigure(fc)
    fig.position.set(fx, 0.15, fz)
    root.add(fig)
  }

  const update = (morph: number, elapsed: number) => {
    const gT = morphSlice(morph, 0.1, 0.95)
    gardenGroup.visible = gT > 0.01
    gardenGroup.scale.set(1, Math.max(0.01, gT), 1)
    waterMat.map?.offset.set(0, elapsed * 0.06)
  }

  update(1, 0)

  return {
    root,
    update,
    waypoints: [
      { id: 'approach', label: 'مسیر ورودی چهارباغ', x: 0, z: 22, lookAt: [0, 5.5, 0] },
      { id: 'front-plinth', label: 'روبه‌روی سکوی شش‌پله', x: 0, z: 12, lookAt: [0, 6.5, 0] },
      { id: 'garden-east', label: 'کنار جوی آب پردیس', x: 14, z: 6, lookAt: [0, 5.5, 0] },
    ],
    hotspotPositions: {
      'six-tiers': [5.5, 3.2, 4.5],
      'gabled-cella': [0, 10.6, 0],
      'chahar-bagh': [12, 2.2, 12],
    },
    bounds: { minX: -26, maxX: 26, minZ: -26, maxZ: 26 },
    miniMapShapes: [
      { kind: 'rect', x: 0, z: 0, w: 13.4, d: 12.2, color: '#d97706' },
      { kind: 'rect', x: -12.5, z: -12.5, w: 11, d: 11, color: '#059669', reconstructedOnly: true },
      { kind: 'rect', x: 12.5, z: -12.5, w: 11, d: 11, color: '#059669', reconstructedOnly: true },
      { kind: 'rect', x: -12.5, z: 12.5, w: 11, d: 11, color: '#059669', reconstructedOnly: true },
      { kind: 'rect', x: 12.5, z: 12.5, w: 11, d: 11, color: '#059669', reconstructedOnly: true },
    ],
    dispose: () => disposeGroup(root),
  }
}

/** 4. CHOGHA ZANBIL ZIGGURAT (زیگورات چغازنبیل - ایلامی) */
export const buildChoghaZanbil: MonumentBuilder = (textures) => {
  const root = new THREE.Group()

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(150, 40),
    new THREE.MeshStandardMaterial({ map: textures.get('desert-ground', 20, 20), roughness: 0.96 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  root.add(ground)

  const mudMat = new THREE.MeshStandardMaterial({ map: textures.get('mudbrick', 4, 2), roughness: 0.93 })
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.get('sasanian-brick', 5, 2), roughness: 0.85 })
  const turqMat = new THREE.MeshStandardMaterial({ map: textures.get('turquoise-tile', 4, 1), roughness: 0.5 })
  const lapisMat = new THREE.MeshStandardMaterial({ map: textures.get('lapis-tile', 3, 1), roughness: 0.48 })

  // Surviving 3 lower tiers (Today: ~25m of 52m)
  const lowerTiers: [number, number, number][] = [
    [36, 4.6, 2.3],
    [28, 4.4, 6.8],
    [21, 3.6, 10.8],
  ]
  for (const [size, h, y] of lowerTiers) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(size, h, size), mudMat)
    m.position.y = y
    m.castShadow = true
    m.receiveShadow = true
    root.add(m)
  }

  // Monumental front staircase (surviving lower part)
  const lowerStair = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.8, 7.5), brickMat)
  lowerStair.position.set(0, 2.4, 20)
  lowerStair.castShadow = true
  root.add(lowerStair)

  // === RECONSTRUCTED UPPER TIERS + GLAZED BANDS + SUMMIT TEMPLE ===
  const upperGroup = new THREE.Group()

  // Glazed turquoise/lapis decorative bands on lower tiers
  const band1 = new THREE.Mesh(new THREE.BoxGeometry(36.3, 0.75, 36.3), turqMat)
  band1.position.y = 4.2
  upperGroup.add(band1)
  const band2 = new THREE.Mesh(new THREE.BoxGeometry(28.3, 0.75, 28.3), lapisMat)
  band2.position.y = 8.6
  upperGroup.add(band2)

  // Tier 4
  const tier4 = new THREE.Mesh(new THREE.BoxGeometry(15.2, 4.2, 15.2), brickMat)
  tier4.position.y = 14.7
  tier4.castShadow = true
  upperGroup.add(tier4)
  const band4 = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.7, 15.5), turqMat)
  band4.position.y = 16.5
  upperGroup.add(band4)

  // Tier 5
  const tier5 = new THREE.Mesh(new THREE.BoxGeometry(10.2, 3.8, 10.2), brickMat)
  tier5.position.y = 18.7
  tier5.castShadow = true
  upperGroup.add(tier5)

  // Summit Temple of Inshushinak (نیایشگاه اینشوشیناک)
  const temple = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 6.8), lapisMat)
  temple.position.y = 22.3
  temple.castShadow = true
  upperGroup.add(temple)

  const templeCap = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.7, 7.3), turqMat)
  templeCap.position.y = 24.3
  upperGroup.add(templeCap)

  // Upper vaulted stairways on +Z
  const midStair = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.2, 5.8), brickMat)
  midStair.position.set(0, 8.2, 15.5)
  upperGroup.add(midStair)

  const topStair = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.2, 4.5), brickMat)
  topStair.position.set(0, 14.8, 10.5)
  upperGroup.add(topStair)

  // Perimeter sacred enclosure wall
  for (const [wx, wz, ww, wd] of [
    [0, -28, 56, 1.4],
    [-28, 0, 1.4, 56],
    [28, 0, 1.4, 56],
    [-16, 28, 24, 1.4],
    [16, 28, 24, 1.4],
  ]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 2.4, wd), mudMat)
    wall.position.set(wx, 1.2, wz)
    wall.castShadow = true
    upperGroup.add(wall)
  }

  root.add(upperGroup)

  // Khuzestan palms & human scale figures
  for (const [px, pz] of [
    [-34, 24],
    [34, 22],
    [35, -18],
  ]) {
    const palm = createDatePalm(7.4, px < 0 ? -0.2 : 0.2)
    palm.position.set(px, 0, pz)
    root.add(palm)
  }
  for (const [fx, fz, fc] of [
    [-3.5, 25, 0x0284c7],
    [4.5, 26.5, 0xc2410c],
  ] as [number, number, number][]) {
    const fig = createHumanFigure(fc)
    fig.position.set(fx, 0, fz)
    root.add(fig)
  }

  const update = (morph: number) => {
    const t = morphSlice(morph, 0.08, 0.95)
    upperGroup.visible = t > 0.01
    upperGroup.scale.set(1, Math.max(0.01, t), 1)
  }

  update(1)

  return {
    root,
    update,
    waypoints: [
      { id: 'court', label: 'حیاط بیرونی زیگورات', x: 0, z: 36, lookAt: [0, 12, 0] },
      { id: 'stair-foot', label: 'پای پلکان جنوب‌غربی', x: 0, z: 25, lookAt: [0, 16, 0] },
      { id: 'east-flank', label: 'نمای جانبی طبقات', x: 30, z: 12, lookAt: [0, 12, 0] },
    ],
    hotspotPositions: {
      'nested-tiers': [14, 12, 14],
      'summit-temple': [0, 24.8, 0],
      'elamite-stairs': [0, 6.5, 20],
    },
    bounds: { minX: -38, maxX: 38, minZ: -34, maxZ: 40 },
    miniMapShapes: [
      { kind: 'rect', x: 0, z: 0, w: 36, d: 36, color: '#c2410c' },
      { kind: 'rect', x: 0, z: 0, w: 21, d: 21, color: '#d97706' },
      { kind: 'rect', x: 0, z: 0, w: 10, d: 10, color: '#0284c7', reconstructedOnly: true },
    ],
    dispose: () => disposeGroup(root),
  }
}
