/** Storage for the Dey 1404 memorial: candle counts and pending suggestions. No personal data:
 * a visitor is only ever a short-lived keyed hash, rotated daily and pruned after two days. */
export type SuggestionKind = 'narrative' | 'source'
export type SuggestionStatus = 'pending' | 'reviewed' | 'rejected'

export interface Suggestion {
  id: number
  kind: SuggestionKind
  personId: string | null
  page: string
  body: string
  sourceUrl: string | null
  createdAt: number
  status: SuggestionStatus
  reviewedAt: number | null
}

export interface MemorialRepo {
  candles: {
    counts(ids: readonly string[]): Promise<Record<string, number>>
    total(): Promise<number>
    /** records `mark` and adds one to the person's count; false (and no change) when the mark exists */
    light(personId: string, mark: string, at: number): Promise<boolean>
  }
  suggestions: {
    create(s: Omit<Suggestion, 'id' | 'status' | 'reviewedAt'>): Promise<number>
    list(status?: SuggestionStatus): Promise<Suggestion[]>
    setStatus(id: number, status: Exclude<SuggestionStatus, 'pending'>, at: number): Promise<boolean>
  }
  rate: {
    count(bucket: string, since: number): Promise<number>
    hit(bucket: string, at: number): Promise<void>
  }
  /** drops visitor marks and rate events older than `before` */
  prune(before: number): Promise<void>
}
