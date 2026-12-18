import * as THREE from 'three'
import {
  createCypress,
  createDatePalm,
  createFireBrazier,
  createHumanFigure,
  morphSlice,
  type BrazierHandle,
} from '../environment'
import { disposeGroup, type MonumentBuilder } from './types'

/** 5. ARG-E BAM (ارگ بم - شهر خشتی اشکانی تا قاجار) */
export const buildArgEBam: MonumentBuilder = (textures) => {
  const root = new THREE.Group()

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(150, 40),
    new THREE.MeshStandardMaterial({ map: textures.get('desert-ground', 20, 20), roughness: 0.96 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  root.add(ground)

  const adobeMat = new THREE.MeshStandardMaterial({ map: textures.get('mudbrick', 4, 3), roughness: 0.92 })
  const weatheredMat = new THREE.MeshStandardMaterial({ map: textures.get('weathered-brick', 3, 2), roughness: 0.95 })
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8f7a62, roughness: 0.94 })

  // Natural rocky outcrop at rear (-Z) where the Governor's Citadel sits
  const outcrop = new THREE.Mesh(new THREE.CylinderGeometry(11, 17, 10.5, 9), rockMat)
  outcrop.position.set(0, 5.25, -14)
  outcrop.castShadow = true
  outcrop.receiveShadow = true
  root.add(outcrop)

  // Persistent lower perimeter walls & partially restored Main Gate (Today state)
  const lowerWallCoords: [number, number, number, number][] = [
    [-12, 22, 16, 2.2],
    [12, 22, 16, 2.2],
    [-22, 2, 2.2, 42],
    [22, 2, 2.2, 42],
    [0, -20, 44, 2.2],
  ]
  for (const [wx, wz, ww, wd] of lowerWallCoords) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(ww, 3.2, wd), weatheredMat)
    w.position.set(wx, 1.6, wz)
    w.castShadow = true
    w.receiveShadow = true
    root.add(w)
  }

  // Main Gate twin towers (partially restored today)
  for (const gx of [-3.6, 3.6]) {
    const gt = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.1, 6.2, 10), adobeMat)
    gt.position.set(gx, 3.1, 22.5)
    gt.castShadow = true
    root.add(gt)
  }

  // Low stabilized bazaar ruins visible today
  for (let z = 14; z >= 0; z -= 4.5) {
    for (const sx of [-5.5, 5.5]) {
      const shopBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.1, 3.2), weatheredMat)
      shopBase.position.set(sx, 1.05, z)
      shopBase.receiveShadow = true
      root.add(shopBase)
    }
  }

  // Stabilized lower Governor's base on outcrop
  const govBase = new THREE.Mesh(new THREE.BoxGeometry(12, 3.2, 9.5), weatheredMat)
  govBase.position.set(0, 12.1, -14)
  govBase.castShadow = true
  root.add(govBase)

  // === RECONSTRUCTED CITADEL (full watchtowers, domed bazaar, barracks, Four-Seasons pavilion) ===
  const reconGroup = new THREE.Group()

  // Upper perimeter wall extensions & corner/flank watchtowers
  for (const [wx, wz, ww, wd] of lowerWallCoords) {
    const upperW = new THREE.Mesh(new THREE.BoxGeometry(ww, 3.4, wd), adobeMat)
    upperW.position.set(wx, 4.9, wz)
    upperW.castShadow = true
    reconGroup.add(upperW)
  }
  const towerCoords: [number, number][] = [
    [-22, 22],
    [22, 22],
    [-22, 2],
    [22, 2],
    [-22, -19],
    [22, -19],
    [-11, -20],
    [11, -20],
  ]
  for (const [tx, tz] of towerCoords) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.1, 8.6, 10), adobeMat)
    tower.position.set(tx, 4.3, tz)
    tower.castShadow = true
    reconGroup.add(tower)
  }

  // Main Gate arch bridge
  const gateBridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.6, 2.6), adobeMat)
  gateBridge.position.set(0, 5.4, 22.5)
  gateBridge.castShadow = true
  reconGroup.add(gateBridge)

  // Domed Bazaar street + residential mudbrick roofs
  for (let z = 14; z >= 0; z -= 4.5) {
    for (const sx of [-5.5, 5.5, -13.5, 13.5]) {
      const upperShop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.6, 3.4), adobeMat)
      upperShop.position.set(sx, 3.2, z)
      upperShop.castShadow = true
      reconGroup.add(upperShop)

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(1.45, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
        adobeMat,
      )
      dome.position.set(sx, 4.45, z)
      reconGroup.add(dome)
    }
  }

  // Governor's Quarters & Chahar-Fasl (عمارت چهارفصل) atop the rocky outcrop
  const govUpper = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.4, 8.2), adobeMat)
  govUpper.position.set(0, 15.8, -14)
  govUpper.castShadow = true
  reconGroup.add(govUpper)

  const chaharFasl = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 5.6), adobeMat)
  chaharFasl.position.set(0, 19.7, -14)
  chaharFasl.castShadow = true
  reconGroup.add(chaharFasl)

  const topDome = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    adobeMat,
  )
  topDome.position.set(0, 21.3, -14)
  reconGroup.add(topDome)

  // Windcatchers (بادگیرهای بم)
  for (const wx of [-4.2, 4.2]) {
    const badgir = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 1.4), adobeMat)
    badgir.position.set(wx, 19.5, -12.2)
    reconGroup.add(badgir)
  }

  root.add(reconGroup)

  // Bam date palm oasis in foreground
  for (const [px, pz, ph] of [
    [-28, 26, 8.2],
    [-31, 14, 7.6],
    [28, 25, 8.0],
    [32, 12, 7.4],
  ] as [number, number, number][]) {
    const palm = createDatePalm(ph, px < 0 ? -0.25 : 0.25)
    palm.position.set(px, 0, pz)
    root.add(palm)
  }

  for (const [fx, fz, fc] of [
    [-1.4, 27, 0xc2410c],
    [2.1, 12, 0x0d9488],
  ] as [number, number, number][]) {
    const fig = createHumanFigure(fc)
    fig.position.set(fx, 0, fz)
    root.add(fig)
  }

  const update = (morph: number) => {
    const t = morphSlice(morph, 0.06, 0.96)
    reconGroup.visible = t > 0.01
    reconGroup.scale.set(1, Math.max(0.01, t), 1)
  }

  update(1)

  return {
    root,
    update,
    waypoints: [
      { id: 'outer-gate', label: 'روبه‌روی دروازهٔ اصلی', x: 0, z: 32, lookAt: [0, 8, 12] },
      { id: 'bazaar', label: 'راستهٔ بازار خشتی', x: 0, z: 11, lookAt: [0, 14, -14] },
      { id: 'citadel-foot', label: 'پای صخرهٔ حاکم‌نشین', x: 0, z: -2, lookAt: [0, 18, -14] },
    ],
    hotspotPositions: {
      'main-gate': [0, 7.2, 22.5],
      'bazaar-spine': [5.5, 6.2, 7],
      'governor-citadel': [0, 23.2, -14],
    },
    bounds: { minX: -36, maxX: 36, minZ: -26, maxZ: 36 },
    miniMapShapes: [
      { kind: 'rect', x: 0, z: 1, w: 44, d: 42, color: '#c2410c' },
      { kind: 'circle', x: 0, z: -14, w: 22, d: 22, color: '#d97706' },
      { kind: 'rect', x: 0, z: 7, w: 12, d: 18, color: '#f59e0b', reconstructedOnly: true },
    ],
    dispose: () => disposeGroup(root),
  }
}

