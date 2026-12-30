/** The series of «نامه می‌رسد», shelf order. A new series is a data file and one line here. */
import type { Series } from '../../lib/replay/engine'
import { safarnameh } from './safarnameh'

export const SERIES: readonly Series[] = [safarnameh]
export const getSeries = (id: string): Series | undefined => SERIES.find((s) => s.id === id)
