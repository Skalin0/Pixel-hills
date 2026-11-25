import { useRef, useState } from 'react'
import { ORGANS, ORGAN_AT, changeAt, type DigestChange, type FoodId, type OrganId } from '../../../data/biology/digestion'
import { useCopy } from '../../../i18n/copy'
import TryThis from '../../Chemistry/shared/TryThis'
import { useFrameLoop, useReducedMotion } from '../shared/motion'
import '../labs.css'

const FOODS: FoodId[] = ['starch', 'protein', 'fat']

const en = {
  title: 'Follow a bite',
  lead: 'The bite is chewed, swallowed, churned, and then most of the useful food is absorbed in the small intestine. Times here are typical classroom figures, not a personal measurement.',
  food: 'What was eaten',
  starch: 'Bread, mostly starch',
  protein: 'Beans or meat, mostly protein',
  fat: 'Oil, mostly fat',
  pause: 'Pause',
  play: 'Move',
  pass: 'This part only moves the food along. It does not digest it.',
  starts: 'Digestion of this food starts here.',
  waits: 'This food mostly waits here. The main breakdown is somewhere else.',
  main: 'This is where most of the breakdown and absorption happen.',
  water: 'The large intestine takes back water. It is not the main place for digesting starch, protein or fat.',
  mouth: 'Mouth',
  oesophagus: 'Oesophagus',
  stomach: 'Stomach',
  small: 'Small intestine',
  large: 'Large intestine',
  mouthTime: 'less than a minute',
  oesophagusTime: 'a few seconds',
  stomachTime: 'about 2–4 hours',
  smallTime: 'about 3–5 hours',
  largeTime: 'about half a day to a day',
  here: 'Here',
  time: 'Usual time',
  q: 'Bread is mostly starch. Where does its digestion start, and where does most of it finish?',
  a: 'It starts in the mouth, where saliva has amylase. The stomach acid stops that enzyme, so the bread mostly waits there. Most of the remaining starch is finished in the small intestine.',
  setup: 'Follow the bread',
}
const rw: typeof en = {
  title: 'Kurikira igitobo',
  lead: 'Igitobo kirahogwa, kiramirwa, kiravangwa, hanyuma ibiryo byinshi bifite akamaro bikinjira mu mara mato. Ibi bihe ni ingero z’ishuri, si igipimo cyawe.',
  food: 'Icyariwe',
  starch: 'Umugati, cyane cyane sitashi',
  protein: 'Ibishyimbo cyangwa inyama, poroteyine',
  fat: 'Amavuta',
  pause: 'Hagarika',
  play: 'Imura',
  pass: 'Iki gice gitunganya ibiryo gusa. Ntibibisya.',
  starts: 'Gusya ibi biryo bitangirira hano.',
  waits: 'Ibi biryo hano birareba cyane. Iseswa rikomeye riri ahandi.',
  main: 'Ni hano iseswa n’ikinjira byinshi biba.',
  water: 'Amara manini agarura amazi. Si ho sitashi, poroteyine cyangwa amavuta biseswa cyane.',
  mouth: 'Umunwa',
  oesophagus: 'Esofagusi',
  stomach: 'Igifu',
  small: 'Amara mato',
  large: 'Amara manini',
  mouthTime: 'munsi y’umunota',
  oesophagusTime: 'amasegonda make',
  stomachTime: 'hafi amasaha 2–4',
  smallTime: 'hafi amasaha 3–5',
  largeTime: 'hafi kimwe cya kabiri cy’umunsi kugeza umunsi',
  here: 'Hano',
  time: 'Igihe gisanzwe',
  q: 'Umugati ni sitashi cyane. Gusya kwayo gutangirira he, kandi gusoza he?',
  a: 'Gutangira mu munwa, kuko amacandwe afite amilaze. Aside y’igifu ihagarika iyo enzyme, bityo umugati hano urareba cyane. Sitashi isigaye irangirira mu mara mato.',
  setup: 'Kurikira umugati',
}

const CHANGE_KEY: Record<DigestChange, keyof typeof en> = {
  pass: 'pass',
  starts: 'starts',
  waits: 'waits',
  main: 'main',
  water: 'water',
}

export default function DigestionLab() {
  const c = useCopy({ en, rw })
  const stage = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [food, setFood] = useState<FoodId>('starch')
  const [running, setRunning] = useState(!reduced)
  const [along, setAlong] = useState(ORGAN_AT.mouth)
  useFrameLoop(stage, running && !reduced, (dt) => {
    setAlong((value) => {
      const next = value + dt / 12000
      return next > 1 ? 0.02 : next
    })
  })
  const organ = nearestOrgan(along)
  const change = changeAt(food, organ)
  const timeKey = `${organ}Time` as const

  return (
    <div>
      <div className="bench">
        <section className="bench-card" ref={stage}>
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <div className="seg" role="group" aria-label={c.food}>
            {FOODS.map((item) => (
              <button key={item} type="button" aria-pressed={food === item} onClick={() => setFood(item)}>
                {c[item]}
              </button>
            ))}
          </div>
          <div className="seg" role="group" aria-label={c.here}>
            {ORGANS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={organ === item}
                onClick={() => {
                  setAlong(ORGAN_AT[item])
                  setRunning(false)
                }}
              >
                {c[item]}
              </button>
            ))}
          </div>
          {!reduced && (
            <div className="seg">
              <button type="button" onClick={() => setRunning((value) => !value)}>
                {running ? c.pause : c.play}
              </button>
            </div>
          )}
          <Tract along={along} organ={organ} labels={{ mouth: c.mouth, oesophagus: c.oesophagus, stomach: c.stomach, small: c.small, large: c.large }} />
          <p>
            <strong>{c[organ]}.</strong> {c[CHANGE_KEY[change]]}
          </p>
        </section>
        <aside className="bench-side">
          <h2>{c[organ]}</h2>
          <p>{c[CHANGE_KEY[change]]}</p>
          <ul className="stats">
            <li>
              <span>{c.time}</span>
              <strong>{c[timeKey]}</strong>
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
                setFood('starch')
                setAlong(ORGAN_AT.mouth)
                setRunning(false)
              },
            },
          },
        ]}
      />
    </div>
  )
}

