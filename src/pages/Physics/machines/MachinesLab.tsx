import { useState } from 'react'
import { leverAdvantage, leverEffort, pulleyEffort, rampAdvantage, rampEffort } from '../../../data/physics/machines'
import { useCopy } from '../../../i18n/copy'
import { formatSmart } from '../shared/format'
import TryThis from '../../Chemistry/shared/TryThis'
import '../labs.css'

const en = {
  title: 'Simple machines',
  lead: 'An ideal machine does not save work. It trades a larger force for a longer distance, or the other way around. Friction is left out.',
  lever: 'Lever',
  ramp: 'Ramp',
  pulley: 'Pulley',
  load: 'Load',
  loadArm: 'Load arm',
  effortArm: 'Effort arm',
  length: 'Ramp length',
  rise: 'Ramp height',
  ropes: 'Ropes holding the load',
  effort: 'Effort',
  advantage: 'Mechanical advantage',
  q: 'A 200 N crate must rise 1 m. The ramp is 4 m long. How hard do you push, and what did you trade?',
  a: '50 N, one quarter of the weight. You push over 4 m instead of lifting straight up for 1 m. The work, force times distance, stays 200 J either way.',
  setup: 'Set that ramp',
}
const rw: typeof en = {
  title: 'Imashini zoroshye',
  lead: 'Imashini idafite kwihuta ntigabanya akazi. Ihanura ingufu nini n’intera ndende, cyangwa ibindi. Kwihuta ntabwo kubarwa.',
  lever: 'Umuhini',
  ramp: 'Uruzitiro',
  pulley: 'Pule',
  load: 'Umufuka',
  loadArm: 'Ukuboko k’umufuka',
  effortArm: 'Ukuboko kw’ingufu',
  length: 'Uburebure bw’uruzitiro',
  rise: 'Uburebure bw’uruzitiro',
  ropes: 'Imigozi ifashe umufuka',
  effort: 'Ingufu',
  advantage: 'Inyungu y’imashini',
  q: 'Agasanduku ka 200 N kagomba kuzamuka 1 m. Uruzitiro ruri metero 4. Uteye ingufu zingahe, kandi wahinduye iki?',
  a: '50 N, kimwe cya kane cy’ibiro. Utera kuri metero 4 aho kuzamura imbere kuri metero 1. Akazi, ingufu zigwije intera, kaguma 200 J mu nzira zombi.',
  setup: 'Shyira urwo ruzitiro',
}

type Kind = 'lever' | 'ramp' | 'pulley'

