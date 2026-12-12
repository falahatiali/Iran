/* Emblems of the dynasties between the caliphate and the Timurids: towers, domes, minarets and the objects of the age's learning. */
import type { ReactNode } from 'react'
import { A, B, C, crenels, polar, pt, range, star } from './draw'

/** an arcade of round arches on heavy piers (the Tarikhaneh mosque of Damghan) */
export const arcade = (): ReactNode => (
  <>
    <rect x="42" y="70" width="116" height="74" fill={A} />
    {range(4).map((i) => <path key={i} d={`M${53 + i * 26} 144V112A10 10 0 0 1 ${73 + i * 26} 112V144Z`} fill={C} />)}
    <rect x="42" y="60" width="116" height="10" fill={B} />
    <path d="M42 70H158" stroke={C} strokeWidth="1.4" />
    <path d="M36 144H164" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

/** a brick tower under a cone (Lajim) */
export const towerPlain = (): ReactNode => (
  <>
    <path d="M78 148L84 78H116L122 148Z" fill={A} />
    {[96, 114, 132].map((y) => <path key={y} d={`M${79 + (148 - y) * 0.04} ${y}H${121 - (148 - y) * 0.04}`} stroke={B} strokeWidth="3" />)}
    <path d="M80 78L100 38L120 78Z" fill={A} stroke={C} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M94 148V132Q100 125 106 132V148Z" fill={C} />
    <path d="M52 148H148" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

/** a fortress on a crag (Alamut, Shamiran) */
export const cragFort = (): ReactNode => (
  <>
    <path d="M36 150L62 108L78 118L100 74L120 106L136 98L164 150Z" fill={B} />
    <path d="M100 74L108 92L96 100L104 118L92 130L100 150H70L78 118Z" fill={A} opacity=".35" />
    <path d="M84 96V78H116V96Z" fill={A} />
    <path d={crenels(84, 116, 78, 4, 5)} fill={A} />
    <rect x="95" y="60" width="10" height="22" fill={A} />
    <path d={crenels(95, 105, 60, 2, 4)} fill={A} />
    <path d="M97 96V88Q100 84 103 88V96Z" fill={C} />
  </>
)

/** the tomb of Ismail the Samanid: a brick cube under a dome, woven brickwork, small domes at the corners */
export const mausoleum = (): ReactNode => (
  <>
    <path d="M100 44A30 30 0 0 1 130 76H70A30 30 0 0 1 100 44Z" fill={A} />
    {[64, 136].map((x) => <path key={x} d={`M${x - 7} 76A7 7 0 0 1 ${x + 7} 76Z`} fill={A} />)}
    <path d="M58 148L61 76H139L142 148Z" fill={A} />
    {range(14).map((i) => {
      const x = 62 + i * 6
      return <path key={i} d={`M${x} 88L${Math.min(x + 60, 138)} ${88 + Math.min(60, 138 - x)}`} stroke={C} strokeWidth="1.2" />
    })}
    <rect x="60" y="76" width="80" height="11" fill={B} />
    {range(10).map((i) => <path key={i} d={`M${63.5 + i * 7.5} 87V81.5Q${66 + i * 7.5} 78 ${68.5 + i * 7.5} 81.5V87Z`} fill={C} />)}
    <path d="M82 148V112Q100 90 118 112V148Z" fill={B} stroke={C} strokeWidth="1.4" />
    <path d="M88 148V116Q100 101 112 116V148Z" fill={C} />
    <path d="M44 149H156" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
  </>
)

/** two crossed swords: Tahir, «the one with two right hands» */
export const swords = (): ReactNode => (
  <>
    {[-42, 42].map((r) => (
      <g key={r} transform={`rotate(${r} 100 100)`}>
        <path d="M96 38L100 30L104 38V118H96Z" fill={A} />
        <path d="M100 38V118" stroke={B} strokeWidth="1.2" />
        <rect x="80" y="118" width="40" height="6" rx="3" fill={A} />
        <rect x="97" y="124" width="6" height="22" fill={B} />
        <circle cx="100" cy="150" r="5" fill={A} />
      </g>
    ))}
  </>
)

/** a coppersmith's pot with its handles and its band of ornament */
export const cauldron = (): ReactNode => (
  <>
    <path d="M52 90Q52 152 100 152Q148 152 148 90Z" fill={A} />
    <ellipse cx="100" cy="90" rx="48" ry="9" fill={B} />
    <ellipse cx="100" cy="90" rx="42" ry="6" fill={C} />
    <path d="M60 114Q100 126 140 114" fill="none" stroke={B} strokeWidth="2.4" />
    {range(9).map((i) => <circle key={i} cx={66 + i * 8.5} cy={122 + Math.sin((i / 8) * Math.PI) * 3.2} r="1.8" fill={C} />)}
    <circle cx="50" cy="98" r="7" fill="none" stroke={A} strokeWidth="3.4" />
    <circle cx="150" cy="98" r="7" fill="none" stroke={A} strokeWidth="3.4" />
    <path d="M70 150L64 160M130 150L136 160M100 153V162" stroke={A} strokeWidth="3.4" strokeLinecap="round" />
  </>
)

/** the forest and the sea of Tabaristan */
export const woodland = (): ReactNode => (
  <>
    {[[70, 118, 22], [100, 108, 30], [132, 118, 22]].map(([x, y, h]) => (
      <g key={x}>
        {[0, 1, 2].map((k) => <path key={k} d={`M${x} ${y - h + k * h * 0.34}L${x + 15 - k * 2} ${y - h * 0.3 + k * h * 0.34}H${x - 15 + k * 2}Z`} fill={A} />)}
        <rect x={x - 2} y={y + 6} width="4" height="12" fill={B} />
      </g>
    ))}
    {[128, 138, 148].map((y, i) => <path key={y} d={`M${44 + i * 4} ${y}q8-6 16 0t16 0t16 0t16 0t16 0t${i ? 8 : 0} 0`} fill="none" stroke={i ? B : A} strokeWidth="3" strokeLinecap="round" />)}
  </>
)

/** a city gate between two towers (Barda) */
export const archGate = (): ReactNode => (
  <>
    <rect x="46" y="76" width="108" height="72" fill={A} />
    <path d={crenels(46, 154, 76, 7, 8)} fill={A} />
    <rect x="46" y="62" width="26" height="14" fill={A} />
    <rect x="128" y="62" width="26" height="14" fill={A} />
    <path d="M80 148V108A20 20 0 0 1 120 108V148Z" fill={C} />
    <path d="M86 148V110A14 14 0 0 1 114 110V148Z" fill={B} />
    <path d="M100 96V148" stroke={C} strokeWidth="1.6" />
    <path d="M52 100H72M128 100H148M52 120H72M128 120H148" stroke={B} strokeWidth="2" />
  </>
)

/** the tomb tower: a tall brick shaft with ten flanges, bands of script and a cone (Gonbad-e Qabus, Mu'mine Khatun) */
export const towerFlanged = (): ReactNode => (
  <>
    <path d="M74 152L80 74H120L126 152Z" fill={A} />
    {[[81, 84.5], [90.5, 92.5], [100, 100], [109.5, 107.5], [119, 115.5]].map(([x0, x1]) => <path key={x0} d={`M${x0} 152L${x1} 74`} stroke={C} strokeWidth="1.5" />)}
    <path d="M76 140H124" stroke={B} strokeWidth="4" />
    <path d="M79.5 82H120.5" stroke={B} strokeWidth="4" />
    <path d="M77 74L100 30L123 74Z" fill={A} stroke={C} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M100 30V74" stroke={B} strokeWidth="1" />
    <path d="M95 152V136Q100 129 105 136V152Z" fill={C} />
    <path d="M46 152Q100 141 154 152" stroke={A} strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </>
)

/** a weir on a river: a wall pierced by arches, the water running below (Band-e Amir) */
export const arches = (): ReactNode => (
  <>
    <rect x="38" y="76" width="124" height="52" fill={A} />
    <rect x="38" y="68" width="124" height="8" fill={B} />
    {range(5).map((i) => <path key={i} d={`M${48 + i * 22} 128V108A7.5 7.5 0 0 1 ${63 + i * 22} 108V128Z`} fill={C} />)}
    {[138, 148].map((y, i) => <path key={y} d={`M${38 + i * 6} ${y}q9-6 18 0t18 0t18 0t18 0t18 0t${i ? 6 : 0} 0`} fill="none" stroke={A} strokeWidth="3" strokeLinecap="round" />)}
    <rect x="86" y="54" width="28" height="14" fill={A} />
    <path d="M86 54A14 8 0 0 1 114 54Z" fill={A} />
  </>
)

/** a great portal between two minarets (the Friday mosque of Yazd, the mosque of Manuchihr at Ani) */
export const portal = (): ReactNode => (
  <>
    <path d="M66 148V70H134V148Z" fill={A} />
    <path d="M80 148V98A20 20 0 0 1 120 98V148Z" fill={C} />
    <path d="M87 148V100A13 13 0 0 1 113 100V148Z" fill={B} />
    <path d="M66 70H134" stroke={B} strokeWidth="3" />
    <path d="M70 80H130" stroke={C} strokeWidth="1.4" strokeDasharray="3 2.4" />
    {[52, 148].map((x) => (
      <g key={x}>
        <rect x={x - 6} y="62" width="12" height="86" fill={A} />
        <path d={`M${x - 8} 62H${x + 8}L${x + 5} 52H${x - 5}Z`} fill={B} />
        <path d={`M${x - 5} 52Q${x} 40 ${x + 5} 52Z`} fill={A} />
        <path d={`M${x - 6} 90H${x + 6}M${x - 6} 118H${x + 6}`} stroke={C} strokeWidth="1.6" />
      </g>
    ))}
    <path d="M38 148H162" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
  </>
)

/** an unrolled scroll of verse (Qatran) */
export const scroll = (): ReactNode => (
  <>
    <rect x="58" y="62" width="84" height="76" fill={A} />
    <ellipse cx="58" cy="100" rx="9" ry="42" fill={B} />
    <ellipse cx="58" cy="100" rx="4" ry="38" fill={C} />
    <ellipse cx="142" cy="100" rx="9" ry="42" fill={B} />
    <ellipse cx="142" cy="100" rx="4" ry="38" fill={C} />
    {range(6).map((i) => <path key={i} d={`M72 ${76 + i * 10}H${i % 2 ? 126 : 128}M${i % 2 ? 106 : 112} ${76 + i * 10}`} stroke={C} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="7 3" />)}
  </>
)

export const minaretStar = (): ReactNode => {
  /** a tier whose two sides are zigzags: the section of the tower is a star */
  const tier = (y0: number, y1: number, w: number, fill: string) => {
    const teeth = 3
    const dy = (y0 - y1) / teeth
    const left = range(teeth).flatMap((k) => [`L${100 - w - 5} ${y0 - dy * (k + 0.5)}`, `L${100 - w} ${y0 - dy * (k + 1)}`])
    const right = range(teeth).flatMap((k) => [`L${100 + w + 5} ${y1 + dy * (k + 0.5)}`, `L${100 + w} ${y1 + dy * (k + 1)}`])
    return <path d={`M${100 - w} ${y0}${left.join('')}H${100 + w}${right.join('')}Z`} fill={fill} />
  }
  return (
    <>
      {tier(150, 118, 26, A)}
      {tier(118, 92, 20, B)}
      {tier(92, 70, 15, A)}
      <rect x="88" y="48" width="24" height="22" fill={B} />
      <path d="M86 48H114L108 40H92Z" fill={A} />
      <path d="M92 40Q100 22 108 40Z" fill={A} />
      <path d="M44 150H156" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
    </>
  )
}

/** an astrolabe: the instrument of al-Biruni */
export const astrolabe = (): ReactNode => (
  <>
    <circle cx="100" cy="52" r="8" fill="none" stroke={A} strokeWidth="4" />
    <path d="M92 58H108L104 66H96Z" fill={A} />
    <circle cx="100" cy="108" r="46" fill={A} />
    <circle cx="100" cy="108" r="39" fill={C} />
    {range(36).map((i) => <path key={i} d={`M${pt(polar(39, i * 10, 100, 108))}L${pt(polar(i % 3 ? 42 : 45, i * 10, 100, 108))}`} stroke={B} strokeWidth="1.4" />)}
    <circle cx="100" cy="108" r="24" fill="none" stroke={A} strokeWidth="1.4" />
    <circle cx="100" cy="98" r="30" fill="none" stroke={B} strokeWidth="1.4" />
    <path d="M61 108H139M100 69V147" stroke={A} strokeWidth="1.4" />
    <path d="M76 84L124 132M124 84L76 132" stroke={B} strokeWidth="1" />
    {[[100, 72], [132, 98], [84, 128], [118, 120]].map(([x, y]) => <path key={x} d={star(4, 6, 1.8, x, y)} fill={A} />)}
    <path d="M70 140L130 76" stroke={A} strokeWidth="3" strokeLinecap="round" />
    <circle cx="100" cy="108" r="3.4" fill={A} />
  </>
)

/** a book: the «دانشنامهٔ علایی» of Ibn Sina */
export const book = (): ReactNode => (
  <>
    <path d="M100 66Q76 54 44 62V136Q76 128 100 140Z" fill={A} />
    <path d="M100 66Q124 54 156 62V136Q124 128 100 140Z" fill={B} />
    <path d="M100 66V140" stroke={C} strokeWidth="2.4" />
    {range(5).map((i) => <path key={i} d={`M54 ${76 + i * 10}Q76 ${70 + i * 10} 92 ${80 + i * 10}`} stroke={C} strokeWidth="2.2" strokeLinecap="round" fill="none" />)}
    {range(5).map((i) => <path key={i} d={`M108 ${80 + i * 10}Q124 ${70 + i * 10} 146 ${76 + i * 10}`} stroke={C} strokeWidth="2.2" strokeLinecap="round" fill="none" />)}
    <path d="M44 144Q76 136 100 148Q124 136 156 144" fill="none" stroke={A} strokeWidth="3" strokeLinecap="round" />
    <path d={star(8, 10, 4, 100, 46)} fill={A} />
  </>
)

/** a ribbed dome on an arcaded drum (the dome of Nizam al-Mulk) */
export const domeDrum = (): ReactNode => (
  <>
    <path d="M56 70A44 44 0 0 1 144 70Z" fill={A} />
    {[-30, -15, 0, 15, 30].map((x) => <path key={x} d={`M${100 + x * 0.1} 26Q${100 + x * 1.9} 48 ${100 + x * 2.1} 70`} stroke={C} strokeWidth="1.2" fill="none" />)}
    <rect x="52" y="70" width="96" height="14" fill={B} />
    <rect x="58" y="84" width="84" height="46" fill={A} />
    {range(5).map((i) => <path key={i} d={`M${66 + i * 17} 130V108A5 5 0 0 1 ${76 + i * 17} 108V130Z`} fill={C} />)}
    <path d="M100 26V16M95 20H105" stroke={A} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M46 130H154" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

/** a conical dome on a square tomb (Il-Arslan at Kunya-Urgench) */
export const coneDome = (): ReactNode => (
  <>
    <path d="M100 26L128 96H72Z" fill={A} />
    {range(6).map((i) => <path key={i} d={`M100 28L${74 + i * 10.4} 96`} stroke={C} strokeWidth="1.3" />)}
    <rect x="68" y="96" width="64" height="10" fill={B} />
    <rect x="58" y="106" width="84" height="42" fill={A} />
    <path d="M90 148V124A10 10 0 0 1 110 124V148Z" fill={C} />
    <path d="M62 114H86M114 114H138" stroke={B} strokeWidth="2" strokeDasharray="3 2" />
    <path d="M46 148H154" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

/** the rose of the «گلستان» */
export const rose = (): ReactNode => (
  <>
    <path d="M100 100Q104 130 98 156" stroke={A} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    <path d="M100 134Q122 120 134 126Q118 144 100 134Z" fill={B} />
    <path d="M99 144Q80 130 66 134Q82 152 99 144Z" fill={B} />
    {range(5).map((i) => {
      const [x, y] = polar(22, i * 72 - 90, 100, 76)
      return <circle key={i} cx={x} cy={y} r="19" fill={A} stroke={C} strokeWidth="1.6" />
    })}
    <circle cx="100" cy="76" r="15" fill={B} stroke={C} strokeWidth="1.4" />
    <path d="M100 76m-4 0a4 4 0 1 1 4 4a8 8 0 1 1-8-8a12 12 0 1 1 12 12" fill="none" stroke={C} strokeWidth="1.5" strokeLinecap="round" />
  </>
)

/** the minaret of Jam: three tapering tiers, balconies, a lantern on top */
export const minaretTall = (): ReactNode => (
  <>
    <path d="M70 150L76 118H124L130 150Z" fill={A} />
    <path d="M78 118L82 84H118L122 118Z" fill={B} />
    <path d="M84 84L87 56H113L116 84Z" fill={A} />
    <path d="M89 56L91 40H109L111 56Z" fill={B} />
    {[118, 84, 56].map((y, i) => <path key={y} d={`M${72 + i * 7} ${y}H${128 - i * 7}`} stroke={A} strokeWidth="5" strokeLinecap="round" />)}
    {range(4).map((i) => <path key={i} d={`M${74 + i * 1} ${128 + i * 5}H${126 - i * 1}`} stroke={C} strokeWidth="1.6" strokeDasharray="2.4 1.8" />)}
    <path d="M91 40Q100 24 109 40Z" fill={A} />
    <path d="M100 24V16" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M52 150H148" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

/** a crown: for the woman who ruled Kerman */
export const crown = (): ReactNode => (
  <>
    <path d="M52 126L46 78L76 102L100 62L124 102L154 78L148 126Z" fill={A} />
    <rect x="52" y="126" width="96" height="14" fill={B} />
    {[46, 154].map((x) => <circle key={x} cx={x} cy="74" r="6" fill={A} />)}
    <circle cx="100" cy="56" r="6.5" fill={A} />
    {range(5).map((i) => <circle key={i} cx={66 + i * 17} cy="133" r="3.4" fill={C} />)}
    <path d="M64 116L86 100M136 116L114 100M100 118V82" stroke={C} strokeWidth="1.4" />
    <path d="M50 148H150" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
  </>
)

export const reedPen = (): ReactNode => (
  <>
    <path d="M146 40L156 50L100 108L88 98Z" fill={A} />
    <path d="M88 98L100 108L74 132L70 120Z" fill={B} />
    <path d="M74 132L70 120L76 124Z" fill={C} />
    <path d="M70 120L74 132" stroke={C} strokeWidth="1.2" />
    <path d="M146 40L156 50" stroke={B} strokeWidth="2.6" />
    <path d="M88 98L96 106" stroke={C} strokeWidth="1.4" />
    <rect x="44" y="130" width="22" height="20" rx="3" fill={A} />
    <rect x="48" y="124" width="14" height="8" rx="2" fill={B} />
    <path d="M70 146Q90 136 106 146T140 146" fill="none" stroke={A} strokeWidth="3.4" strokeLinecap="round" />
  </>
)

/** a book with a reed pen laid across it: Ferdowsi and his Shahnameh */
export const bookPen = (): ReactNode => (
  <>
    <path d="M100 82Q78 72 48 78V140Q78 134 100 146Z" fill={A} />
    <path d="M100 82Q122 72 152 78V140Q122 134 100 146Z" fill={B} />
    <path d="M100 82V146" stroke={C} strokeWidth="2.4" />
    {range(4).map((i) => <path key={i} d={`M58 ${92 + i * 10}Q78 ${88 + i * 10} 92 ${98 + i * 10}`} stroke={C} strokeWidth="2" strokeLinecap="round" fill="none" />)}
    {range(4).map((i) => <path key={i} d={`M108 ${98 + i * 10}Q122 ${88 + i * 10} 142 ${92 + i * 10}`} stroke={C} strokeWidth="2" strokeLinecap="round" fill="none" />)}
    <path d="M142 34L152 44L104 98L94 90Z" fill={A} stroke={C} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M94 90L104 98L98 106L92 100Z" fill={B} />
    <path d={star(8, 9, 3.6, 70, 52)} fill={A} />
  </>
)

/** a castle on a hill, two towers and a gate wall (Shamiran) */
export const castleHill = (): ReactNode => (
  <>
    <path d="M30 152Q60 112 100 106Q140 112 170 152Z" fill={B} />
    <path d="M62 112V84H84V112Z M116 112V78H138V112Z" fill={A} />
    <path d={crenels(62, 84, 84, 3, 6)} fill={A} />
    <path d={crenels(116, 138, 78, 3, 6)} fill={A} />
    <rect x="84" y="94" width="32" height="18" fill={A} />
    <path d="M94 112V104A6 6 0 0 1 106 104V112Z" fill={C} />
    <path d="M68 100V92Q73 88 78 92V100Z M122 94V86Q127 82 132 86V94Z" fill={C} />
    <path d="M100 106V62" stroke={A} strokeWidth="2.4" />
    <path d="M100 62H116L108 69L116 76H100Z" fill={A} />
    <path d="M30 152H170" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

/** a slender brick minaret on a plinth (Khosrowgerd) */
export const minaret = (): ReactNode => (
  <>
    <rect x="80" y="136" width="40" height="12" fill={B} />
    <path d="M86 136L90 52H110L114 136Z" fill={A} />
    {[68, 88, 108, 124].map((y) => <path key={y} d={`M${88 + (y - 52) * 0.04} ${y}H${112 - (y - 52) * 0.04}`} stroke={C} strokeWidth="3" strokeDasharray="3 2" />)}
    <path d="M82 52H118V44H82Z" fill={B} />
    <path d="M90 44V32H110V44Z" fill={A} />
    <path d="M90 32Q100 18 110 32Z" fill={B} />
    <path d="M100 18V10" stroke={A} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M44 148H156" stroke={A} strokeWidth="3" strokeLinecap="round" />
  </>
)