function Tract({
  along,
  organ,
  labels,
}: {
  along: number
  organ: OrganId
  labels: Record<OrganId, string>
}) {
  const bite = pointAt(along)
  const hot = (id: OrganId, quiet: string, active: string) => (organ === id ? active : quiet)
  return (
    <svg className="chart tract-fig" viewBox="0 0 520 640" role="img" aria-label={labels[organ]}>
      <path
        d="M108 470 V 318 H 392 V 520 C 392 572, 300 592, 246 558 V 612"
        fill="none"
        stroke={hot('large', '#b57b6a', '#ffc7b4')}
        strokeWidth={organ === 'large' ? 30 : 24}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M236 292 C 160 300, 132 360, 196 382 C 268 406, 286 332, 214 318 C 146 304, 128 420, 200 452 C 286 490, 300 400, 214 384 C 140 368, 150 520, 236 528"
        fill="none"
        stroke={hot('small', '#d39284', '#ffe0d4')}
        strokeWidth={organ === 'small' ? 18 : 14}
        strokeLinecap="round"
      />
      <path
        d="M214 132 C 228 112, 330 104, 362 156 C 396 212, 372 268, 308 284 C 252 298, 214 262, 214 214 C 214 172, 206 148, 214 136 Z"
        fill={organ === 'stomach' ? '#f3c0b0' : '#e0a090'}
        stroke={hot('stomach', '#f6d7ce', '#fff1ea')}
        strokeWidth={organ === 'stomach' ? 4 : 2}
      />
      <path d="M262 168 C 286 198, 274 236, 250 254" fill="none" stroke="#a85c56" strokeWidth="2.5" />
      <path d="M300 164 C 326 198, 312 240, 284 258" fill="none" stroke="#a85c56" strokeWidth="2.5" />
      <path d="M236 278 C 220 292, 210 300, 200 308" fill="none" stroke={hot('small', '#d39284', '#ffe0d4')} strokeWidth="12" strokeLinecap="round" />
      <path d="M220 78 V 140" stroke={hot('oesophagus', '#e7c3b4', '#ffe4da')} strokeWidth={organ === 'oesophagus' ? 16 : 12} strokeLinecap="round" />
      <ellipse cx="220" cy="46" rx="40" ry="24" fill={organ === 'mouth' ? '#f6d0c2' : '#e8b8a8'} stroke={hot('mouth', '#f8e4dc', '#fff6f2')} strokeWidth="3" />
      <ellipse cx="220" cy="50" rx="20" ry="9" fill="#6d3038" />
      <circle cx={bite.x} cy={bite.y} r="10" fill="#ecbe59" stroke="#1b140c" strokeWidth="2" />
      <OrganLabel x={274} y={40} text={labels.mouth} on={organ === 'mouth'} />
      <OrganLabel x={236} y={108} text={labels.oesophagus} on={organ === 'oesophagus'} />
      <OrganLabel x={378} y={190} text={labels.stomach} on={organ === 'stomach'} />
      <OrganLabel x={250} y={500} text={labels.small} on={organ === 'small'} />
      <OrganLabel x={8} y={400} text={labels.large} on={organ === 'large'} />
    </svg>
  )
}

function OrganLabel({ x, y, text, on }: { x: number; y: number; text: string; on: boolean }) {
  return (
    <text x={x} y={y} fill={on ? '#ecbe59' : '#e8ecf3'} fontSize="18" fontWeight={on ? 700 : 500}>
      {text}
    </text>
  )
}

const TRACT: { t: number; x: number; y: number }[] = [
  { t: 0, x: 220, y: 46 },
  { t: 0.06, x: 220, y: 70 },
  { t: 0.22, x: 220, y: 125 },
  { t: 0.32, x: 280, y: 170 },
  { t: 0.42, x: 340, y: 210 },
  { t: 0.52, x: 250, y: 280 },
  { t: 0.68, x: 210, y: 420 },
  { t: 0.78, x: 120, y: 460 },
  { t: 0.86, x: 120, y: 340 },
  { t: 0.9, x: 250, y: 318 },
  { t: 0.96, x: 380, y: 450 },
  { t: 1, x: 246, y: 590 },
]

function pointAt(t: number): { x: number; y: number } {
  const clamped = Math.min(1, Math.max(0, t))
  let index = 0
  while (index < TRACT.length - 2 && TRACT[index + 1].t < clamped) index += 1
  const start = TRACT[index]
  const end = TRACT[index + 1]
  const mix = (clamped - start.t) / (end.t - start.t)
  return { x: start.x + (end.x - start.x) * mix, y: start.y + (end.y - start.y) * mix }
}

function nearestOrgan(along: number): OrganId {
  return ORGANS.reduce((best, organ) => (Math.abs(ORGAN_AT[organ] - along) < Math.abs(ORGAN_AT[best] - along) ? organ : best))
}
