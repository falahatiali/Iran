import { DOORS, ERA_TAGS, QUESTIONS, type CompassDoor, type Tag } from '../../data/compass'

/** How many pages the compass hands back. */
export const RESULT_SIZE = 5

/** answers[i] is the chosen option index of question i, or null while unanswered. */
export function chosenTags(answers: readonly (number | null)[]): Tag[] {
  return answers.flatMap((a, i) => (a == null ? [] : [...(QUESTIONS[i]?.options[a]?.tags ?? [])]))
}

/** A page scores one point per matching tag; a page of another era than the one chosen is pushed down. Ties keep the
 * order of the list, so the result is the same for the same answers. */
export function scoreDoor(door: CompassDoor, tags: readonly Tag[]): number {
  const wanted = new Set(tags)
  let s = 0
  for (const t of door.tags) if (wanted.has(t)) s += 1
  const chosenEra = ERA_TAGS.filter((e) => wanted.has(e))
  const doorEra = door.tags.filter((t) => (ERA_TAGS as readonly Tag[]).includes(t))
  if (chosenEra.length && doorEra.length && !doorEra.some((e) => chosenEra.includes(e))) s -= 3
  return s
}

export function route(answers: readonly (number | null)[]): CompassDoor[] {
  const tags = chosenTags(answers)
  return DOORS
    .map((d, i) => ({ d, i, s: scoreDoor(d, tags) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, RESULT_SIZE)
    .map((x) => x.d)
}

export const complete = (answers: readonly (number | null)[]) => answers.length === QUESTIONS.length && answers.every((a) => a != null)
