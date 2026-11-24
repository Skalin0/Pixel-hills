import { useRef, useState } from 'react'
import { STROKE_ML, beatFraction, cardiacOutputLitres, isSystole } from '../../../data/biology/heart'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import TryThis from '../../Chemistry/shared/TryThis'
import { useFrameLoop, useReducedMotion } from '../shared/motion'
import '../labs.css'

const en = {
  title: 'A heart beat',
  lead: 'Both sides beat together. The right side sends blood to the lungs. The left side sends blood that has picked up oxygen out to the body. This is a diagram, not a scan.',
  rate: 'Beats per minute',
  output: 'Volume pumped',
  stroke: 'Each beat',
  squeeze: 'Ventricles are squeezing. The upper valves are shut and the arteries are open.',
  fill: 'Ventricles are filling. The upper valves are open.',
  pause: 'Pause',
  play: 'Beat',
  moment: 'Moment in the beat',
  still: 'Animation is off on this device. Move the moment yourself.',
  right: 'Right side, to the lungs',
  left: 'Left side, to the body',
  q: 'At rest the heart moves about 70 mL each beat. About how many litres is that in a minute at 75 beats?',
  a: 'About 5.3 litres. 75 × 70 mL is 5,250 mL, which is 5.25 litres. The same heart at 150 beats would move about twice as much, if each beat still moved 70 mL.',
}
const rw: typeof en = {
  title: 'Kugenda kw’umutima',
  lead: 'Impande zombi zigenda hamwe. Iburyo byohereza amaraso mu bihaha. Ibumoso byohereza amaraso yateye okisijeni mu mubiri. Iki ni igishushanyo, si isuzuma.',
  rate: 'Inshuro mu munota',
  output: 'Ingano ipompe',
  stroke: 'Buri nshuro',
  squeeze: 'Ventrikile zikanda. Udurufo two hejuru twafunze, imitsi ikinguye.',
  fill: 'Ventrikile zuzura. Udurufo two hejuru twakinguye.',
  pause: 'Hagarika',
  play: 'Tera',
  moment: 'Akanya mu nshuro',
  still: 'Amashusho arahagaze kuri iki gikoresho. Imura akanya ubwawe.',
  right: 'Iburyo, kujya mu bihaha',
  left: 'Ibumoso, kujya mu mubiri',
  q: 'Igihe umutima uhuriyemo utera hafi 70 mL buri nshuro. Ni litiro zingahe mu munota kuri inshuro 75?',
  a: 'Hafi ya litiro 5.3. 75 × 70 mL ni 5,250 mL, ari litiro 5.25. Uwo mutima kuri inshuro 150 wahindura hafi incuro ebyiri, niba buri nshuro ikomeje gutwara 70 mL.',
}

export default function HeartLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const stage = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [bpm, setBpm] = useState(75)
  const [running, setRunning] = useState(!reduced)
  const [elapsed, setElapsed] = useState(0)
  const [manual, setManual] = useState(0)
  useFrameLoop(stage, running && !reduced, (dt) => {
    setElapsed((value) => value + dt / 1000)
  })
  const fraction = reduced ? manual : beatFraction(elapsed, bpm)
  const squeezing = isSystole(fraction)
  const right = rightDot(fraction)
  const left = leftDot(fraction)

  return (
    <div>
      <div className="bench">
        <section className="bench-card" ref={stage}>
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <label className="field">
            {c.rate}: {bpm}
            <input type="range" min={40} max={160} step={1} value={bpm} onChange={(event) => setBpm(Number(event.target.value))} />
          </label>
          {reduced ? (
            <label className="field">
              {c.moment}
              <input type="range" min={0} max={100} value={Math.round(manual * 100)} onChange={(event) => setManual(Number(event.target.value) / 100)} />
            </label>
          ) : (
            <div className="seg">
              <button type="button" onClick={() => setRunning((value) => !value)}>
                {running ? c.pause : c.play}
              </button>
            </div>
          )}
          <svg className="chart" viewBox="0 0 360 260" role="img" aria-label={squeezing ? c.squeeze : c.fill}>
            <rect x="36" y="36" width="120" height="70" rx="16" fill="#1d3f6e" stroke="#6aa0e8" />
            <rect x="204" y="36" width="120" height="70" rx="16" fill="#6e2430" stroke="#f0a0a8" />
            <rect x="28" y="130" width="136" height="100" rx="18" fill="#16345c" stroke="#6aa0e8" strokeWidth={squeezing ? 5 : 2} />
            <rect x="196" y="130" width="136" height="100" rx="18" fill="#5c1c28" stroke="#e85a5a" strokeWidth={squeezing ? 5 : 2} />
            <text x="96" y="76" textAnchor="middle" fill="#d5deea" fontSize="13">
              {lang === 'rw' ? 'A. iburyo' : 'Right atrium'}
            </text>
            <text x="264" y="76" textAnchor="middle" fill="#d5deea" fontSize="13">
              {lang === 'rw' ? 'A. ibumoso' : 'Left atrium'}
            </text>
            <text x="96" y="154" textAnchor="middle" fill="#d5deea" fontSize="13">
              {lang === 'rw' ? 'V. iburyo' : 'Right ventricle'}
            </text>
            <text x="264" y="154" textAnchor="middle" fill="#d5deea" fontSize="13">
              {lang === 'rw' ? 'V. ibumoso' : 'Left ventricle'}
            </text>
            <circle cx={right.x} cy={right.y} r="8" fill="#8eb6f2" />
            <circle cx={left.x} cy={left.y} r="8" fill="#ff8d8d" />
          </svg>
          {reduced && <p className="quiet">{c.still}</p>}
        </section>
        <aside className="bench-side">
          <p>{squeezing ? c.squeeze : c.fill}</p>
          <ul className="stats">
            <li>
              <span>{c.stroke}</span>
              <strong>{STROKE_ML} mL</strong>
            </li>
            <li>
              <span>{c.output}</span>
              <strong>{cardiacOutputLitres(bpm).toFixed(2)} L/min</strong>
            </li>
            <li>
              <span>{c.right}</span>
              <strong>{squeezing ? (lang === 'rw' ? 'ibihaha' : 'lungs') : lang === 'rw' ? 'kwinjira' : 'filling'}</strong>
            </li>
            <li>
              <span>{c.left}</span>
              <strong>{squeezing ? (lang === 'rw' ? 'umubiri' : 'body') : lang === 'rw' ? 'kwinjira' : 'filling'}</strong>
            </li>
          </ul>
        </aside>
      </div>
      <TryThis items={[{ question: c.q, answer: c.a }]} />
    </div>
  )
}

function rightDot(fraction: number): { x: number; y: number } {
  if (fraction >= 0.35) {
    const t = (fraction - 0.35) / 0.65
    return { x: 96, y: 50 + t * 140 }
  }
  const t = fraction / 0.35
  return { x: 96 - t * 40, y: 190 - t * 150 }
}

function leftDot(fraction: number): { x: number; y: number } {
  if (fraction >= 0.35) {
    const t = (fraction - 0.35) / 0.65
    return { x: 264, y: 50 + t * 140 }
  }
  const t = fraction / 0.35
  return { x: 264 + t * 40, y: 190 - t * 150 }
}
