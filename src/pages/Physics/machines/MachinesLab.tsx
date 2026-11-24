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
              <LeverPicture loadArm={loadArm} effortArm={effortArm} />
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
              <RampPicture length={length} rise={safeRise} />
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
              <PulleyPicture ropes={ropes} />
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

function LeverPicture({ loadArm, effortArm }: { loadArm: number; effortArm: number }) {
  const total = loadArm + effortArm
  const fulcrum = 40 + (loadArm / total) * 280
  return (
    <svg className="chart" viewBox="0 0 360 140" aria-hidden="true">
      <polygon points={`${fulcrum},108 ${fulcrum - 16},132 ${fulcrum + 16},132`} fill="#d5deea" />
      <line x1="40" y1="78" x2="320" y2="78" stroke="#4cddf3" strokeWidth="6" />
      <rect x="28" y="52" width="28" height="22" fill="#fd8572" />
      <text x="320" y="70" fill="#d5deea" fontSize="13">
        F
      </text>
    </svg>
  )
}

function RampPicture({ length, rise }: { length: number; rise: number }) {
  const height = 20 + (rise / length) * 80
  return (
    <svg className="chart" viewBox="0 0 360 140" aria-hidden="true">
      <polygon points={`40,120 320,120 320,${120 - height}`} fill="rgba(76,221,243,0.25)" stroke="#4cddf3" />
      <rect x="250" y={120 - height - 22} width="28" height="22" fill="#fd8572" />
    </svg>
  )
}

function PulleyPicture({ ropes }: { ropes: number }) {
  return (
    <svg className="chart" viewBox="0 0 360 140" aria-hidden="true">
      <circle cx="180" cy="36" r="18" fill="none" stroke="#d5deea" strokeWidth="4" />
      {Array.from({ length: ropes }, (_, index) => (
        <line key={index} x1={166 + index * 10} y1="54" x2={166 + index * 10} y2="100" stroke="#4cddf3" />
      ))}
      <rect x="150" y="100" width={Math.max(28, ropes * 10)} height="18" fill="#fd8572" />
    </svg>
  )
}
