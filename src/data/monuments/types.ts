export type MonumentEraId =
  | 'elamite'
  | 'achaemenid'
  | 'sasanian'
  | 'ziyarid'
  | 'safavid'
  | 'parthian-qajar'
  | 'contemporary'

export type TimeOfDay = 'dawn' | 'noon' | 'sunset' | 'night'

export type CameraPresetId = 'overview' | 'top' | 'front' | 'right' | 'left' | 'inside'

export interface MonumentHotspot {
  id: string
  title: string
  badge: string
  summary: string
  evidence: string
  reconstructionNote: string
  /** Whether this hotspot is most visible in today, reconstructed, or both */
  visibility: 'both' | 'reconstructed' | 'today'
}

export interface MonumentComparisonRow {
  aspect: string
  today: string
  reconstructed: string
}

export interface MonumentSource {
  title: string
  author?: string
  note?: string
  url?: string
}

export interface Monument {
  slug: string
  name: string
  latinName: string
  subtitle: string
  eraId: MonumentEraId
  eraLabel: string
  dynastyName: string
  dynastySlug: string
  /** Optional matching slug in /heritage/$slug when UNESCO-inscribed */
  heritageSlug?: string
  unescoYear?: number
  unescoId?: number
  location: string
  dateLabel: string
  /** Approximate year for timeline sorting (negative = BCE) */
  sortYear: number
  dateCertainty: 'exact' | 'approximate' | 'multi-period'
  /** Key monumental height in meters for the visual scale bar */
  heightMeters: number
  dimensionsLabel: string
  primaryMaterial: string
  accentHex: string
  secondaryHex: string
  lede: string
  /** Search-result meta description: a whole sentence, 120–155 characters */
  metaDescription: string
  todaySummary: string
  reconstructedSummary: string
  /** Four explicitly separated analytical layers (docs/FOUNDATIONAL_PHILOSOPHY.md) */
  historicalEvidence: string
  conjecturalBoundary: string
  philosophicalReading: string
  todayMeaning: string
  comparisons: readonly MonumentComparisonRow[]
  hotspots: readonly MonumentHotspot[]
  sources: readonly MonumentSource[]
  /** Camera defaults for the 3D viewport */
  camera: {
    overview: [number, number, number]
    target: [number, number, number]
    inside: [number, number, number]
    insideTarget: [number, number, number]
    walkStart: [number, number, number]
    walkLookAt: [number, number, number]
    scaleRadius: number
  }
}

export interface MonumentEraFilter {
  id: 'all' | MonumentEraId
  label: string
  span: string
}
