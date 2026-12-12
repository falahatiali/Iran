/* Emblems of the ancient and classical dynasties: Elam, the Medes, the Achaemenids, and those after them down to the Sasanians. */
import type { ReactNode } from 'react'
import { A, B, C, crenels, polar, poly, pt, range } from './draw'

/** Chogha Zanbil: a stepped tower with a shrine on top and the stair up its middle */
export const ziggurat = (): ReactNode => (
  <>
    {[[112, 138], [90, 125], [68, 112], [46, 99]].map(([w, y]) => (
      <g key={w}>
        <rect x={100 - w / 2} y={y - 13} width={w} height="13" fill={A} />
        <path d={`M${100 - w / 2} ${y - 6.5}H${100 + w / 2}`} stroke={B} strokeWidth=".7" />
      </g>
    ))}
    <rect x="88" y="62" width="24" height="24" fill={A} />
    <rect x="96" y="70" width="8" height="16" fill={C} />
    <path d="M92 138L96 86H104L108 138Z" fill={B} />
    {range(8).map((i) => <path key={i} d={`M${96 - (92 + i * 6 - 86) * 0.08} ${92 + i * 6}H${104 + (92 + i * 6 - 86) * 0.08}`} stroke={C} strokeWidth=".8" />)}
    <path d="M38 138H162" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
  </>
)

/** Ecbatana as Herodotus describes it: seven walls, one inside another, each battlement of its own colour */
export const sevenWalls = (): ReactNode => (
  <>
    {range(7).map((i) => (
      <circle key={i} cx="100" cy="100" r={62 - i * 9} fill="none" stroke={i % 2 ? B : A} strokeWidth={i === 6 ? 9 : 6} strokeDasharray={i === 6 ? undefined : '7 4'} />
    ))}
    <circle cx="100" cy="100" r="3.2" fill={C} />
  </>
)

/** Persepolis: the twelve-petalled rosette */
export const rosette = (): ReactNode => (
  <>
    {range(12).map((i) => {
      const a = i * 30 - 90
      return (
        <g key={i}>
          <path d={`M${pt(polar(15, a))}L${pt(polar(46, a - 11.5))}Q${pt(polar(63, a - 9))} ${pt(polar(66, a))}Q${pt(polar(63, a + 9))} ${pt(polar(46, a + 11.5))}Z`} fill={A} stroke={C} strokeWidth="1.6" strokeLinejoin="round" />
          <path d={`M${pt(polar(22, a))}L${pt(polar(58, a))}`} stroke={B} strokeWidth="1.2" />
        </g>
      )
    })}
    <circle cx="100" cy="100" r="13" fill={B} stroke={C} strokeWidth="1.6" />
    <circle cx="100" cy="100" r="6.5" fill={A} />
  </>
)

/** The Seleucid anchor */
export const anchor = (): ReactNode => (
  <>
    <circle cx="100" cy="52" r="7" fill="none" stroke={A} strokeWidth="4" />
    <path d="M100 59V142" stroke={A} strokeWidth="6" strokeLinecap="round" />
    <path d="M80 72H120" stroke={A} strokeWidth="6" strokeLinecap="round" />
    <path d="M58 112Q100 170 142 112" fill="none" stroke={A} strokeWidth="6.5" strokeLinecap="round" />
    <path d="M50 104L66 108L60 123Z M150 104L134 108L140 123Z" fill={A} />
    <path d="M92 142H108" stroke={B} strokeWidth="3" />
  </>
)

/** The Parthian bow, drawn and ready, with its arrow */
export const bow = (): ReactNode => (
  <>
    <path d="M66 50Q138 100 66 150" fill="none" stroke={A} strokeWidth="7" strokeLinecap="round" />
    <path d="M58 44Q70 46 70 56M58 156Q70 154 70 144" fill="none" stroke={A} strokeWidth="4.5" strokeLinecap="round" />
    <path d="M66 52L66 148" stroke={B} strokeWidth="1.6" />
    <path d="M52 100H146" stroke={A} strokeWidth="3.5" strokeLinecap="round" />
    <path d="M146 100L128 91V109Z" fill={A} />
    <path d="M52 100L44 93M52 100L44 107M60 100L52 93M60 100L52 107" stroke={B} strokeWidth="2.6" strokeLinecap="round" />
  </>
)

