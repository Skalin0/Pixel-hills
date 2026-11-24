import { MouseEvent, ReactNode } from 'react'
import { mulberry32 } from '../../../data/biology/random'
import { smoothClosedPath, smoothOpenPath } from '../shared/motion'
import type { CellKind, PartId } from './organelles'

type Pt = [number, number]

const W = 420
const H = 300

function blob(cx: number, cy: number, rx: number, ry: number, n: number, wobble: (a: number) => number): string {
  const points: Pt[] = []
  for (let k = 0; k < n; k += 1) {
    const a = (k / n) * Math.PI * 2
    const f = wobble(a)
    points.push([cx + rx * f * Math.cos(a), cy + ry * f * Math.sin(a)])
  }
  return smoothClosedPath(points)
}

/** Points along an arc (degrees, SVG y-down), with an optional ripple so membranes look folded. */
function arcPoints(cx: number, cy: number, r: number, from: number, to: number, steps: number, ripple = 0, waves = 5): Pt[] {
  const points: Pt[] = []
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const a = ((from + (to - from) * t) * Math.PI) / 180
    const rr = r + ripple * Math.sin(t * Math.PI * 2 * waves)
    points.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)])
  }
  return points
}

function scatter(seed: number, count: number, box: [number, number, number, number], accept: (x: number, y: number) => boolean): Pt[] {
  const random = mulberry32(seed)
  const points: Pt[] = []
  let guard = 0
  while (points.length < count && guard < count * 60) {
    guard += 1
    const x = box[0] + (box[2] - box[0]) * random()
    const y = box[1] + (box[3] - box[1]) * random()
    if (!accept(x, y)) continue
    if (points.some(([px, py]) => Math.hypot(px - x, py - y) < 9)) continue
    points.push([x, y])
  }
  return points
}

function cristae(rx: number, ry: number): string {
  const points: Pt[] = []
  const steps = Math.max(4, Math.round((rx * 2 - 10) / 5))
  for (let i = 0; i <= steps; i += 1) {
    const x = -rx + 6 + ((rx * 2 - 12) * i) / steps
    const edge = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) - 2.5
    points.push([x, i % 2 === 0 ? -edge : edge])
  }
  return smoothOpenPath(points)
}

// ---------- Animal cell geometry ----------

const ANIMAL_OUTLINE = blob(210, 150, 172, 126, 18, (a) => 1 + 0.045 * Math.sin(3 * a + 0.6) + 0.03 * Math.cos(5 * a + 1.1))
const insideAnimal = (x: number, y: number) => ((x - 210) / 158) ** 2 + ((y - 150) / 112) ** 2 < 1
const ANIMAL_NUCLEUS: Pt = [196, 150]
const ANIMAL_ROUGH = [62, 72, 82].map((r, i) => arcPoints(ANIMAL_NUCLEUS[0], ANIMAL_NUCLEUS[1], r, 140 - i * 4, 262 + i * 3, 28, 2.4, 6))
const ANIMAL_SMOOTH = [
  arcPoints(ANIMAL_NUCLEUS[0], ANIMAL_NUCLEUS[1], 64, 22, 82, 14, 4, 3),
  arcPoints(ANIMAL_NUCLEUS[0], ANIMAL_NUCLEUS[1], 76, 18, 76, 14, 4, 3),
  arcPoints(ANIMAL_NUCLEUS[0], ANIMAL_NUCLEUS[1], 88, 28, 70, 10, 3, 2),
]
const ANIMAL_RIBOSOMES = scatter(11, 34, [52, 30, 372, 272], (x, y) => {
  if (!insideAnimal(x, y)) return false
  const d = Math.hypot(x - ANIMAL_NUCLEUS[0], y - ANIMAL_NUCLEUS[1])
  if (d < 98) return false
  if (Math.hypot(x - 300, y - 96) < 40) return false
  return true
})
const ANIMAL_MITO: Array<[number, number, number]> = [
  [104, 112, 32],
  [122, 214, -28],
  [296, 214, 30],
  [338, 140, 84],
]
const ANIMAL_LYSO: Pt[] = [
  [252, 252],
  [76, 160],
  [344, 192],
]

// ---------- Plant cell geometry ----------

