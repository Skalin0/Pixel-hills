import { useEffect, useRef, useState } from 'react'
import { dropTimeSeconds, fallenMetres, impactSpeed, weightNewtons } from '../../../data/physics/gravity'
import { WORLDS } from '../../../data/physics/worlds'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import { formatSmart } from '../shared/format'
import { prefersReducedMotion, useFrameLoop } from '../shared/hooks'
import TryThis from '../../Chemistry/shared/TryThis'
import '../labs.css'

const en = {
  title: 'The same drop, three worlds',
  lead: 'One mass, one height, no air resistance. Only g changes. Weight is mass times g. The fall takes longer where g is smaller.',
  mass: 'Mass',
  height: 'Height',
  drop: 'Drop',
  reset: 'Back to the top',
  weight: 'Weight',
  time: 'Time to the ground',
  speed: 'Speed at the ground',
  still: 'Animation is off on this device. The times are the lesson.',
  q: 'A 1 kg bag weighs about 10 N on Earth. What does the same bag weigh on the Moon, and why is the mass unchanged?',
  a: 'About 1.6 N. Mass is the amount of matter, so it stays 1 kg. Weight is the pull of gravity, and the Moon’s g is 1.62 m/s² instead of 9.81.',
}
const rw: typeof en = {
  title: 'Kugwa kumwe, ku mibumbe itatu',
  lead: 'Masa imwe, uburebure bumwe, nta muyaga uhagarika. Ni g gusa ihinduka. Ibiro ni masa igwije g. Kugwa birahinda aho g ari nto.',
  mass: 'Masa',
  height: 'Uburebure',
  drop: 'Gusha',
  reset: 'Garuka hejuru',
  weight: 'Ibiro',
  time: 'Igihe kugera hasi',
  speed: 'Umuvuduko hasi',
  still: 'Amashusho arahagaze kuri iki gikoresho. Igihe ni co kigamijwe.',
  q: 'Umufuka wa 1 kg ufite hafi 10 N ku Isi. Uwo mufuka ufite ibiro bingahe ku Kwezi, kandi kuki masa itahinduka?',
  a: 'Hafi 1.6 N. Masa ni ingano y’ibintu, bityo iguma 1 kg. Ibiro ni ukukura kw’umuvuduko, kandi g y’Ukwezi ni 1.62 m/s² aho 9.81 yari.',
}

export default function GravityLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const stage = useRef<HTMLDivElement>(null)
  const reduced = prefersReducedMotion()
  const [mass, setMass] = useState(1)
  const [height, setHeight] = useState(2)
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const longest = Math.max(...WORLDS.map((world) => dropTimeSeconds(height, world.g)))

  useFrameLoop(stage, running && !reduced, (dt) => {
    setSeconds((value) => Math.min(longest, value + dt))
  })

  useEffect(() => {
    if (running && seconds >= longest) setRunning(false)
  }, [running, seconds, longest])

  return (
    <div>
      <div className="bench" style={{ gridTemplateColumns: '1fr' }}>
        <section className="bench-card" ref={stage}>
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <label className="field">
            {c.mass}: {formatSmart(mass)} kg
            <input type="range" min={0.2} max={5} step={0.1} value={mass} onChange={(event) => setMass(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.height}: {formatSmart(height)} m
            <input
              type="range"
              min={0.5}
              max={5}
              step={0.1}
              value={height}
              onChange={(event) => {
                setHeight(Number(event.target.value))
                setSeconds(0)
                setRunning(false)
              }}
            />
          </label>
          <svg className="chart" viewBox="0 0 360 180" role="img" aria-label={c.title}>
            <line x1="20" y1="160" x2="340" y2="160" stroke="#9aa6b6" />
            {WORLDS.map((world, index) => {
              const fallen = fallenMetres(height, world.g, reduced ? longest : seconds)
              const y = 28 + (fallen / height) * 120
              const x = 70 + index * 110
              return (
                <g key={world.id}>
                  <circle cx={x} cy={y} r="12" fill={world.colour} />
                  <text x={x} y="176" textAnchor="middle" fill="#d5deea" fontSize="12">
                    {lang === 'rw' ? world.nameRw : world.name}
                  </text>
                </g>
              )
            })}
          </svg>
          <div className="worlds">
            {WORLDS.map((world) => (
              <article key={world.id}>
                <h3 style={{ color: world.colour }}>{lang === 'rw' ? world.nameRw : world.name}</h3>
                <p>
                  {c.weight}: {formatSmart(weightNewtons(mass, world.g))} N
                </p>
                <p>
                  {c.time}: {formatSmart(dropTimeSeconds(height, world.g))} s
                </p>
                <p>
                  {c.speed}: {formatSmart(impactSpeed(height, world.g))} m/s
                </p>
              </article>
            ))}
          </div>
          {reduced ? (
            <p className="quiet">{c.still}</p>
          ) : (
            <div className="seg">
              <button
                type="button"
                onClick={() => {
                  setSeconds(0)
                  setRunning(true)
                }}
              >
                {c.drop}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false)
                  setSeconds(0)
                }}
              >
                {c.reset}
              </button>
            </div>
          )}
        </section>
      </div>
      <TryThis items={[{ question: c.q, answer: c.a }]} />
    </div>
  )
}
