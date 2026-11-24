import { useMemo, useState } from 'react'
import { hashSeed, mulberry32, randomBetween } from '../../../data/biology/random'
import { OBJECTIVES, fieldDiameterMm, focusBlur, seenAs, type SeenAs } from '../../../data/biology/microscope'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import TryThis from '../../Chemistry/shared/TryThis'
import '../labs.css'

interface Slide {
  id: string
  sizeUm: number
  en: string
  rw: string
  detail: string
  detailRw: string
}

const SLIDES: Slide[] = [
  {
    id: 'onion',
    sizeUm: 250,
    en: 'Onion skin',
    rw: 'Uruhu rw’igitunguru',
    detail: 'Plant cells. The wall is the thick outline. The dark spot is the nucleus.',
    detailRw: 'Selile z’ikimera. Urukuta ni umurongo urebure. Akadomo k’umukara ni nyukileyo.',
  },
  {
    id: 'cheek',
    sizeUm: 60,
    en: 'Cheek cells',
    rw: 'Selile z’urusya',
    detail: 'Animal cells. There is a nucleus and a thin membrane, and no cell wall.',
    detailRw: 'Selile z’inyamaswa. Zifite nyukileyo n’uruhu ruto, nta rukuta rwa selile.',
  },
  {
    id: 'blood',
    sizeUm: 7.5,
    en: 'Blood',
    rw: 'Amaraso',
    detail: 'Red blood cells are about 7.5 µm across and have no nucleus. A white cell is larger and does have one.',
    detailRw: 'Ubututu butukura bwa maraso bufite hafi 7.5 µm, ntibufite nyukileyo. Ubututu bwera buruta ubunini kandi bufite nyukileyo.',
  },
  {
    id: 'bacteria',
    sizeUm: 2,
    en: 'Bacteria',
    rw: 'Bagiteri',
    detail: 'A typical bacterium is about 2 µm. On this school microscope it is a speck at 400×, and it disappears at 40×.',
    detailRw: 'Bagiteri isanzwe ifite hafi 2 µm. Ku mikiroskopi y’ishuri iba akadomo kuri 400×, ikabura kuri 40×.',
  },
]

const en = {
  title: 'Virtual microscope',
  lead: 'Choose a slide, then the objective. The 10× eyepiece is already in place. Turn the focus until the picture is sharp.',
  slide: 'Slide',
  objective: 'Objective',
  focus: 'Focus',
  light: 'Light',
  field: 'Width of the bright circle',
  total: 'Magnification',
  look: 'What you can see',
  hidden: 'Too small at this magnification. Use a stronger objective.',
  speck: 'Only tiny specks. Detail needs a closer look, or a better instrument.',
  clear: 'Large enough to see the shape.',
  fills: 'So close that one cell fills most of the view.',
  q: 'Red blood cells are on the slide at 40×, but the circle looks empty. Where did they go?',
  a: 'They are still there. At 40× the bright circle is about 4.5 mm across, and a red cell is only 7.5 µm, so it is far too small to see. At 400× the circle is about 0.45 mm and the cells show up.',
  setup: 'Open the blood slide at 400×',
}
const rw: typeof en = {
  title: 'Mikiroskopi ya virtual',
  lead: 'Hitamo icyapimwe, hanyuma objektive. Ijisho rya 10× riramaze gushyirwaho. Vunika focus kugeza ishusho isa neza.',
  slide: 'Icyapimwe',
  objective: 'Objektive',
  focus: 'Focus',
  light: 'Urumuri',
  field: 'Ubugari bw’uruziga rumeze',
  total: 'Iyongera',
  look: 'Icyo ubona',
  hidden: 'Ni bito cyane kuri iyi yongera. Koresha objektive ikomeye.',
  speck: 'Utudomo duto gusa. Ibisobanuro bikeneye kwegera cyangwa igikoresho cyiza kurushaho.',
  clear: 'Binini bihagije kugira ngo ubone ishusho.',
  fills: 'Byegereye cyane ku buryo selile imwe yuzuye igice kinini cy’ireba.',
  q: 'Ubututu butukura buri ku cyapimwe kuri 40×, ariko uruziga rusa ubusa. Byagiye he?',
  a: 'Biracyariho. Kuri 40× uruziga rumeze rufite hafi 4.5 mm, kandi ubututu bufite 7.5 µm gusa, bityo ni buto cyane kuboneka. Kuri 400× uruziga rufite hafi 0.45 mm, ubututu bukagaragara.',
  setup: 'Fungura amaraso kuri 400×',
}

const LOOK: Record<SeenAs, keyof typeof en> = {
  hidden: 'hidden',
  speck: 'speck',
  clear: 'clear',
  fills: 'fills',
}