const PLANT_VACUOLE = blob(240, 150, 116, 90, 14, (a) => 1 + 0.04 * Math.sin(2 * a + 0.4) + 0.03 * Math.sin(5 * a))
const PLANT_NUCLEUS: Pt = [76, 150]
const insideVacuole = (x: number, y: number) => ((x - 240) / 124) ** 2 + ((y - 150) / 98) ** 2 < 1
const PLANT_CHLORO: Array<[number, number, number]> = [
  [146, 44, 0],
  [206, 42, 4],
  [266, 42, -3],
  [326, 45, 6],
  [152, 257, 2],
  [216, 258, -4],
  [282, 257, 3],
  [372, 98, 88],
  [372, 202, 92],
  [62, 250, 10],
]
const PLANT_RIBOSOMES = scatter(23, 26, [34, 32, 388, 268], (x, y) => {
  if (insideVacuole(x, y)) return false
  if (Math.hypot(x - PLANT_NUCLEUS[0], y - PLANT_NUCLEUS[1]) < 56) return false
  if (PLANT_CHLORO.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 20)) return false
  return true
})
const PLANT_ROUGH = [42, 50].map((r) => arcPoints(PLANT_NUCLEUS[0], PLANT_NUCLEUS[1], r, 200, 320, 16, 1.8, 4))
const PLANT_SMOOTH = [44, 53].map((r) => arcPoints(PLANT_NUCLEUS[0], PLANT_NUCLEUS[1], r, 40, 140, 14, 3, 3))

// ---------- Bacterium geometry ----------

function capsule(x0: number, y0: number, x1: number, y1: number): string {
  const r = (y1 - y0) / 2
  return `M${x0 + r} ${y0} H${x1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} H${x0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`
}

const BACT_WALL = capsule(44, 86, 330, 214)
const BACT_MEMBRANE = capsule(54, 96, 320, 204)
const BACT_DNA = blob(184, 150, 66, 30, 40, (a) => 1 + 0.22 * Math.sin(7 * a) + 0.14 * Math.sin(11 * a + 1))
const BACT_DNA_2 = blob(188, 148, 54, 24, 32, (a) => 1 + 0.25 * Math.sin(6 * a + 2) + 0.12 * Math.cos(9 * a))
const insideBact = (x: number, y: number) => {
  const r = 54
  const cx = Math.min(Math.max(x, 54 + r), 320 - r)
  return Math.hypot(x - cx, y - 150) < r - 6
}
const BACT_RIBOSOMES = scatter(37, 30, [58, 100, 318, 200], (x, y) => insideBact(x, y) && ((x - 184) / 80) ** 2 + ((y - 150) / 40) ** 2 > 1)
const BACT_PLASMIDS: Array<[number, number, number]> = [
  [96, 124, 9],
  [282, 178, 8],
  [270, 118, 7],
]
const FLAGELLUM = (() => {
  const points: Pt[] = []
  for (let i = 0; i <= 30; i += 1) {
    const x = 328 + i * 3
    points.push([x, 150 + Math.sin(i / 3.2) * 13 * Math.min(1, i / 6)])
  }
  return smoothOpenPath(points)
})()

/** Where each part's label points, per cell. */
const ANCHOR: Record<CellKind, Partial<Record<PartId, Pt>>> = {
  animal: {
    membrane: [378, 128],
    cytoplasm: [150, 262],
    nucleus: [184, 172],
    nucleolus: [206, 144],
    nuclearMembrane: [242, 150],
    mitochondria: [296, 214],
    ribosomes: ANIMAL_RIBOSOMES[0],
    roughER: ANIMAL_ROUGH[2][8],
    smoothER: ANIMAL_SMOOTH[1][7],
    golgi: [300, 92],
    lysosomes: [252, 252],
    centrioles: [276, 138],
  },
  plant: {
    cellWall: [404, 150],
    membrane: [30, 100],
    cytoplasm: [112, 262],
    vacuole: [240, 150],
    chloroplasts: [206, 42],
    nucleus: [70, 160],
    nucleolus: [82, 144],
    nuclearMembrane: [104, 150],
    mitochondria: [372, 150],
    ribosomes: PLANT_RIBOSOMES[0],
    roughER: PLANT_ROUGH[1][8],
    smoothER: PLANT_SMOOTH[1][7],
    golgi: [82, 66],
  },
  bacterium: {
    cellWall: [190, 88],
    membrane: [190, 202],
    cytoplasm: [104, 168],
    ribosomes: BACT_RIBOSOMES[0],
    circularDNA: [184, 150],
    plasmids: [96, 124],
    flagellum: [392, 150],
  },
}

