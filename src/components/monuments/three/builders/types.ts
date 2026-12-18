import type * as THREE from 'three'
import type { TimeOfDay } from '../../../../data/monuments'
import type { ProceduralTextureBank } from '../textures'

export interface MonumentWaypoint {
  id: string
  label: string
  x: number
  z: number
  lookAt: [number, number, number]
}

export interface MiniMapShape {
  kind: 'rect' | 'circle'
  x: number
  z: number
  w: number
  d: number
  color: string
  reconstructedOnly?: boolean
}

export interface BuiltMonument {
  root: THREE.Group
  update: (morph: number, elapsed: number, timeOfDay: TimeOfDay) => void
  waypoints: readonly MonumentWaypoint[]
  hotspotPositions: Readonly<Record<string, [number, number, number]>>
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
  miniMapShapes: readonly MiniMapShape[]
  dispose: () => void
}

export type MonumentBuilder = (textures: ProceduralTextureBank) => BuiltMonument

export function disposeGroup(root: THREE.Group) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    const mat = mesh.material
    if (Array.isArray(mat)) {
      for (const m of mat) m.dispose()
    } else if (mat) {
      mat.dispose()
    }
  })
}