/** A figure in a panel cut into the rock (Tang-e Sarvak; the great niche of Taq-e Bostan) */
export const reliefArch = (): ReactNode => (
  <>
    <path d="M62 148V84A38 38 0 0 1 138 84V148Z" fill={A} />
    <path d="M70 148V86A30 30 0 0 1 130 86V148Z" fill={C} />
    <circle cx="100" cy="82" r="9" fill={A} />
    <path d="M84 148L89 98Q100 92 111 98L116 148Z" fill={A} />
    <path d="M89 112H111" stroke={B} strokeWidth="2" />
    <circle cx="100" cy="62" r="4" fill={B} />
    <path d="M52 148H148" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

/** The fire altar of the coins of Persis, with its flame */
export const fireAltar = (): ReactNode => (
  <>
    <path d="M70 148L76 136H124L130 148Z" fill={A} />
    <path d="M80 136L84 112H116L120 136Z" fill={B} />
    <path d="M76 112H124L120 102H80Z" fill={A} />
    <path d="M100 100C84 86 90 68 100 52C102 62 114 70 112 86C110 94 106 98 100 100Z" fill={A} />
    <path d="M100 100C94 92 96 82 100 74C104 82 106 92 100 100Z" fill={B} />
    <path d="M52 52a8 8 0 1 0 8 14 7 7 0 0 1-8-14Z" fill={A} />
    <circle cx="148" cy="58" r="3.4" fill={A} />
    <path d="M60 148H140" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
  </>
)

/** The Sasanian crown: wings, crescent and globe */
export const wingedCrown = (): ReactNode => {
  const wing = (sign: -1 | 1) => {
    const ax = 100 + sign * 3
    const ay = 138
    return (
      <g>
        {[[-100, 66], [-114, 63], [-128, 58], [-142, 51], [-156, 43], [-169, 34]].reverse().map(([ang, len]) => {
          const a = sign < 0 ? ang : -180 - ang
          return <path key={ang} d={`M${pt(polar(8, a, ax, ay))}Q${pt(polar(len * 0.6, a - 15, ax, ay))} ${pt(polar(len, a, ax, ay))}Q${pt(polar(len * 0.6, a + 15, ax, ay))} ${pt(polar(8, a, ax, ay))}Z`} fill={A} stroke={C} strokeWidth="1.3" strokeLinejoin="round" />
        })}
        {[20, 13].map((r) => {
          const [a0, a1] = sign < 0 ? [-172, -96] : [-84, -8]
          return <path key={r} d={`M${pt(polar(r, a0, ax, ay))}A${r} ${r} 0 0 1 ${pt(polar(r, a1, ax, ay))}`} fill="none" stroke={C} strokeWidth="1.2" />
        })}
      </g>
    )
  }
  return (
    <>
      {wing(-1)}
      {wing(1)}
      <path d="M84 142Q100 133 116 142Q100 151 84 142Z" fill={B} stroke={C} strokeWidth="1.2" />
      <path d="M86 144Q70 148 60 158Q72 154 78 156Q70 160 68 166Q80 156 92 149Z M114 144Q130 148 140 158Q128 154 122 156Q130 160 132 166Q120 156 108 149Z" fill={A} />
      <path d="M85 50A15.5 15.5 0 0 0 115 50A17 17 0 0 1 85 50Z" fill={A} />
      <circle cx="100" cy="46" r="8.5" fill={A} />
    </>
  )
}

/** the stepped battlement of Persepolis, used by the grand medal of Cyrus */
export const steppedBand = (y: number): ReactNode => <path d={crenels(48, 152, y, 7, 7)} fill={A} />

/** The Cyrus Cylinder: a clay barrel written in lines of wedges */
export const cylinder = (): ReactNode => (
  <>
    <path d="M52 82Q46 101 52 120H148Q154 101 148 82Z" fill={A} />
    <ellipse cx="52" cy="101" rx="6" ry="19" fill={B} />
    <ellipse cx="148" cy="101" rx="6" ry="19" fill={B} />
    {range(5).map((i) => <path key={i} d={`M62 ${88 + i * 7}H138`} stroke={C} strokeWidth="2.6" strokeDasharray="1.8 2.2" />)}
    <path d="M82 70L100 56L118 70" fill="none" stroke={A} strokeWidth="2" />
    {steppedBand(142)}
    <path d={poly([[96, 130], [104, 130], [100, 124]])} fill={B} />
  </>
)
