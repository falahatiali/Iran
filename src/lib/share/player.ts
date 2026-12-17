/* A reader without an account, for the games that need to tell players apart (the duel, the Friday cup): a random
 * key made in the browser and kept there. It says nothing about the person; clearing the browser makes a new one. */
export const PLAYER_KEY = /^[A-Za-z0-9_-]{16,40}$/
export const PLAYER_STORE = 'ih.duel.player'
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

export function playerKey(): string {
  try {
    const kept = localStorage.getItem(PLAYER_STORE)
    if (kept && PLAYER_KEY.test(kept)) return kept
  } catch { /* storage is off */ }
  const key = Array.from(crypto.getRandomValues(new Uint8Array(22)), (b) => LETTERS[b & 63]).join('')
  try { localStorage.setItem(PLAYER_STORE, key) } catch { /* storage is off */ }
  return key
}
