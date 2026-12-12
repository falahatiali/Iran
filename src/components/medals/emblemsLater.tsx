/* Emblems of the later dynasties, from the Timurids to our own day. */
import type { ReactNode } from 'react'
import { A, B, C, crenels, polar, pt, range } from './draw'

/** a great arched iwan between two minarets, a turquoise dome behind it (Goharshad, the Friday mosque of Herat) */
export const iwanMinarets = (): ReactNode => (
  <>
    <path d="M70 84A30 30 0 0 1 130 84Z" fill={A} />
    <path d="M100 48V40" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M64 148V80H136V148Z" fill={B} />
    <path d="M78 148V104Q78 78 100 70Q122 78 122 104V148Z" fill={A} />
    <path d="M86 148V108Q86 88 100 82Q114 88 114 108V148Z" fill={C} />
    {range(4).map((i) => <path key={i} d={`M${92 + i * 5.3} 148V112`} stroke={B} strokeWidth="1.2" />)}
    {[50, 150].map((x) => (
      <g key={x}>
        <rect x={x - 6} y="66" width="12" height="82" fill={A} />
        <path d={`M${x - 8} 66H${x + 8}L${x + 5} 58H${x - 5}Z`} fill={B} />
        <path d={`M${x - 5} 58Q${x} 46 ${x + 5} 58Z`} fill={A} />
        <path d={`M${x - 6} 96H${x + 6}M${x - 6} 124H${x + 6}`} stroke={C} strokeWidth="1.6" />
      </g>
    ))}
    <path d="M38 148H162" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
  </>
)

/** an iwan faced with tile, in rows of small squares (the Blue Mosque of Tabriz) */
export const tileArch = (): ReactNode => (
  <>
    <path d="M46 148V92Q46 56 100 40Q154 56 154 92V148Z" fill={A} />
    <path d="M58 148V94Q58 66 100 52Q142 66 142 94V148Z" fill={B} />
    <path d="M72 148V100Q72 80 100 70Q128 80 128 100V148Z" fill={C} />
    {range(11).map((i) => {
      const [x, y] = polar(46, 180 + i * 15.5, 100, 96)
      return <rect key={i} x={x - 2.6} y={y - 2.6} width="5.2" height="5.2" fill={A} transform={`rotate(45 ${x} ${y})`} />
    })}
    {range(7).map((i) => <rect key={i} x={49 + (i % 2) * 90} y={106 + Math.floor(i / 2) * 11} width="5" height="5" fill={C} transform={`rotate(45 ${51.5 + (i % 2) * 90} ${108.5 + Math.floor(i / 2) * 11})`} />)}
    <path d="M100 70V148" stroke={B} strokeWidth="1.4" />
    <path d="M38 148H162" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
  </>
)

/** the inside of a dome: ring after ring of petals closing toward the centre (Sheikh Lotfollah) */
export const latticeDome = (): ReactNode => {
  const rings: [number, number, number][] = [[64, 52, 7.6], [51, 40.5, 7.2], [39.5, 30.5, 6.8], [29.5, 22, 6.4], [21, 15, 6]]
  const petal = (ro: number, ri: number, a: number, hw: number) => {
    const rm = (ro + ri) / 2
    return `M${pt(polar(ro, a))}Q${pt(polar(rm + 1, a + hw * 0.75))} ${pt(polar(rm, a + hw))}Q${pt(polar(rm - 1, a + hw * 0.5))} ${pt(polar(ri, a))}Q${pt(polar(rm - 1, a - hw * 0.5))} ${pt(polar(rm, a - hw))}Q${pt(polar(rm + 1, a - hw * 0.75))} ${pt(polar(ro, a))}Z`
  }
  return (
    <>
      {rings.map(([ro, ri, hw], k) => (
        <path key={k} d={range(16).map((i) => petal(ro, ri, i * 22.5 + (k % 2 ? 11.25 : 0) - 90, hw)).join('')} fill={k % 2 ? B : A} />
      ))}
      <path d={`M${range(32).map((i) => pt(polar(i % 2 ? 6 : 12, i * 11.25 - 90))).join('L')}Z`} fill={A} />
    </>
  )
}