/** 6. GONBAD-E QABUS TOWER (برج گنبد قابوس - آل‌زیار) */
export const buildGonbadEQabus: MonumentBuilder = (textures) => {
  const root = new THREE.Group()

  const grassGround = new THREE.Mesh(
    new THREE.CircleGeometry(140, 40),
    new THREE.MeshStandardMaterial({ color: 0x6b8e5a, roughness: 0.94 }),
  )
  grassGround.rotation.x = -Math.PI / 2
  grassGround.receiveShadow = true
  root.add(grassGround)

  const brickMat = new THREE.MeshStandardMaterial({ map: textures.get('sasanian-brick', 3, 6), roughness: 0.82 })
  const kuficMat = new THREE.MeshStandardMaterial({ map: textures.get('kufic-band', 8, 1), roughness: 0.72 })
  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.get('stone-plaza', 4, 4), roughness: 0.86 })

  // Natural hill (15m hill scaled to 6.5 units)
  const hill = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 22, 6.5, 24),
    new THREE.MeshStandardMaterial({ color: 0x5f824e, roughness: 0.95 }),
  )
  hill.position.y = 3.25
  hill.receiveShadow = true
  root.add(hill)

  // Iconic 10-flanged star-plan shaft (53m tower scaled to 29 units above hill)
  const starShape = new THREE.Shape()
  const points = 10
  const outerR = 6.2
  const innerR = 4.35
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const angle = (i / (points * 2)) * Math.PI * 2
    const x = Math.cos(angle) * r
    const y = Math.sin(angle) * r
    if (i === 0) starShape.moveTo(x, y)
    else starShape.lineTo(x, y)
  }
  starShape.closePath()

  const shaftGeo = new THREE.ExtrudeGeometry(starShape, { depth: 22, bevelEnabled: false })
  shaftGeo.rotateX(-Math.PI / 2)
  const shaft = new THREE.Mesh(shaftGeo, brickMat)
  shaft.position.y = 6.4
  shaft.castShadow = true
  shaft.receiveShadow = true
  root.add(shaft)

  // Conical double-shell brick roof (tall pointed cone)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.35, 9.2, 20), brickMat)
  roof.position.y = 6.4 + 22 + 4.6
  roof.castShadow = true
  root.add(roof)

  // Two Kufic inscription bands (lower & upper)
  const lowerKufic = new THREE.Mesh(new THREE.CylinderGeometry(5.65, 5.65, 1.35, 20), kuficMat)
  lowerKufic.position.y = 12.2
  root.add(lowerKufic)

  const upperKufic = new THREE.Mesh(new THREE.CylinderGeometry(5.65, 5.65, 1.35, 20), kuficMat)
  upperKufic.position.y = 26.8
  root.add(upperKufic)

  // Pointed entrance doorway
  const doorway = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 3.6, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x3b2616, roughness: 0.94 }),
  )
  doorway.position.set(0, 8.2, 5.5)
  root.add(doorway)

  // === RECONSTRUCTED ZIYARID LANDSCAPE (ceremonial stone stairs, plaza ring, cypresses, braziers) ===
  const reconGroup = new THREE.Group()
  const topPlaza = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 11.9, 0.35, 24), stoneMat)
  topPlaza.position.y = 6.5
  topPlaza.receiveShadow = true
  reconGroup.add(topPlaza)

  // Stepped stone staircase ascending the hill
  for (let s = 0; s < 8; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.85, 1.5), stoneMat)
    step.position.set(0, 0.4 + s * 0.8, 21.5 - s * 1.25)
    step.receiveShadow = true
    reconGroup.add(step)
  }

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.35
    const cy = createCypress(7.2)
    cy.position.set(Math.cos(a) * 23, 0, Math.sin(a) * 23)
    reconGroup.add(cy)
  }

  const braziers: BrazierHandle[] = []
  for (const bx of [-4.2, 4.2]) {
    const b = createFireBrazier()
    b.group.position.set(bx, 6.6, 9.2)
    reconGroup.add(b.group)
    braziers.push(b)
  }
  root.add(reconGroup)

  for (const [fx, fy, fz, fc] of [
    [-2.5, 6.6, 9.6, 0x1e3a8a],
    [3.2, 0, 24, 0x0d9488],
  ] as [number, number, number, number][]) {
    const fig = createHumanFigure(fc)
    fig.position.set(fx, fy, fz)
    root.add(fig)
  }

  const update = (morph: number, elapsed: number, timeOfDay: 'dawn' | 'noon' | 'sunset' | 'night') => {
    const t = morphSlice(morph, 0.1, 0.95)
    reconGroup.visible = t > 0.01
    reconGroup.scale.set(1, Math.max(0.01, t), 1)
    lowerKufic.scale.set(1 + t * 0.035, 1, 1 + t * 0.035)
    upperKufic.scale.set(1 + t * 0.035, 1, 1 + t * 0.035)

    const isNight = timeOfDay === 'night'
    for (let i = 0; i < braziers.length; i++) {
      const b = braziers[i]
      const flicker = 0.85 + Math.sin(elapsed * 9 + i * 2) * 0.15
      b.flame.scale.set(1, flicker, 1)
      b.light.intensity = (isNight ? 5.0 : 1.8) * t * flicker
    }
  }

  update(1, 0, 'noon')

  return {
    root,
    update,
    waypoints: [
      { id: 'hill-foot', label: 'پای تپه و پلکان', x: 0, z: 28, lookAt: [0, 18, 0] },
      { id: 'tower-base', label: 'کنار پره‌های ستاره‌ای', x: 9, z: 10, lookAt: [0, 20, 0] },
      { id: 'west-view', label: 'نمای دشت جرجان', x: -24, z: 10, lookAt: [0, 18, 0] },
    ],
    hotspotPositions: {
      'star-flanges': [6.4, 17, 2.5],
      'kufic-bands': [0, 26.8, 6.1],
      'conical-roof': [0, 35.5, 0],
    },
    bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 32 },
    miniMapShapes: [
      { kind: 'circle', x: 0, z: 0, w: 42, d: 42, color: '#65a30d' },
      { kind: 'circle', x: 0, z: 0, w: 13, d: 13, color: '#b45309' },
    ],
    dispose: () => disposeGroup(root),
  }
}

