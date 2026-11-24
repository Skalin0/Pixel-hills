import { useEffect, useState } from 'react'
import { SPEED_OF_SOUND_AIR, travelSeconds, wavelengthMetres } from '../../../data/physics/sound'
import { useCopy } from '../../../i18n/copy'
import { formatSmart } from '../shared/format'
import { prefersReducedMotion } from '../shared/hooks'
import TryThis from '../../Chemistry/shared/TryThis'
import '../labs.css'

const en = {
  title: 'Sound needs a material, and it takes time',
  lead: 'In air at about 20 °C, sound travels at 343 m/s. Light from a flash arrives almost at once. The sound arrives later. In a vacuum there is nothing to vibrate, so the sound never arrives.',
  distance: 'Distance',
  medium: 'Air',
  vacuum: 'Vacuum',
  wait: 'Time until you hear it',
  never: 'The sound does not arrive.',
  flash: 'Send a flash',
  heard: 'You hear it now.',
  waiting: 'You have seen the flash. The sound is still on the way.',
  quiet: 'Press the button to wait out the real delay. On a long path this takes a few seconds.',
  frequency: 'Frequency',
  wave: 'Wavelength',
  formula: 'Speed = frequency × wavelength.',
  q: 'Thunder is the sound of a flash you already saw. If the thunder arrives 3 seconds later, about how far away was the lightning?',
  a: 'About 1,030 m, because 343 m/s times 3 s is just over a kilometre. Counting the seconds is a rough distance, not a precise measurement.',
}
const rw: typeof en = {
  title: 'Ijwi rikeneye ikintu, kandi rifata igihe',
  lead: 'Mu mwuka wa hafi 20 °C, ijwi rigenda muri 343 m/s. Urumuri rw’umurabyo rugerayo ako kanya. Ijwi rigerayo hanyuma. Mu busa nta kintu gihinda, bityo ijwi ntigerayo.',
  distance: 'Intera',
  medium: 'Umwuka',
  vacuum: 'Ubusa',
  wait: 'Igihe kugeza umva',
  never: 'Ijwi ntirigerayo.',
  flash: 'Ohereza umurabyo',
  heard: 'Urarumva ubu.',
  waiting: 'Wabonye umurabyo. Ijwi rirakiri mu nzira.',
  quiet: 'Kanda buto kugira ngo utegereze igihe nyaryo. Ku nzira ndende bifata amasegonda make.',
  frequency: 'Frekansi',
  wave: 'Uburebure bw’umuraba',
  formula: 'Umuvuduko = frekansi × uburebure bw’umuraba.',
  q: 'Inkuba ni ijwi ry’umurabyo wamaze kubona. Niba inkuba igeze nyuma y’amasegonda 3, umurabyo wari kure gute?',
  a: 'Hafi 1,030 m, kuko 343 m/s zigwije amasegonda 3 ari hejuru ya kilometa imwe. Kubara amasegonda ni intera y’igereranya, si igipimo cyihariye.',
}

export default function SoundLab() {
  const c = useCopy({ en, rw })
  const reduced = prefersReducedMotion()
  const [distance, setDistance] = useState(1000)
  const [vacuum, setVacuum] = useState(false)
  const [frequency, setFrequency] = useState(440)
  const [phase, setPhase] = useState<'idle' | 'waiting' | 'heard'>('idle')
  const speed = vacuum ? null : SPEED_OF_SOUND_AIR
  const seconds = travelSeconds(distance, speed)
  const lambda = wavelengthMetres(speed, frequency)

  useEffect(() => {
    if (phase !== 'waiting' || seconds === null) return
    if (reduced) {
      setPhase('heard')
      return
    }
    const id = window.setTimeout(() => setPhase('heard'), seconds * 1000)
    return () => window.clearTimeout(id)
  }, [phase, seconds, reduced])

  const points = wavePoints(lambda)

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <label className="field">
            {c.distance}: {formatSmart(distance)} m
            <input
              type="range"
              min={100}
              max={2000}
              step={10}
              value={distance}
              onChange={(event) => {
                setDistance(Number(event.target.value))
                setPhase('idle')
              }}
            />
          </label>
          <div className="seg" role="group" aria-label={c.medium}>
            <button type="button" aria-pressed={!vacuum} onClick={() => { setVacuum(false); setPhase('idle') }}>
              {c.medium}
            </button>
            <button type="button" aria-pressed={vacuum} onClick={() => { setVacuum(true); setPhase('idle') }}>
              {c.vacuum}
            </button>
          </div>
          <svg className="chart" viewBox="0 0 360 90" aria-hidden="true">
            <polyline points={points} fill="none" stroke={vacuum ? '#66788c' : '#4cddf3'} strokeWidth="2" />
          </svg>
          <p className="quiet">{c.formula}</p>
          <label className="field">
            {c.frequency}: {formatSmart(frequency)} Hz
            <input type="range" min={100} max={2000} step={10} value={frequency} onChange={(event) => setFrequency(Number(event.target.value))} />
          </label>
        </section>
        <aside className="bench-side">
          <ul className="stats">
            <li>
              <span>{c.wait}</span>
              <strong>{seconds === null ? c.never : `${formatSmart(seconds)} s`}</strong>
            </li>
            <li>
              <span>{c.wave}</span>
              <strong>{lambda === null ? '—' : `${formatSmart(lambda)} m`}</strong>
            </li>
          </ul>
          <div className="seg" style={{ marginTop: 12 }}>
            <button type="button" disabled={seconds === null} onClick={() => setPhase('waiting')}>
              {c.flash}
            </button>
          </div>
          <p>{phase === 'heard' ? c.heard : phase === 'waiting' ? c.waiting : c.quiet}</p>
        </aside>
      </div>
      <TryThis items={[{ question: c.q, answer: c.a }]} />
    </div>
  )
}

function wavePoints(lambda: number | null): string {
  if (lambda === null) return '20,45 340,45'
  const windowM = 4
  const parts: string[] = []
  for (let step = 0; step <= 80; step += 1) {
    const metres = (step / 80) * windowM
    const y = 45 - Math.sin((2 * Math.PI * metres) / lambda) * 28
    parts.push(`${(20 + (step / 80) * 320).toFixed(1)},${y.toFixed(1)}`)
  }
  return parts.join(' ')
}
