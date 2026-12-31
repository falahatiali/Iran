/* One door for «what did the reader do inside a feature»: every shareable feature (the greeting card, the seen-Iran
 * map, the duel…) reports its steps here and nowhere else. A step goes to GA through lib/engagement (same consent,
 * Do Not Track and Global Privacy Control rules) and to the site's own admin log through the sinks registered with
 * `addStepSink` (the admin log's `logStep`). Props are ids, counts, scores and sizes only: never a name the reader
 * typed, never free text. Nothing here can throw into a page. */
import { track } from '../engagement'
import { logStep } from '../featureSteps'

export type Feature = 'yalda-card' | 'iran-seen' | 'whoami' | 'duel' | 'where-iran' | 'life-line' | 'friday-cup' | 'year-report' | 'my-class' | 'one-minute' | 'shahnameh-dossier' | 'rah-khun' | 'corners' | 'replay' | 'ask-elders' | 'khat-khan' | 'rasti' | 'rights-ledger' | 'qabaleh' | 'family-scroll' | 'safarnameh-book' | 'house' | 'weddings' | 'between' | 'abjad' | 'name-poem'
export type StepProps = Record<string, string | number | boolean>
export type StepSink = (feature: Feature, step: string, props: StepProps) => void

const STEP = /^[a-z][a-z0-9_-]{0,39}$/
// the admin's «قدم‌ها» report is always there; it keeps its own consent rule and never throws
const sinks: StepSink[] = [logStep]

/** Another place the steps should go (the admin log). Returns the way to take it out again. */
export function addStepSink(sink: StepSink): () => void {
  sinks.push(sink)
  return () => { const i = sinks.indexOf(sink); if (i >= 0) sinks.splice(i, 1) }
}

/** At most eight small pairs; strings are cut to 40 characters. */
export function cleanProps(props: StepProps | undefined): StepProps {
  const out: StepProps = {}
  let n = 0
  for (const [k, v] of Object.entries(props ?? {})) {
    if (n >= 8) break
    if (!/^[a-z][a-z0-9_]{0,19}$/.test(k)) continue
    if (typeof v === 'string') out[k] = v.slice(0, 40)
    else if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) out[k] = v
    else continue
    n++
  }
  return out
}

export function step(feature: Feature, name: string, props?: StepProps): void {
  if (!STEP.test(name)) return
  const clean = cleanProps(props)
  try { track('feature_step', { feature, step: name, ...clean }) } catch { /* never into the page */ }
  for (const sink of sinks) { try { sink(feature, name, clean) } catch { /* a broken sink is its own problem */ } }
}
