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
          <svg className="chart" viewBox="0 0 360 120" aria-hidden="true">
            <path d="M20 70 C80 70, 100 30, 150 40 C200 50, 220 90, 280 70 C320 56, 340 40, 350 30" fill="none" stroke="#c5cedb" strokeWidth="10" strokeLinecap="round" />
            <circle cx={20 + along * 320} cy={70 - along * 28} r="9" fill="#ecbe59" />
          </svg>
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

function nearestOrgan(along: number): OrganId {
  return ORGANS.reduce((best, organ) => (Math.abs(ORGAN_AT[organ] - along) < Math.abs(ORGAN_AT[best] - along) ? organ : best))
}
