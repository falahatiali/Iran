/* Two ivory dice that are thrown, tumble, and land on the number the server rolled. The cube is plain CSS 3D: six
 * faces with their pips, turned to show one of them. A throw runs one Web Animation (tumbling, a small arc, a bounce);
 * with reduced motion the dice just appear. */
import { useEffect, useRef } from 'react'
import { fa } from '../../lib/format'

const PIPS: Record<number, number[]> = {
  1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
}
/** the turn that brings face v to the front (1 front, 6 back, 3 right, 4 left, 2 top, 5 bottom) */
const FACE: Record<number, [number, number]> = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] }
const FACES: [number, string][] = [[1, 'rotateY(0deg)'], [6, 'rotateY(180deg)'], [3, 'rotateY(90deg)'], [4, 'rotateY(-90deg)'], [2, 'rotateX(90deg)'], [5, 'rotateX(-90deg)']]

function Cube({ value, rolling, throwKey, index, used }: { value: number; rolling: boolean; throwKey: number; index: number; used: boolean }) {
  const el = useRef<HTMLDivElement>(null)
  const cube = useRef<HTMLDivElement>(null)
  const [rx, ry] = FACE[value] ?? [0, 0]
  useEffect(() => {
    const box = el.current, c = cube.current
    if (!box || !c) return
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    if (calm || !throwKey) { c.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; return }
    const spinsX = 360 * (2 + index + Math.floor(Math.random() * 2)), spinsY = 360 * (2 + Math.floor(Math.random() * 3))
    c.animate([
      { transform: `rotateX(${rx - spinsX}deg) rotateY(${ry - spinsY}deg) rotateZ(${-90 + index * 40}deg)` },
      { transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(0deg)` },
    ], { duration: 950 + index * 160, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'forwards' })
    const dir = index === 0 ? 1 : -1
    box.animate([
      { transform: `translate(${dir * 170}px, -120px) scale(1.5)`, opacity: 0, offset: 0 },
      { transform: `translate(${dir * 60}px, 6px) scale(1.12)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dir * 24}px, -26px) scale(1.04)`, offset: 0.7 },
      { transform: 'translate(0, 0) scale(1)', offset: 1 },
    ], { duration: 950 + index * 160, easing: 'ease-out' })
  }, [throwKey, value, rx, ry, index])
  return (
    <div ref={el} className={`nd-die${used ? ' is-used' : ''}${rolling ? ' is-rolling' : ''}`}>
      <div ref={cube} className="nd-cube" style={{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        {FACES.map(([v, t]) => (
          <div key={v} className="nd-face" style={{ transform: `${t} translateZ(var(--half))` }}>
            {Array.from({ length: 9 }, (_, i) => <i key={i} className={PIPS[v].includes(i) ? 'on' : ''} />)}
          </div>
        ))}
      </div>
    </div>
  )
}

export interface DiceShow { values: [number, number] | null; /** counts up for every throw, so a new throw restarts the animation */ key: number; rolling: boolean }

/** `left`: the dice still unused; a used die is dimmed (a double shows how many of its four are left) */
export function Dice({ show, left, onClick, canRoll }: { show: DiceShow; left: number[]; onClick?: () => void; canRoll: boolean }) {
  const [a, b] = show.values ?? [6, 6]
  const unusedCount = (v: number) => left.filter((x) => x === v).length
  const double = show.values && a === b
  const used = (i: number) => {
    if (!show.values) return false
    if (double) return i >= left.length
    return !left.includes(i === 0 ? a : b)
  }
  const idle = !show.values && !show.rolling
  return (
    <button type="button" className={`nd-dice${canRoll ? ' can-roll' : ''}`} onClick={canRoll ? onClick : undefined} disabled={!canRoll} aria-label={canRoll ? 'تاس را بریز' : 'تاس'}>
      <Cube value={idle ? 5 : a} rolling={show.rolling} throwKey={show.key} index={0} used={used(0)} />
      <Cube value={idle ? 2 : b} rolling={show.rolling} throwKey={show.key} index={1} used={used(1)} />
      {double && left.length > 0 && <span className="nd-dice-left">{fa(unusedCount(a))} از ۴</span>}
    </button>
  )
}

/** The first throw of a table: one die for each player, each under the player's name. The higher die is marked. */
export function OpeningDice({ dice, throwKey, names, winner }: { dice: [number, number]; throwKey: number; names: [string, string]; winner: 0 | 1 | null }) {
  return (
    <div className="nd-open-dice" data-testid="nard-opening-dice">
      {([0, 1] as const).map((i) => (
        <div key={i} className={`nd-open-one${winner === i ? ' is-win' : ''}${winner != null && winner !== i ? ' is-lose' : ''}`}>
          <div className="nd-dice nd-dice-one"><Cube value={dice[i]} rolling={false} throwKey={throwKey} index={i} used={false} /></div>
          <b><span className={`nd-swatch nd-swatch-${i}`} aria-hidden="true" /> {names[i]}</b>
          <small>{fa(dice[i])}</small>
        </div>
      ))}
    </div>
  )
}