/** 7. NAQSH-E JAHAN SQUARE & SHAH MOSQUE (میدان نقش جهان و مسجد شاه) */
export const buildNaqshEJahan: MonumentBuilder = (textures) => {
  const root = new THREE.Group()

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(160, 40),
    new THREE.MeshStandardMaterial({ map: textures.get('stone-plaza', 24, 24), roughness: 0.86 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  root.add(ground)

  const brickMat = new THREE.MeshStandardMaterial({ map: textures.get('sasanian-brick', 4, 2), roughness: 0.84 })
  const turqMat = new THREE.MeshStandardMaterial({ map: textures.get('turquoise-tile', 4, 4), roughness: 0.38 })
  const lapisMat = new THREE.MeshStandardMaterial({ map: textures.get('lapis-tile', 3, 3), roughness: 0.42 })
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b841, metalness: 0.45, roughness: 0.35 })
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.get('water-tile', 4, 6),
    roughness: 0.12,
    metalness: 0.18,
  })

  // === SHAH MOSQUE (SOUTH SIDE, -Z) ===
  // Grand Portal Iwan (سردر ایوان مسجد شاه)
  const portal = new THREE.Mesh(new THREE.BoxGeometry(14, 15.5, 4.4), lapisMat)
  portal.position.set(0, 7.75, -18)
  portal.castShadow = true
  portal.receiveShadow = true
  root.add(portal)

  const portalNiche = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 11.5, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x102854, roughness: 0.7 }),
  )
  portalNiche.position.set(0, 5.75, -16.1)
  root.add(portalNiche)

  // Twin Turquoise Minarets flanking portal
  for (const mx of [-7.6, 7.6]) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.35, 22, 14), turqMat)
    shaft.position.set(mx, 11, -17.5)
    shaft.castShadow = true
    root.add(shaft)

    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.25, 1.2, 14), lapisMat)
    balcony.position.set(mx, 19.6, -17.5)
    root.add(balcony)

    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.2, 12), goldMat)
    cap.position.set(mx, 23.1, -17.5)
    root.add(cap)
  }

  // Iconic Double-Shell Turquoise Bulbous Dome (rotated slightly like the real 45° qibla turn!)
  const sanctuary = new THREE.Group()
  sanctuary.position.set(3.5, 0, -31)
  sanctuary.rotation.y = 0.45

  const hall = new THREE.Mesh(new THREE.BoxGeometry(17, 13, 17), lapisMat)
  hall.position.y = 6.5
  hall.castShadow = true
  sanctuary.add(hall)

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.1, 4.2, 24), lapisMat)
  drum.position.y = 15.1
  sanctuary.add(drum)

  const dome = new THREE.Mesh(new THREE.SphereGeometry(7.2, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.68), turqMat)
  dome.scale.set(1, 1.18, 1)
  dome.position.y = 17.5
  dome.castShadow = true
  sanctuary.add(dome)

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 3.4, 8), goldMat)
  finial.position.y = 26.8
  sanctuary.add(finial)
  root.add(sanctuary)

  // Two-tier Safavid Square Arcades (east & west)
  for (const sx of [-26, 26]) {
    const arcade = new THREE.Mesh(new THREE.BoxGeometry(3.6, 7.5, 58), brickMat)
    arcade.position.set(sx, 3.75, 8)
    arcade.castShadow = true
    arcade.receiveShadow = true
    root.add(arcade)
    // Turquoise fascia strip
    const strip = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.9, 58), turqMat)
    strip.position.set(sx, 7.4, 8)
    root.add(strip)
  }

  // Ali Qapu Pavilion (عمارت عالی‌قاپو on West side -X)
  const aliQapu = new THREE.Group()
  aliQapu.position.set(-25.5, 0, 8)
  const aqBody = new THREE.Mesh(new THREE.BoxGeometry(9.5, 14.5, 14), brickMat)
  aqBody.position.set(-3, 7.25, 0)
  aqBody.castShadow = true
  aliQapu.add(aqBody)
  const talarRoof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.9, 13.4), lapisMat)
  talarRoof.position.set(3.2, 13.6, 0)
  talarRoof.castShadow = true
  aliQapu.add(talarRoof)
  // Slender wooden talar columns
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.78 })
  for (const cz of [-5, -1.7, 1.7, 5]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 8), woodMat)
    col.position.set(5.6, 10.2, cz)
    aliQapu.add(col)
  }
  root.add(aliQapu)

  // Central Reflecting Pool (حوض بزرگ میدان)
  const poolRim = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.45, 22),
    new THREE.MeshStandardMaterial({ map: textures.get('limestone', 2, 4), roughness: 0.7 }),
  )
  poolRim.position.set(0, 0.22, 12)
  root.add(poolRim)
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.5, 20.8), waterMat)
  poolWater.position.set(0, 0.25, 12)
  root.add(poolWater)

  // Cypresses around square
  for (const [cx, cz] of [
    [-16, -4],
    [16, -4],
    [-16, 22],
    [16, 22],
  ]) {
    const cy = createCypress(6.8)
    cy.position.set(cx, 0, cz)
    root.add(cy)
  }

  // === RECONSTRUCTED SAFAVID GOLDEN AGE (polo goalposts, banners, glowing lanterns) ===
  const safavidGroup = new THREE.Group()
  // Stone polo goalposts (دروازه‌های چوگان)
  const stonePostMat = new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.6 })
  for (const pz of [-8, 28]) {
    for (const px of [-3.4, 3.4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 3.4, 10), stonePostMat)
      post.position.set(px, 1.7, pz)
      post.castShadow = true
      safavidGroup.add(post)
    }
  }

  // Ceremonial Safavid gold/crimson banners along arcades
  const bannerMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.7, side: THREE.DoubleSide })
  for (let z = -10; z <= 26; z += 9) {
    for (const sx of [-23.8, 23.8]) {
      const banner = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.2, 1.1), bannerMat)
      banner.position.set(sx, 5.2, z)
      safavidGroup.add(banner)
    }
  }

  const braziers: BrazierHandle[] = []
  for (const [bx, bz] of [
    [-11, -12],
    [11, -12],
    [-18, 8],
  ] as [number, number][]) {
    const b = createFireBrazier()
    b.group.position.set(bx, 0, bz)
    safavidGroup.add(b.group)
    braziers.push(b)
  }
  root.add(safavidGroup)

  for (const [fx, fz, fc] of [
    [-6.5, 16, 0x0d9488],
    [7.2, 10, 0x1e3a8a],
    [-2.2, -4, 0xb45309],
  ] as [number, number, number][]) {
    const fig = createHumanFigure(fc)
    fig.position.set(fx, 0, fz)
    root.add(fig)
  }

  const update = (morph: number, elapsed: number, timeOfDay: 'dawn' | 'noon' | 'sunset' | 'night') => {
    const t = morphSlice(morph, 0.1, 0.95)
    safavidGroup.visible = t > 0.01
    safavidGroup.scale.set(1, Math.max(0.01, t), 1)
    waterMat.map?.offset.set(0, elapsed * 0.04)

    const isNight = timeOfDay === 'night'
    for (let i = 0; i < braziers.length; i++) {
      const b = braziers[i]
      const flicker = 0.88 + Math.sin(elapsed * 8 + i * 2.3) * 0.12
      b.flame.scale.set(1, flicker, 1)
      b.light.intensity = (isNight ? 5.5 : 1.6) * Math.max(t, isNight ? 0.85 : 0) * flicker
    }
  }

  update(1, 0, 'noon')

  return {
    root,
    update,
    waypoints: [
      { id: 'pool', label: 'کنار حوض بزرگ میدان', x: 8, z: 22, lookAt: [0, 14, -22] },
      { id: 'portal', label: 'روبه‌روی سردر مسجد شاه', x: 0, z: -4, lookAt: [0, 15, -24] },
      { id: 'ali-qapu', label: 'روبه‌روی عمارت عالی‌قاپو', x: -10, z: 8, lookAt: [-25, 10, 8] },
    ],
    hotspotPositions: {
      'turquoise-dome': [3.5, 25, -31],
      'portal-minarets': [0, 16.5, -17.5],
      'ali-qapu': [-23, 13, 8],
    },
    bounds: { minX: -36, maxX: 36, minZ: -44, maxZ: 40 },
    miniMapShapes: [
      { kind: 'rect', x: 0, z: 12, w: 10.5, d: 22, color: '#0d9488' },
      { kind: 'rect', x: 0, z: -18, w: 14, d: 5, color: '#1e3a8a' },
      { kind: 'circle', x: 3.5, z: -31, w: 15, d: 15, color: '#14b8a6' },
      { kind: 'rect', x: -25.5, z: 8, w: 10, d: 14, color: '#d97706' },
    ],
    dispose: () => disposeGroup(root),
  }
}