export default function MicroscopeLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [slideId, setSlideId] = useState(SLIDES[0].id)
  const [mag, setMag] = useState(100)
  const [focus, setFocus] = useState(50)
  const [light, setLight] = useState(80)
  const slide = SLIDES.find((item) => item.id === slideId) ?? SLIDES[0]
  const view = seenAs(slide.sizeUm, mag)
  const field = fieldDiameterMm(mag)
  const cells = useMemo(() => layoutCells(slide.id, mag, view), [slide.id, mag, view])

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <div className="seg" role="group" aria-label={c.slide}>
            {SLIDES.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === slide.id} onClick={() => setSlideId(item.id)}>
                {lang === 'rw' ? item.rw : item.en}
              </button>
            ))}
          </div>
          <div className="seg" role="group" aria-label={c.objective}>
            {OBJECTIVES.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.total === mag} onClick={() => setMag(item.total)}>
                {item.power}×
              </button>
            ))}
          </div>
          <label className="field">
            {c.focus}: {focus}
            <input type="range" min={0} max={100} value={focus} onChange={(event) => setFocus(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.light}: {light}
            <input type="range" min={20} max={100} value={light} onChange={(event) => setLight(Number(event.target.value))} />
          </label>
          <svg className="chart" viewBox="0 0 340 340" style={{ maxWidth: 420 }} role="img" aria-label={`${c.title}. ${c[LOOK[view]]}`}>
            <defs>
              <clipPath id="scope">
                <circle cx="170" cy="170" r="148" />
              </clipPath>
            </defs>
            <circle cx="170" cy="170" r="156" fill="#0c0f14" stroke="#9aa6b6" strokeWidth="6" />
            <g clipPath="url(#scope)" style={{ filter: `blur(${focusBlur(focus).toFixed(2)}px)` }}>
              <circle cx="170" cy="170" r="148" fill="#fff6d8" />
              {cells.map((cell, index) => (
                <FieldShape key={index} cell={cell} slide={slide.id} />
              ))}
              <circle cx="170" cy="170" r="148" fill={`rgba(20, 16, 8, ${((100 - light) / 280).toFixed(3)})`} />
            </g>
          </svg>
        </section>
        <aside className="bench-side">
          <p>{lang === 'rw' ? slide.detailRw : slide.detail}</p>
          <ul className="stats">
            <li>
              <span>{c.total}</span>
              <strong>{mag}×</strong>
            </li>
            <li>
              <span>{c.field}</span>
              <strong>{field.toFixed(2)} mm</strong>
            </li>
            <li>
              <span>{c.look}</span>
              <strong>{c[LOOK[view]]}</strong>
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
                setSlideId('blood')
                setMag(400)
                setFocus(50)
              },
            },
          },
        ]}
      />
    </div>
  )
}

interface Drawn {
  x: number
  y: number
  r: number
  rot: number
}

function layoutCells(slideId: string, mag: number, view: SeenAs): Drawn[] {
  if (view === 'hidden') return []
  const random = mulberry32(hashSeed(slideId.length * 17, mag))
  const count = view === 'fills' ? 1 : view === 'speck' ? 28 : slideId === 'blood' ? 16 : 7
  const radius = view === 'fills' ? 90 : view === 'speck' ? 3 : slideId === 'onion' ? 42 : slideId === 'cheek' ? 28 : 14
  return Array.from({ length: count }, () => ({
    x: randomBetween(random, 40, 300),
    y: randomBetween(random, 40, 300),
    r: radius * randomBetween(random, 0.8, 1.15),
    rot: randomBetween(random, 0, 180),
  }))
}

function FieldShape({ cell, slide }: { cell: Drawn; slide: string }) {
  if (slide === 'onion') {
    return (
      <g transform={`rotate(${cell.rot} ${cell.x} ${cell.y})`}>
        <rect x={cell.x - cell.r} y={cell.y - cell.r * 0.62} width={cell.r * 2} height={cell.r * 1.24} rx="4" fill="#f6d98a" stroke="#6b4a16" strokeWidth="3" />
        <circle cx={cell.x + cell.r * 0.2} cy={cell.y} r={Math.max(3, cell.r * 0.18)} fill="#3d2914" />
      </g>
    )
  }
  if (slide === 'cheek') {
    return (
      <g>
        <ellipse cx={cell.x} cy={cell.y} rx={cell.r} ry={cell.r * 0.72} fill="#f7c7b4" stroke="#8d4d42" strokeWidth="2" />
        <circle cx={cell.x} cy={cell.y} r={cell.r * 0.28} fill="#6d3d55" />
      </g>
    )
  }
  if (slide === 'blood') {
    const white = cell.rot > 160
    if (white) {
      return (
        <g>
          <circle cx={cell.x} cy={cell.y} r={cell.r * 1.5} fill="#efe6f4" stroke="#7d6a90" />
          <circle cx={cell.x} cy={cell.y} r={cell.r * 0.7} fill="#5c3d6e" />
        </g>
      )
    }
    return <ellipse cx={cell.x} cy={cell.y} rx={cell.r} ry={cell.r * 0.86} fill="#d24a4a" />
  }
  return <rect x={cell.x} y={cell.y} width={cell.r * 2.2} height={cell.r} rx={cell.r / 2} fill="#d8d2b0" />
}