export default function MachinesLab() {
  const c = useCopy({ en, rw })
  const [kind, setKind] = useState<Kind>('lever')
  const [load, setLoad] = useState(200)
  const [loadArm, setLoadArm] = useState(0.5)
  const [effortArm, setEffortArm] = useState(2)
  const [length, setLength] = useState(4)
  const [rise, setRise] = useState(1)
  const [ropes, setRopes] = useState(4)

  const effort =
    kind === 'lever' ? leverEffort(load, loadArm, effortArm) : kind === 'ramp' ? rampEffort(load, length, rise) : pulleyEffort(load, ropes)
  const advantage = kind === 'lever' ? leverAdvantage(loadArm, effortArm) : kind === 'ramp' ? rampAdvantage(length, rise) : ropes
  const safeRise = Math.min(rise, length)

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <div className="seg" role="group" aria-label={c.title}>
            {(['lever', 'ramp', 'pulley'] as Kind[]).map((item) => (
              <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)}>
                {c[item]}
              </button>
            ))}
          </div>
          <label className="field">
            {c.load}: {formatSmart(load)} N
            <input type="range" min={20} max={500} step={10} value={load} onChange={(event) => setLoad(Number(event.target.value))} />
          </label>
          {kind === 'lever' && (
            <>
              <label className="field">
                {c.loadArm}: {formatSmart(loadArm)} m
                <input type="range" min={0.2} max={3} step={0.1} value={loadArm} onChange={(event) => setLoadArm(Number(event.target.value))} />
              </label>
              <label className="field">
                {c.effortArm}: {formatSmart(effortArm)} m
                <input type="range" min={0.2} max={3} step={0.1} value={effortArm} onChange={(event) => setEffortArm(Number(event.target.value))} />
              </label>
              <LeverPicture loadArm={loadArm} effortArm={effortArm} load={c.load} effort={c.effort} />
            </>
          )}
          {kind === 'ramp' && (
            <>
              <label className="field">
                {c.length}: {formatSmart(length)} m
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={0.1}
                  value={length}
                  onChange={(event) => {
                    const next = Number(event.target.value)
                    setLength(next)
                    setRise((current) => Math.min(current, next))
                  }}
                />
              </label>
              <label className="field">
                {c.rise}: {formatSmart(safeRise)} m
                <input type="range" min={0.2} max={length} step={0.1} value={safeRise} onChange={(event) => setRise(Number(event.target.value))} />
              </label>
              <RampPicture length={length} rise={safeRise} load={c.load} lengthLabel={c.length} riseLabel={c.rise} />
            </>
          )}
          {kind === 'pulley' && (
            <>
              <div className="seg" role="group" aria-label={c.ropes}>
                {[1, 2, 4].map((count) => (
                  <button key={count} type="button" aria-pressed={ropes === count} onClick={() => setRopes(count)}>
                    {count}
                  </button>
                ))}
              </div>
              <PulleyPicture ropes={ropes} load={c.load} effort={c.effort} />
            </>
          )}
        </section>
        <aside className="bench-side">
          <ul className="stats">
            <li>
              <span>{c.effort}</span>
              <strong>{effort === null ? '—' : `${formatSmart(effort)} N`}</strong>
            </li>
            <li>
              <span>{c.advantage}</span>
              <strong>{advantage === null ? '—' : formatSmart(advantage)}</strong>
            </li>
          </ul>
        </aside>
      </div>
      <TryThis
        items={[
          {
            question: c.q,
            answer: c.a,
            action: {
              label: c.setup,
              run: () => {
                setKind('ramp')
                setLoad(200)
                setLength(4)
                setRise(1)
              },
            },
          },
        ]}
      />
    </div>
  )
}

function LeverPicture({ loadArm, effortArm, load, effort }: { loadArm: number; effortArm: number; load: string; effort: string }) {
  const total = loadArm + effortArm
  const left = 48
  const right = 352
  const fulcrum = left + (loadArm / total) * (right - left)
  const beam = 78
  return (
    <svg className="chart machine-fig" viewBox="0 0 400 200" role="img" aria-label={`${load}, ${effort}`}>
      <line x1="24" y1="148" x2="376" y2="148" stroke="#3a4454" strokeWidth="4" />
      <polygon points={`${fulcrum},${beam + 8} ${fulcrum - 22},148 ${fulcrum + 22},148`} fill="#d5deea" />
      <line x1={left} y1={beam} x2={right} y2={beam} stroke="#d7dee8" strokeWidth="8" strokeLinecap="round" />
      <rect x={left - 22} y={beam - 36} width="40" height="32" rx="4" fill="#fd8572" />
      <text x={left - 2} y={beam - 44} textAnchor="middle" fill="#fd8572" fontSize="14">
        {load}
      </text>
      <line x1={right} y1={beam - 56} x2={right} y2={beam - 10} stroke="#ecbe59" strokeWidth="4" />
      <polygon points={`${right},${beam - 2} ${right - 8},${beam - 16} ${right + 8},${beam - 16}`} fill="#ecbe59" />
      <text x={right} y={beam - 64} textAnchor="middle" fill="#ecbe59" fontSize="14">
        {effort}
      </text>
      <line x1={left} y1="172" x2={fulcrum} y2="172" stroke="#8eb6f2" strokeWidth="3" />
      <line x1={fulcrum} y1="172" x2={right} y2="172" stroke="#ecbe59" strokeWidth="3" />
      <text x={(left + fulcrum) / 2} y="190" textAnchor="middle" fill="#8eb6f2" fontSize="13">
        {formatSmart(loadArm)} m
      </text>
      <text x={(fulcrum + right) / 2} y="190" textAnchor="middle" fill="#ecbe59" fontSize="13">
        {formatSmart(effortArm)} m
      </text>
    </svg>
  )
}