/** 8. AZADI TOWER (برج آزادی - حسین امانت، ۱۳۵۰ ه.ش.) */
export const buildAzadiTower: MonumentBuilder = (textures) => {
  const root = new THREE.Group()

  const plazaMat = new THREE.MeshStandardMaterial({ map: textures.get('stone-plaza', 18, 18), roughness: 0.82 })
  const ground = new THREE.Mesh(new THREE.CircleGeometry(150, 48), plazaMat)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  root.add(ground)

  const marbleMat = new THREE.MeshStandardMaterial({
    map: textures.get('joshaghan-marble', 3, 5),
    roughness: 0.42,
    metalness: 0.05,
  })
  const blueVaultMat = new THREE.MeshStandardMaterial({
    map: textures.get('turquoise-tile', 4, 4),
    roughness: 0.35,
  })
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.9 })
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.get('water-tile', 4, 4),
    roughness: 0.14,
    metalness: 0.16,
  })

  // Iconic Inverted-Y Arch Silhouette (extruded white Joshaghan marble)
  const archShape = new THREE.Shape()
  archShape.moveTo(-18.5, 0)
  archShape.quadraticCurveTo(-13.5, 11, -5.2, 23)
  archShape.lineTo(-4.8, 30.5)
  archShape.lineTo(4.8, 30.5)
  archShape.lineTo(5.2, 23)
  archShape.quadraticCurveTo(13.5, 11, 18.5, 0)
  archShape.lineTo(10.2, 0)
  // Inner Sasanian parabolic arch transitioning into Islamic pointed apex
  archShape.quadraticCurveTo(8.2, 11.5, 0, 17.6)
  archShape.quadraticCurveTo(-8.2, 11.5, -10.2, 0)
  archShape.closePath()

  const mainArchGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 9.2,
    bevelEnabled: true,
    bevelThickness: 0.4,
    bevelSize: 0.35,
    bevelSegments: 2,
    curveSegments: 28,
  })
  mainArchGeo.translate(0, 0, -4.6)
  const mainArch = new THREE.Mesh(mainArchGeo, marbleMat)
  mainArch.castShadow = true
  mainArch.receiveShadow = true
  root.add(mainArch)

  // Secondary cross-arch buttress (front/back depth giving the 4-legged sculptural look)
  const crossLegGeo = new THREE.BoxGeometry(5.4, 15, 13.5)
  for (const lx of [-13.2, 13.2]) {
    const leg = new THREE.Mesh(crossLegGeo, marbleMat)
    leg.position.set(lx, 6.2, 0)
    leg.rotation.z = lx < 0 ? -0.32 : 0.32
    leg.castShadow = true
    leg.receiveShadow = true
    root.add(leg)
  }

  // Upper observation gallery slits & turquoise crown accent
  const crown = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.4, 9.8), blueVaultMat)
  crown.position.set(0, 29.4, 0)
  root.add(crown)

  // Ribbed turquoise-tiled inner vault underside
  const innerVault = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 8.8, 9.4, 16, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    blueVaultMat,
  )
  innerVault.rotation.x = Math.PI / 2
  innerVault.position.set(0, 8.8, 0)
  root.add(innerVault)

  // Radiating Persian garden plaza rings
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8
    const petal = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.28, 12), lawnMat)
    petal.position.set(Math.cos(angle) * 26, 0.14, Math.sin(angle) * 26)
    petal.rotation.y = -angle + Math.PI / 2
    petal.receiveShadow = true
    root.add(petal)
  }

  // Reflecting fountain basins
  for (const [fx, fz] of [
    [0, 22],
    [0, -22],
  ]) {
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.45, 24), marbleMat)
    basin.position.set(fx, 0.22, fz)
    root.add(basin)
    const water = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, 0.5, 24), waterMat)
    water.position.set(fx, 0.25, fz)
    root.add(water)
  }

  // === ARCHITECTURAL SHOWCASE MODE (morph 0 -> 1: active fountains, uplights, underground hall skylights) ===
  const showcaseGroup = new THREE.Group()
  const fountainJets: THREE.Mesh[] = []
  const jetMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.72,
  })
  for (const fz of [22, -22]) {
    const jet = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5.2, 10), jetMat)
    jet.position.set(0, 2.8, fz)
    showcaseGroup.add(jet)
    fountainJets.push(jet)
  }

  // Glowing underground museum hall skylights
  const skylightMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  for (const [sx, sz] of [
    [-12, 14],
    [12, 14],
    [-12, -14],
    [12, -14],
  ]) {
    const sk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.4, 2.4), skylightMat)
    sk.position.set(sx, 0.22, sz)
    showcaseGroup.add(sk)
  }

  // Sculptural architectural uplights inside the arch
  const archGlow = new THREE.PointLight(0x38bdf8, 5.5, 36, 1.4)
  archGlow.position.set(0, 12, 0)
  showcaseGroup.add(archGlow)

  const warmGlow = new THREE.PointLight(0xfbbf24, 4.0, 32, 1.4)
  warmGlow.position.set(0, 27, 6)
  showcaseGroup.add(warmGlow)

  root.add(showcaseGroup)

  for (const [fx, fz, fc] of [
    [-4.5, 16, 0x2563eb],
    [5.2, 17, 0x0d9488],
    [0, 6, 0xbe123c],
  ] as [number, number, number][]) {
    const fig = createHumanFigure(fc)
    fig.position.set(fx, 0, fz)
    root.add(fig)
  }

  const update = (morph: number, elapsed: number, timeOfDay: 'dawn' | 'noon' | 'sunset' | 'night') => {
    const t = morphSlice(morph, 0.08, 0.95)
    showcaseGroup.visible = t > 0.01 || timeOfDay === 'night'
    const glowScale = Math.max(t, timeOfDay === 'night' ? 0.85 : 0)
    archGlow.intensity = (timeOfDay === 'night' ? 9.0 : 4.2) * glowScale
    warmGlow.intensity = (timeOfDay === 'night' ? 6.5 : 2.5) * glowScale

    for (let i = 0; i < fountainJets.length; i++) {
      const pulse = 0.88 + Math.sin(elapsed * 5.2 + i * 1.5) * 0.14
      fountainJets[i].scale.set(1, Math.max(0.01, t * pulse), 1)
    }
    waterMat.map?.offset.set(0, elapsed * 0.05)
  }

  update(1, 0, 'noon')

  return {
    root,
    update,
    waypoints: [
      { id: 'plaza-front', label: 'میدان و فوارهٔ جنوبی', x: 0, z: 32, lookAt: [0, 15, 0] },
      { id: 'under-arch', label: 'زیر قوس فیروزه‌ای', x: 0, z: 3, lookAt: [0, 17, -1] },
      { id: 'garden-arc', label: 'باغچه‌های شعاعی', x: 24, z: 16, lookAt: [0, 14, 0] },
    ],
    hotspotPositions: {
      'sasanian-arch': [-11, 12, 4.8],
      'ribbed-blue-vault': [0, 16.5, 4.2],
      'radiating-plaza': [12, 1.5, 14],
    },
    bounds: { minX: -36, maxX: 36, minZ: -36, maxZ: 36 },
    miniMapShapes: [
      { kind: 'rect', x: 0, z: 0, w: 36, d: 10, color: '#2563eb' },
      { kind: 'circle', x: 0, z: 22, w: 11, d: 11, color: '#0d9488' },
      { kind: 'circle', x: 0, z: -22, w: 11, d: 11, color: '#0d9488' },
    ],
    dispose: () => disposeGroup(root),
  }
}
