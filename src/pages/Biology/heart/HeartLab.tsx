import { useRef, useState } from 'react'
import { STROKE_ML, beatFraction, cardiacOutputLitres, isSystole } from '../../../data/biology/heart'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import TryThis from '../../Chemistry/shared/TryThis'
import { useFrameLoop, useReducedMotion } from '../shared/motion'
import '../labs.css'

const en = {
  title: 'A heart beat',
  lead: 'Both sides beat together. Blue blood has given up oxygen and is going to the lungs. Red blood has picked up oxygen and is going out to the body. This is a diagram, not a scan.',
  low: 'Less oxygen',
  high: 'With oxygen',
  vena: 'Vena cava',
  toLungs: 'To the lungs',
  fromLungs: 'From the lungs',
  aorta: 'Aorta',
  rightAtrium: 'Right atrium',
  leftAtrium: 'Left atrium',
  rightVentricle: 'Right ventricle',
  leftVentricle: 'Left ventricle',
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
  lead: 'Impande zombi zigenda hamwe. Amaraso y’ubururu yabuze okisijeni akajya mu bihaha. Amaraso y’umutuku yateye okisijeni akajya mu mubiri. Iki ni igishushanyo, si isuzuma.',
  low: 'Nta okisijeni nyinshi',
  high: 'Afite okisijeni',
  vena: 'Vena kava',
  toLungs: 'Mu bihaha',
  fromLungs: 'Biva mu bihaha',
  aorta: 'Aorta',
  rightAtrium: 'A. iburyo',
  leftAtrium: 'A. ibumoso',
  rightVentricle: 'V. iburyo',
  leftVentricle: 'V. ibumoso',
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
  const phase = squeezing ? fraction / 0.35 : (fraction - 0.35) / 0.65
  const bluePath = squeezing ? TO_LUNGS : INTO_RIGHT
  const redPath = squeezing ? TO_BODY : INTO_LEFT
  // Full at the end of filling, nearly empty at the end of the squeeze.
  const fill = squeezing ? 1 - phase : phase
  const wave = elapsed
  const ripple = reduced ? 0 : 5
  const blue = [0, 0.22, 0.44].map((offset) => along(bluePath, phase - offset)).filter((point) => point !== null)
  const red = [0, 0.22, 0.44].map((offset) => along(redPath, phase - offset)).filter((point) => point !== null)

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
          <svg className="chart heart-fig" viewBox="0 0 820 680" role="img" aria-label={squeezing ? c.squeeze : c.fill}>
            <g transform="translate(80,0)">
            <path d="M214 48 v118" stroke="#3d7ec8" strokeWidth="22" strokeLinecap="round" />
            <path d="M214 430 v70" stroke="#3d7ec8" strokeWidth="18" strokeLinecap="round" />
            <path d="M408 250 C 500 220, 520 120, 430 62 C 340 8, 230 36, 168 92" fill="none" stroke="#e24b5a" strokeWidth="26" strokeLinecap="round" />
            <path d="M268 214 C 268 140, 320 108, 392 96" fill="none" stroke="#3d7ec8" strokeWidth="16" strokeLinecap="round" />
            <path d="M250 220 C 190 160, 96 156, 58 188" fill="none" stroke="#3d7ec8" strokeWidth="14" strokeLinecap="round" />
            <path d="M560 188 H 452" stroke="#e24b5a" strokeWidth="12" strokeLinecap="round" />
            <path d="M548 246 H 448" stroke="#e24b5a" strokeWidth="12" strokeLinecap="round" />
            <path
              d="M292 168 C 220 96, 128 132, 124 236 C 118 352, 168 470, 248 552 C 292 598, 348 572, 372 516 C 456 552, 540 448, 536 328 C 532 214, 458 156, 378 168 C 346 124, 322 128, 292 168 Z"
              fill="#8a3b4b"
              stroke="#f3c9cf"
              strokeWidth="3"
            />
            <ellipse cx="206" cy="252" rx="62" ry="52" fill="#1a4f86" />
            <ellipse cx="404" cy="246" rx="58" ry="48" fill="#9a2436" />
            <defs>
              <clipPath id="heart-right-ventricle">
                <path d="M148 332 C 136 430, 176 520, 258 536 C 292 470, 276 390, 236 338 C 204 304, 168 304, 148 332 Z" />
              </clipPath>
              <clipPath id="heart-left-ventricle">
                <path d="M312 328 C 324 438, 372 528, 418 500 C 496 454, 512 348, 462 304 C 418 270, 348 286, 312 328 Z" />
              </clipPath>
            </defs>
            <path d="M148 332 C 136 430, 176 520, 258 536 C 292 470, 276 390, 236 338 C 204 304, 168 304, 148 332 Z" fill="#143e70" />
            <path d="M312 328 C 324 438, 372 528, 418 500 C 496 454, 512 348, 462 304 C 418 270, 348 286, 312 328 Z" fill="#7a1c2c" />
            <g clipPath="url(#heart-right-ventricle)">
              <path d={liquidPath(536 - fill * 196, 120, 310, wave, ripple)} fill="#2f78c4" />
            </g>
            <g clipPath="url(#heart-left-ventricle)">
              <path d={liquidPath(528 - fill * 210, 290, 530, wave + 0.8, ripple)} fill="#c43b4e" />
            </g>
            <path d="M148 332 C 136 430, 176 520, 258 536 C 292 470, 276 390, 236 338 C 204 304, 168 304, 148 332 Z" fill="none" stroke="#8eb6f2" strokeWidth={squeezing ? 7 : 3} />
            <path d="M312 328 C 324 438, 372 528, 418 500 C 496 454, 512 348, 462 304 C 418 270, 348 286, 312 328 Z" fill="none" stroke="#f0a0a8" strokeWidth={squeezing ? 11 : 6} />
            <path d="M286 312 C 304 400, 318 480, 332 540" fill="none" stroke="#f3c9cf" strokeWidth="10" strokeLinecap="round" />
            <path d="M160 300 h78" stroke="#f7f1e8" strokeWidth="4" strokeLinecap="round" />
            <path d="M352 292 h78" stroke="#f7f1e8" strokeWidth="4" strokeLinecap="round" />
            <path d="M236 196 h28" stroke="#f7f1e8" strokeWidth="4" strokeLinecap="round" />
            <path d="M392 188 h24" stroke="#f7f1e8" strokeWidth="4" strokeLinecap="round" />
            {blue.map((point, index) => (
              <circle key={`b${index}`} cx={point.x} cy={point.y} r="7" fill="#9ec4ff" />
            ))}
            {red.map((point, index) => (
              <circle key={`r${index}`} cx={point.x} cy={point.y} r="7" fill="#ffb4bc" />
            ))}
            </g>
            <Label x={8} y={90} text={c.vena} />
            <Label x={8} y={168} text={c.toLungs} />
            <Label x={8} y={270} text={c.rightAtrium} />
            <Label x={8} y={470} text={c.rightVentricle} />
            <Label x={800} y={70} text={c.aorta} anchor="end" />
            <Label x={800} y={200} text={c.fromLungs} anchor="end" />
            <Label x={800} y={280} text={c.leftAtrium} anchor="end" />
            <Label x={800} y={460} text={c.leftVentricle} anchor="end" />
          </svg>
          <p className="heart-key">
            <span><i className="swatch low" /> {c.low}</span>
            <span><i className="swatch high" /> {c.high}</span>
          </p>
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

function Label({ x, y, text, anchor = 'start' }: { x: number; y: number; text: string; anchor?: 'start' | 'end' }) {
  return (
    <text x={x} y={y} fill="#e8ecf3" fontSize="15" textAnchor={anchor}>
      {text}
    </text>
  )
}

type Point = { x: number; y: number }

const INTO_RIGHT: Point[] = [
  { x: 214, y: 70 },
  { x: 206, y: 180 },
  { x: 200, y: 252 },
  { x: 210, y: 340 },
  { x: 220, y: 430 },
]
const TO_LUNGS: Point[] = [
  { x: 220, y: 430 },
  { x: 236, y: 330 },
  { x: 268, y: 230 },
  { x: 330, y: 140 },
  { x: 392, y: 100 },
]
const INTO_LEFT: Point[] = [
  { x: 520, y: 200 },
  { x: 430, y: 230 },
  { x: 390, y: 280 },
  { x: 370, y: 360 },
  { x: 360, y: 450 },
]
const TO_BODY: Point[] = [
  { x: 360, y: 450 },
  { x: 420, y: 330 },
  { x: 470, y: 220 },
  { x: 420, y: 110 },
  { x: 300, y: 55 },
]

/** A filled band whose top edge is a slow wave, clipped later to a ventricle. */
function liquidPath(level: number, x0: number, x1: number, time: number, ripple: number): string {
  const points: string[] = [`M ${x0} 560`]
  for (let x = x0; x <= x1; x += 10) {
    const y = level + Math.sin(x / 16 + time * 4) * ripple
    points.push(`L ${x} ${y.toFixed(1)}`)
  }
  points.push(`L ${x1} 560 Z`)
  return points.join(' ')
}

function along(points: Point[], t: number): Point | null {
  if (t < 0) return null
  const clamped = Math.min(1, t)
  const span = points.length - 1
  const scaled = clamped * span
  const index = Math.min(span - 1, Math.floor(scaled))
  const mix = scaled - index
  const start = points[index]
  const end = points[index + 1]
  return { x: start.x + (end.x - start.x) * mix, y: start.y + (end.y - start.y) * mix }
}