/** the great mosque dome of Soltaniyeh: an octagon crowned with a dome, minarets at its corners */
export const octagonDome = (): ReactNode => (
  <>
    <path d="M62 82Q62 34 100 30Q138 34 138 82Z" fill={A} />
    {[-16, -8, 0, 8, 16].map((x) => <path key={x} d={`M${100 + x * 0.3} 32Q${100 + x * 2.2} 56 ${100 + x * 2.4} 82`} stroke={C} strokeWidth="1.1" fill="none" />)}
    <path d="M54 82H146V92H54Z" fill={B} />
    <path d="M58 92H142V138H58Z" fill={A} />
    {range(5).map((i) => <path key={i} d={`M${66 + i * 17} 138V114A5.5 5.5 0 0 1 ${77 + i * 17} 114V138Z`} fill={C} />)}
    {[46, 154].map((x) => (
      <g key={x}>
        <rect x={x - 4.5} y="60" width="9" height="78" fill={A} />
        <path d={`M${x - 6} 60H${x + 6}L${x + 4} 54H${x - 4}Z`} fill={B} />
        <path d={`M${x - 4} 54Q${x} 44 ${x + 4} 54Z`} fill={A} />
      </g>
    ))}
    {[70, 130].map((x) => <path key={x} d={`M${x - 3} 82V66H${x + 3}V82Z`} fill={B} />)}
    <path d="M38 138H162" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

export const cypress = (): ReactNode => (
  <>
    <path d="M100 152C78 146 74 112 86 84C94 64 100 50 108 42C112 36 121 36 123 42C117 42 113 48 113 58C119 82 128 122 120 142C116 148 108 152 100 152Z" fill={A} />
    <path d="M100 148C88 120 92 92 104 64" fill="none" stroke={B} strokeWidth="2" />
    <path d="M94 148C86 130 90 108 96 92M108 146C116 126 116 104 110 84" fill="none" stroke={C} strokeWidth="1.2" />
    <path d="M52 152Q100 144 148 152" fill="none" stroke={A} strokeWidth="2.6" strokeLinecap="round" />
    {[[60, 140], [144, 138]].map(([x, y]) => <path key={x} d={`M${x} ${y}q-5-8 0-14q5 6 0 14Z`} fill={B} />)}
  </>
)

/** the walls and towers of a citadel (Kandahar) */
export const citadel = (): ReactNode => (
  <>
    <rect x="40" y="94" width="120" height="54" fill={A} />
    <path d={crenels(40, 160, 94, 8, 8)} fill={A} />
    {[40, 134].map((x) => (
      <g key={x}>
        <rect x={x} y="62" width="26" height="86" fill={A} />
        <path d={crenels(x, x + 26, 62, 3, 8)} fill={A} />
        <path d={`M${x + 9} 84V76Q${x + 13} 72 ${x + 17} 76V84Z`} fill={C} />
      </g>
    ))}
    <rect x="82" y="54" width="36" height="94" fill={B} />
    <path d={crenels(82, 118, 54, 3, 9)} fill={B} />
    <path d="M90 148V116A10 10 0 0 1 110 116V148Z" fill={C} />
    <path d="M90 84V76Q100 66 110 76V84Z" fill={C} />
    <path d="M32 148H168" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

/** the cap of Nader Shah: a band, and four peaks above it */
export const quatrefoilCap = (): ReactNode => (
  <>
    <path d="M56 120L60 86Q62 50 80 44Q86 70 90 86Q94 38 100 30Q106 38 110 86Q114 70 120 44Q138 50 140 86L144 120Z" fill={A} />
    <path d="M90 86Q96 70 100 52Q104 70 110 86" fill="none" stroke={C} strokeWidth="1.4" />
    <path d="M62 100H138" stroke={C} strokeWidth="1.2" />
    <rect x="52" y="116" width="96" height="22" rx="3" fill={B} />
    {range(7).map((i) => <circle key={i} cx={64 + i * 12} cy="127" r="3.2" fill={A} />)}
    <path d="M100 24V16" stroke={A} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M44 148H156" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
  </>
)

/** the Arg of Karim Khan: a high wall with round towers, woven brickwork */
export const roundTowers = (): ReactNode => (
  <>
    <rect x="58" y="76" width="84" height="72" fill={A} />
    <path d={crenels(58, 142, 76, 6, 8)} fill={A} />
    {[40, 134].map((x) => (
      <g key={x}>
        <rect x={x} y="56" width="26" height="92" fill={B} />
        <ellipse cx={x + 13} cy="56" rx="13" ry="4" fill={A} />
        <path d={crenels(x, x + 26, 56, 3, 8)} fill={B} />
        {range(5).map((i) => <path key={i} d={`M${x} ${74 + i * 14}L${x + 13} ${82 + i * 14}L${x + 26} ${74 + i * 14}`} fill="none" stroke={A} strokeWidth="2.4" />)}
      </g>
    ))}
    <path d="M88 148V110A12 12 0 0 1 112 110V148Z" fill={C} />
    {range(3).map((i) => <path key={i} d={`M${64 + i * 0} ${90 + i * 0}`} />)}
    <path d="M66 96H84M116 96H134M66 112H80M120 112H134" stroke={C} strokeWidth="2" strokeDasharray="3 2" />
    <path d="M30 148H170" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

export const lionSun = (): ReactNode => (
  <>
    {range(16).map((i) => <path key={i} d={`M${pt(polar(21, i * 22.5 - 90 - 5, 120, 62))}L${pt(polar(i % 2 ? 29 : 35, i * 22.5 - 90, 120, 62))}L${pt(polar(21, i * 22.5 - 90 + 5, 120, 62))}Z`} fill={A} />)}
    <circle cx="120" cy="62" r="21" fill={B} />
    <circle cx="120" cy="62" r="16" fill={C} />
    <path d="M113 59q3-3 6 0M122 59q3-3 6 0M120 61v6M115 72q5 3 10 0" fill="none" stroke={A} strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="104" cy="126" rx="40" ry="16" fill={A} />
    {[[72, 134], [84, 138], [116, 138], [130, 134]].map(([x, y]) => <path key={x} d={`M${x - 4} ${y - 4}H${x + 4}V${y + 18}H${x - 4}Z`} fill={A} />)}
    <path d="M142 118Q158 112 160 92Q160 84 154 82" fill="none" stroke={A} strokeWidth="4" strokeLinecap="round" />
    <circle cx="154" cy="80" r="4.4" fill={A} />
    {range(11).map((i) => { const [x, y] = polar(19, 110 + i * 22, 64, 112); return <circle key={i} cx={x} cy={y} r="7" fill={A} stroke={C} strokeWidth="1" /> })}
    <circle cx="64" cy="112" r="14" fill={B} />
    <circle cx="59" cy="110" r="1.8" fill={C} />
    <path d="M50 116Q54 120 60 119" fill="none" stroke={C} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M74 120L90 84" stroke={A} strokeWidth="4" strokeLinecap="round" />
    <path d="M86 94Q94 70 128 80" fill="none" stroke={A} strokeWidth="3.6" strokeLinecap="round" />
    <path d="M80 104L92 108" stroke={B} strokeWidth="3.4" strokeLinecap="round" />
  </>
)

export const shahyad = (): ReactNode => (
  <>
    <path d="M62 122Q64 70 100 38Q136 70 138 122Z" fill={A} />
    <path d="M80 122Q82 88 100 62Q118 88 120 122Z" fill={C} />
    <path d="M100 38V62" stroke={B} strokeWidth="2.4" />
    <path d="M62 122Q70 92 88 76M138 122Q130 92 112 76" fill="none" stroke={B} strokeWidth="1.6" />
    <path d="M40 122H160V150H40Z" fill={A} />
    <path d="M84 150V134A16 16 0 0 1 116 134V150Z" fill={C} />
    <path d="M46 130H76M124 130H154M46 140H76M124 140H154" stroke={B} strokeWidth="1.6" strokeDasharray="4 3" />
    <path d="M100 38V28" stroke={A} strokeWidth="2.6" strokeLinecap="round" />
  </>
)

/** Mount Damavand with its snow, a wisp of vapour at the top, and the ridge below */
export const mountain = (): ReactNode => (
  <>
    <path d="M30 150L82 80L92 62Q100 54 108 62L118 80L170 150Z" fill={A} opacity=".5" />
    <path d="M44 150L90 66Q100 54 110 66L156 150Z" fill={A} />
    <path d="M89 68Q100 54 111 68L118 84L108 80L100 90L92 80L82 84Z" fill={B} stroke={C} strokeWidth="1" />
    <path d="M66 126L78 112L88 122L100 106L112 122L122 112L134 126" fill="none" stroke={C} strokeWidth="1.6" />
    <path d="M100 52Q96 44 102 38Q108 32 102 24" fill="none" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M30 150H170" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)