function RampPicture({ length, rise, load, lengthLabel, riseLabel }: { length: number; rise: number; load: string; lengthLabel: string; riseLabel: string }) {
  const base = 280
  const height = Math.max(36, (rise / Math.max(length, 0.2)) * 120)
  const x0 = 48
  const y0 = 156
  const x1 = x0 + base
  const y1 = y0 - height
  const place = 0.62
  const bx = x0 + (x1 - x0) * place
  const by = y0 + (y1 - y0) * place
  const angle = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI
  return (
    <svg className="chart machine-fig" viewBox="0 0 400 230" role="img" aria-label={`${load}, ${lengthLabel}, ${riseLabel}`}>
      <polygon points={`${x0},${y0} ${x1},${y0} ${x1},${y1}`} fill="rgba(76,221,243,0.2)" stroke="#4cddf3" strokeWidth="3" />
      <line x1={x1 - 14} y1={y0} x2={x1 - 14} y2={y1} stroke="#8eb6f2" strokeWidth="3" />
      <text x={x1 - 22} y={(y0 + y1) / 2} textAnchor="end" fill="#8eb6f2" fontSize="14">
        {formatSmart(rise)} m
      </text>
      <text x={(x0 + x1) / 2} y={y0 + 22} textAnchor="middle" fill="#d5deea" fontSize="14">
        {formatSmart(length)} m
      </text>
      <g transform={`translate(${bx} ${by}) rotate(${angle})`}>
        <rect x="-18" y="-30" width="36" height="30" rx="3" fill="#fd8572" />
        <text x="0" y="-36" textAnchor="middle" fill="#fd8572" fontSize="14">
          {load}
        </text>
      </g>
    </svg>
  )
}

function PulleyPicture({ ropes, load, effort }: { ropes: number; load: string; effort: string }) {
  if (ropes === 1) {
    return (
      <svg className="chart machine-fig" viewBox="0 0 400 230" role="img" aria-label={`${load}, ${effort}`}>
        <Ceiling />
        <line x1="150" y1="30" x2="150" y2="52" stroke="#9aa6b8" strokeWidth="4" />
        <circle cx="150" cy="74" r="22" fill="#1b222c" stroke="#d5deea" strokeWidth="5" />
        <path d="M128 74 V168" stroke="#d7dee8" strokeWidth="4" />
        <rect x="104" y="168" width="48" height="32" rx="4" fill="#fd8572" />
        <text x="128" y="216" textAnchor="middle" fill="#fd8572" fontSize="14">
          {load}
        </text>
        <path d="M172 74 V156" stroke="#ecbe59" strokeWidth="4" />
        <polygon points="172,172 164,154 180,154" fill="#ecbe59" />
        <text x="188" y="160" fill="#ecbe59" fontSize="14">
          {effort}
        </text>
      </svg>
    )
  }

  const strands = ropes === 2 ? [132, 168] : [116, 140, 164, 188]
  const left = strands[0]
  const right = strands[strands.length - 1]
  return (
    <svg className="chart machine-fig" viewBox="0 0 400 250" role="img" aria-label={`${load}, ${effort}`}>
      <Ceiling />
      <circle cx="200" cy="70" r="20" fill="#1b222c" stroke="#d5deea" strokeWidth="5" />
      <line x1="200" y1="30" x2="200" y2="50" stroke="#9aa6b8" strokeWidth="4" />
      {strands.map((x) => (
        <line key={x} x1={x} y1="92" x2={x} y2="156" stroke="#4cddf3" strokeWidth="4" />
      ))}
      <rect x={left - 14} y="148" width={right - left + 28} height="22" rx="11" fill="#1b222c" stroke="#d5deea" strokeWidth="4" />
      <rect x={(left + right) / 2 - 24} y="176" width="48" height="30" rx="4" fill="#fd8572" />
      <text x={(left + right) / 2} y="226" textAnchor="middle" fill="#fd8572" fontSize="14">
        {load}
      </text>
      <path d={`M220 70 H 292 V 150`} fill="none" stroke="#ecbe59" strokeWidth="4" />
      <polygon points="292,166 284,148 300,148" fill="#ecbe59" />
      <text x="308" y="154" fill="#ecbe59" fontSize="14">
        {effort}
      </text>
    </svg>
  )
}

function Ceiling() {
  return <rect x="70" y="18" width="260" height="12" rx="3" fill="#9aa6b8" />
}
