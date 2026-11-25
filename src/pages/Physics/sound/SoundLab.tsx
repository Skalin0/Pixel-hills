import { useEffect, useRef, useState } from 'react'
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
  waiting: 'You have seen the flash. Listen for the tone.',
  quiet: 'Press the button. The tone plays when the sound would arrive.',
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
  waiting: 'Wabonye umurabyo. Tegereza ijwi.',
  quiet: 'Kanda buto. Ijwi riravuga igihe ryari kugera.',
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
  const [phase, setPhase] = useState<'idle' | 'waiting' | 'heard' | 'silent'>('idle')
  const [travel, setTravel] = useState(0)
  const audio = useRef<AudioContext | null>(null)
  const cancel = useRef<(() => void) | null>(null)
  const speed = vacuum ? null : SPEED_OF_SOUND_AIR
  const seconds = travelSeconds(distance, speed)
  const lambda = wavelengthMetres(speed, frequency)

  useEffect(() => {
    return () => cancel.current?.()
  }, [])

  const send = () => {
    cancel.current?.()
    cancel.current = null
    if (seconds === null) {
      setPhase('silent')
      setTravel(0)
      return
    }
    const context = audio.current ?? new AudioContext()
    audio.current = context
    void context.resume()
    const delay = reduced ? 0 : seconds
    const start = context.currentTime + delay
    const tone = context.createOscillator()
    const gain = context.createGain()
    tone.type = 'sine'
    tone.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.2, start + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5)
    tone.connect(gain)
    gain.connect(context.destination)
    tone.start(start)
    tone.stop(start + 0.55)
    setPhase('waiting')
    setTravel(0)
    const started = performance.now()
    let frame = 0
    const step = (now: number) => {
      const done = delay <= 0 ? 1 : Math.min(1, (now - started) / (delay * 1000))
      setTravel(done)
      if (done < 1) frame = window.requestAnimationFrame(step)
    }
    frame = window.requestAnimationFrame(step)
    const timer = window.setTimeout(() => setPhase('heard'), delay * 1000)
    cancel.current = () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      try {
        tone.stop()
      } catch {
        /* The tone has already finished. */
      }
    }
  }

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
                cancel.current?.()
                setDistance(Number(event.target.value))
                setPhase('idle')
                setTravel(0)
              }}
            />
          </label>
          <div className="seg" role="group" aria-label={c.medium}>
            <button type="button" aria-pressed={!vacuum} onClick={() => { cancel.current?.(); setVacuum(false); setPhase('idle'); setTravel(0) }}>
              {c.medium}
            </button>
            <button type="button" aria-pressed={vacuum} onClick={() => { cancel.current?.(); setVacuum(true); setPhase('silent'); setTravel(0) }}>
              {c.vacuum}
            </button>
          </div>
          <svg className="chart" viewBox="0 0 360 90" aria-hidden="true">
            <polyline points={points} fill="none" stroke={vacuum ? '#66788c' : '#4cddf3'} strokeWidth="2" />
            <circle cx="28" cy="45" r={phase === 'waiting' || phase === 'heard' ? 10 : 4} fill="#fff6d0" opacity={phase === 'idle' ? 0.35 : 1} />
            {!vacuum && <circle cx={28 + travel * 292} cy="45" r="6" fill="#ecbe59" />}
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
            <button type="button" onClick={send}>
              {c.flash}
            </button>
          </div>
          <div className={`sound-play${phase === 'heard' ? ' on' : ''}`} aria-live="polite">
            <Speaker />
            <p>{phase === 'heard' ? c.heard : phase === 'silent' ? c.never : phase === 'waiting' ? c.waiting : c.quiet}</p>
          </div>
        </aside>
      </div>
      <TryThis items={[{ question: c.q, answer: c.a }]} />
    </div>
  )
}

function Speaker() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 18 h8 l10 -8 v28 l-10 -8 h-8 z" fill="currentColor" />
      <path d="M32 16 c4 4 4 12 0 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M36 12 c7 6 7 18 0 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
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