export interface Feedback {
  part: PartId
  ok: boolean
}

interface DiagramProps {
  kind: CellKind
  selected: PartId | null
  feedback: Feedback | null
  ariaLabel: string
  shortName: (part: PartId) => string
  onPick: (part: PartId) => void
}

export default function CellDiagram({ kind, selected, feedback, ariaLabel, shortName, onPick }: DiagramProps) {
  const part = (id: PartId, children: ReactNode, extra = '') => {
    const classes = ['cell-part', `cell-p-${id}`, extra]
    if (selected === id) classes.push('is-on')
    if (feedback?.part === id) classes.push(feedback.ok ? 'is-right' : 'is-wrong')
    return (
      <g
        key={id}
        className={classes.filter(Boolean).join(' ')}
        onClick={(event: MouseEvent) => {
          event.stopPropagation()
          onPick(id)
        }}
      >
        {children}
      </g>
    )
  }

  const shown = feedback?.part ?? selected
  const anchor = shown ? ANCHOR[kind][shown] : undefined

  return (
    <svg
      className={`cell-svg${selected || feedback ? ' has-pick' : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <radialGradient id="cell-cyto-animal" cx="45%" cy="42%" r="70%">
          <stop offset="0%" stopColor="#fff4ea" />
          <stop offset="70%" stopColor="#fbd9c2" />
          <stop offset="100%" stopColor="#f1b99b" />
        </radialGradient>
        <radialGradient id="cell-cyto-plant" cx="50%" cy="50%" r="75%">
          <stop offset="0%" stopColor="#f3fbe8" />
          <stop offset="100%" stopColor="#d6efc0" />
        </radialGradient>
        <radialGradient id="cell-cyto-bact" cx="45%" cy="40%" r="75%">
          <stop offset="0%" stopColor="#fff6ec" />
          <stop offset="100%" stopColor="#f3cfb0" />
        </radialGradient>
        <radialGradient id="cell-nucleus-fill" cx="40%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#f3efff" />
          <stop offset="100%" stopColor="#b9a6f7" />
        </radialGradient>
        <linearGradient id="cell-vacuole-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f4ff" />
          <stop offset="100%" stopColor="#9fd5f5" />
        </linearGradient>
        <linearGradient id="cell-wall-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#bef264" />
          <stop offset="100%" stopColor="#65a30d" />
        </linearGradient>
      </defs>

      {kind === 'animal' && (
        <>
          {part('cytoplasm', <path d={ANIMAL_OUTLINE} fill="url(#cell-cyto-animal)" />, 'cell-flat')}
          {part(
            'ribosomes',
            ANIMAL_RIBOSOMES.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={7} className="cell-hit" />
                <circle cx={x} cy={y} r={2.2} fill="#1e3a8a" />
              </g>
            )),
          )}
          {part(
            'smoothER',
            ANIMAL_SMOOTH.map((points, i) => (
              <g key={i}>
                <path d={smoothOpenPath(points)} className="cell-tube-under" stroke="#0f766e" />
                <path d={smoothOpenPath(points)} className="cell-tube" stroke="#5eead4" />
              </g>
            )),
          )}
          {part(
            'roughER',
            ANIMAL_ROUGH.map((points, i) => (
              <g key={i}>
                <path d={smoothOpenPath(points)} className="cell-tube-under" stroke="#1d4ed8" />
                <path d={smoothOpenPath(points)} className="cell-tube" stroke="#93c5fd" />
                {points.filter((_, k) => k % 2 === 0).map(([x, y], k) => {
                  const dx = x - ANIMAL_NUCLEUS[0]
                  const dy = y - ANIMAL_NUCLEUS[1]
                  const d = Math.hypot(dx, dy)
                  const s = k % 2 === 0 ? 5 : -5
                  return <circle key={k} cx={x + (dx / d) * s} cy={y + (dy / d) * s} r={1.7} fill="#1e3a8a" />
                })}
              </g>
            )),
          )}
          {part('golgi', <Golgi x={300} y={94} rotate={-22} scale={1} />)}
          {part(
            'mitochondria',
            ANIMAL_MITO.map(([x, y, r], i) => <Mitochondrion key={i} x={x} y={y} rotate={r} rx={23} ry={10.5} />),
          )}
          {part(
            'lysosomes',
            ANIMAL_LYSO.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={11} className="cell-hit" />
                <circle cx={x} cy={y} r={8.5} fill="#86efac" stroke="#15803d" strokeWidth={2} />
                <circle cx={x - 2.5} cy={y - 1.5} r={1.3} fill="#166534" />
                <circle cx={x + 2.6} cy={y + 0.5} r={1.3} fill="#166534" />
                <circle cx={x - 0.4} cy={y + 3} r={1.3} fill="#166534" />
              </g>
            )),
          )}
          {part(
            'centrioles',
            <g transform="translate(276 138)">
              <rect x={-14} y={-14} width={28} height={28} className="cell-hit" />
              <rect x={-11} y={-4} width={18} height={8} rx={2} fill="#fbbf24" stroke="#92400e" strokeWidth={1.4} />
              {[-7, -2, 3].map((x) => (
                <line key={x} x1={x} y1={-3} x2={x} y2={3} stroke="#92400e" strokeWidth={1} />
              ))}
              <rect x={5} y={-1} width={8} height={18} rx={2} fill="#fbbf24" stroke="#92400e" strokeWidth={1.4} />
              {[3, 8, 13].map((y) => (
                <line key={y} x1={6} y1={y} x2={12} y2={y} stroke="#92400e" strokeWidth={1} />
              ))}
            </g>,
          )}
          <Nucleus x={ANIMAL_NUCLEUS[0]} y={ANIMAL_NUCLEUS[1]} r={48} part={part} />
          {part(
            'membrane',
            <>
              <path d={ANIMAL_OUTLINE} className="cell-membrane-hit" />
              <path d={ANIMAL_OUTLINE} fill="none" stroke="#db2777" strokeWidth={6} />
              <path d={ANIMAL_OUTLINE} fill="none" stroke="#fbcfe8" strokeWidth={1.6} />
            </>,
          )}
        </>
      )}

      {kind === 'plant' && (
        <>
          {part(
            'cellWall',
            <>
              <path
                d="M14 34 Q14 14 34 14 H386 Q406 14 406 34 V266 Q406 286 386 286 H34 Q14 286 14 266 Z M27 41 Q27 27 41 27 H379 Q393 27 393 41 V259 Q393 273 379 273 H41 Q27 273 27 259 Z"
                fill="url(#cell-wall-fill)"
                fillRule="evenodd"
                stroke="#3f6212"
                strokeWidth={1.5}
              />
              {Array.from({ length: 26 }, (_, i) => {
                const t = i / 26
                const x = 24 + t * 372
                return <line key={i} x1={x} y1={17} x2={x + 7} y2={25} stroke="#4d7c0f" strokeWidth={1} opacity={0.6} />
              })}
              {Array.from({ length: 26 }, (_, i) => {
                const x = 24 + (i / 26) * 372
                return <line key={`b${i}`} x1={x} y1={276} x2={x + 7} y2={284} stroke="#4d7c0f" strokeWidth={1} opacity={0.6} />
              })}
            </>,
          )}
          {part('cytoplasm', <rect x={30} y={30} width={360} height={240} rx={12} fill="url(#cell-cyto-plant)" />, 'cell-flat')}
          {part(
            'vacuole',
            <>
              <path d={PLANT_VACUOLE} fill="url(#cell-vacuole-fill)" stroke="#0369a1" strokeWidth={2.2} />
              <path d="M170 92 Q205 74 250 76" fill="none" stroke="#ffffff" strokeOpacity={0.7} strokeWidth={4} strokeLinecap="round" />
            </>,
          )}
          {part(
            'ribosomes',
            PLANT_RIBOSOMES.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={6} className="cell-hit" />
                <circle cx={x} cy={y} r={2} fill="#1e3a8a" />
              </g>
            )),
          )}
          {part(
            'smoothER',
            PLANT_SMOOTH.map((points, i) => (
              <g key={i}>
                <path d={smoothOpenPath(points)} className="cell-tube-under" stroke="#0f766e" />
                <path d={smoothOpenPath(points)} className="cell-tube" stroke="#5eead4" />
              </g>
            )),
          )}
          {part(
            'roughER',
            PLANT_ROUGH.map((points, i) => (
              <g key={i}>
                <path d={smoothOpenPath(points)} className="cell-tube-under" stroke="#1d4ed8" />
                <path d={smoothOpenPath(points)} className="cell-tube" stroke="#93c5fd" />
                {points.map(([x, y], k) => {
                  const dx = x - PLANT_NUCLEUS[0]
                  const dy = y - PLANT_NUCLEUS[1]
                  const d = Math.hypot(dx, dy)
                  const s = k % 2 === 0 ? 4.6 : -4.6
                  return <circle key={k} cx={x + (dx / d) * s} cy={y + (dy / d) * s} r={1.5} fill="#1e3a8a" />
                })}
              </g>
            )),
          )}
          {part('golgi', <Golgi x={82} y={68} rotate={-8} scale={0.72} />)}
          {part(
            'mitochondria',
            [
              [372, 150, 90],
              [112, 232, -18],
            ].map(([x, y, r], i) => <Mitochondrion key={i} x={x} y={y} rotate={r} rx={17} ry={8} />),
          )}
          {part(
            'chloroplasts',
            PLANT_CHLORO.map(([x, y, r], i) => <Chloroplast key={i} x={x} y={y} rotate={r} />),
          )}
          <Nucleus x={PLANT_NUCLEUS[0]} y={PLANT_NUCLEUS[1]} r={32} part={part} />
          {part(
            'membrane',
            <>
              <rect x={30} y={30} width={360} height={240} rx={12} className="cell-membrane-hit" />
              <rect x={30} y={30} width={360} height={240} rx={12} fill="none" stroke="#db2777" strokeWidth={3} />
            </>,
          )}
        </>
      )}

      {kind === 'bacterium' && (
        <>
          {part(
            'flagellum',
            <>
              <path d={FLAGELLUM} className="cell-membrane-hit" />
              <path d={FLAGELLUM} fill="none" stroke="#92400e" strokeWidth={5} strokeLinecap="round" />
              <path d={FLAGELLUM} fill="none" stroke="#fbbf24" strokeWidth={2.6} strokeLinecap="round" />
            </>,
          )}
          {part(
            'cellWall',
            <>
              <path d={BACT_WALL} className="cell-membrane-hit" />
              <path d={BACT_WALL} fill="none" stroke="#4d7c0f" strokeWidth={12} />
              <path d={BACT_WALL} fill="none" stroke="#a3e635" strokeWidth={7} />
            </>,
          )}
          {part('cytoplasm', <path d={BACT_MEMBRANE} fill="url(#cell-cyto-bact)" />, 'cell-flat')}
          {part(
            'ribosomes',
            BACT_RIBOSOMES.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={6} className="cell-hit" />
                <circle cx={x} cy={y} r={2} fill="#1e3a8a" />
              </g>
            )),
          )}
          {part(
            'circularDNA',
            <>
              <ellipse cx={184} cy={150} rx={78} ry={38} className="cell-hit" />
              <path d={BACT_DNA} fill="none" stroke="#7e22ce" strokeWidth={2.4} />
              <path d={BACT_DNA_2} fill="none" stroke="#a855f7" strokeWidth={1.8} />
            </>,
          )}
          {part(
            'plasmids',
            BACT_PLASMIDS.map(([x, y, r], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={r + 6} className="cell-hit" />
                <circle cx={x} cy={y} r={r} fill="none" stroke="#c026d3" strokeWidth={2.6} />
              </g>
            )),
          )}
          {part(
            'membrane',
            <>
              <path d={BACT_MEMBRANE} className="cell-membrane-hit cell-thin-hit" />
              <path d={BACT_MEMBRANE} fill="none" stroke="#db2777" strokeWidth={2.6} />
            </>,
          )}
        </>
      )}

      {anchor && shown && <Label at={anchor} text={shortName(shown)} tone={feedback ? (feedback.ok ? 'right' : 'wrong') : 'pick'} />}
    </svg>
  )
}

function Nucleus({ x, y, r, part }: { x: number; y: number; r: number; part: (id: PartId, children: ReactNode, extra?: string) => ReactNode }) {
  const chromatin = [0, 1, 2, 3].map((i) => {
    const points = arcPoints(x, y, r * (0.45 + i * 0.1), i * 80, i * 80 + 120, 8, r * 0.06, 2)
    return smoothOpenPath(points)
  })
  return (
    <>
      {part(
        'nucleus',
        <>
          <circle cx={x} cy={y} r={r} fill="url(#cell-nucleus-fill)" />
          {chromatin.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#8b5cf6" strokeOpacity={0.55} strokeWidth={1.4} />
          ))}
        </>,
      )}
      {part(
        'nuclearMembrane',
        <>
          <circle cx={x} cy={y} r={r} className="cell-ring-hit" />
          <circle cx={x} cy={y} r={r} fill="none" stroke="#5b21b6" strokeWidth={3} strokeDasharray="16 3.5" />
          <circle cx={x} cy={y} r={r - 4} fill="none" stroke="#7c3aed" strokeWidth={1.4} strokeDasharray="16 3.5" />
        </>,
      )}
      {part(
        'nucleolus',
        <>
          <circle cx={x + r * 0.2} cy={y - r * 0.15} r={r * 0.36} className="cell-hit" />
          <circle cx={x + r * 0.2} cy={y - r * 0.15} r={r * 0.27} fill="#4c1d95" />
          <circle cx={x + r * 0.13} cy={y - r * 0.22} r={r * 0.08} fill="#a78bfa" opacity={0.7} />
        </>,
      )}
    </>
  )
}

function Mitochondrion({ x, y, rotate, rx, ry }: { x: number; y: number; rotate: number; rx: number; ry: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <ellipse rx={rx + 3} ry={ry + 3} className="cell-hit" />
      <ellipse rx={rx} ry={ry} fill="#fdba74" stroke="#c2410c" strokeWidth={2} />
      <path d={cristae(rx, ry)} fill="none" stroke="#9a3412" strokeWidth={1.6} strokeLinejoin="round" />
    </g>
  )
}

function Golgi({ x, y, rotate, scale }: { x: number; y: number; rotate: number; scale: number }) {
  const widths = [40, 50, 56, 50, 40]
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <rect x={-38} y={-30} width={76} height={58} className="cell-hit" />
      {widths.map((w, i) => {
        const yy = -16 + i * 8
        const d = `M${-w / 2} ${yy + 5} Q0 ${yy - 7} ${w / 2} ${yy + 5}`
        return (
          <g key={i}>
            <path d={d} fill="none" stroke="#a16207" strokeWidth={7.5} strokeLinecap="round" />
            <path d={d} fill="none" stroke="#fde047" strokeWidth={4.5} strokeLinecap="round" />
          </g>
        )
      })}
      {[
        [-31, -6, 3.6],
        [32, -3, 3.4],
        [-26, 18, 3],
        [30, 20, 3.8],
      ].map(([vx, vy, r], i) => (
        <circle key={i} cx={vx} cy={vy} r={r} fill="#fde047" stroke="#a16207" strokeWidth={1.4} />
      ))}
    </g>
  )
}

function Chloroplast({ x, y, rotate }: { x: number; y: number; rotate: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <ellipse rx={22} ry={11} className="cell-hit" />
      <ellipse rx={19} ry={8.5} fill="#4ade80" stroke="#166534" strokeWidth={1.8} />
      <line x1={-14} y1={0} x2={14} y2={0} stroke="#166534" strokeWidth={0.9} />
      {[-9, 0, 9].map((gx) => (
        <g key={gx}>
          <rect x={gx - 2.6} y={-4.6} width={5.2} height={9.2} rx={1} fill="#15803d" />
          <line x1={gx - 2.6} y1={-1.5} x2={gx + 2.6} y2={-1.5} stroke="#86efac" strokeWidth={0.7} />
          <line x1={gx - 2.6} y1={1.5} x2={gx + 2.6} y2={1.5} stroke="#86efac" strokeWidth={0.7} />
        </g>
      ))}
    </g>
  )
}

function Label({ at, text, tone }: { at: Pt; text: string; tone: 'pick' | 'right' | 'wrong' }) {
  const width = Math.min(220, text.length * 7.2 + 18)
  const left = at[0] > W / 2
  const bx = Math.max(4, Math.min(W - width - 4, left ? at[0] - width - 18 : at[0] + 18))
  const by = at[1] < 46 ? at[1] + 18 : at[1] - 40
  const edgeX = Math.max(bx, Math.min(bx + width, at[0]))
  return (
    <g className={`cell-label cell-label-${tone}`} pointerEvents="none">
      <line x1={edgeX} y1={by + 13} x2={at[0]} y2={at[1]} />
      <circle cx={at[0]} cy={at[1]} r={3.2} />
      <rect x={bx} y={by} width={width} height={26} rx={8} />
      <text x={bx + width / 2} y={by + 17.5} textAnchor="middle">
        {text}
      </text>
    </g>
  )
}
