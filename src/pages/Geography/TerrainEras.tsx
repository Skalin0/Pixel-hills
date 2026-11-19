import { useState } from 'react'
import { EraId, terrainEras } from '../../data/terrainEras'
import { useI18n } from '../../i18n/LanguageContext'

export default function TerrainEras() {
  const { lang } = useI18n()
  const [eraId, setEraId] = useState<EraId>('rocks')
  const [showAnswer, setShowAnswer] = useState(false)
  const era = terrainEras.find((item) => item.id === eraId) ?? terrainEras[0]
  const rw = lang === 'rw'
  const text = (en: string, kin: string) => (rw ? kin : en)

  const choose = (id: EraId) => {
    setEraId(id)
    setShowAnswer(false)
  }

  return (
    <section className="era-panel" aria-labelledby="era-title">
      <div className="era-copy">
        <h2 id="era-title">{text('How the land changed', 'Uko ubutaka bwahindutse')}</h2>
        <p>
          {text(
            'The hills were not always this steep. Step through five eras of the same west-to-east slice. Ages are approximate. Left is west, toward Lake Kivu. Right is east.',
            'Imisozi ntizahoraga ziremereye. Nyura mu bihe bitanu by’igice kimwe, kuva iburengerazuba ujya iburasirazuba. Imyaka ni iyegeranye. Ibumoso ni iburengerazuba, aho Kivu iri. Iburyo ni iburasirazuba.',
          )}
        </p>
      </div>

      <div className="era-tabs" role="tablist" aria-label={text('Landscape eras', 'Ibihe by’ubutaka')}>
        {terrainEras.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === era.id}
            className={`era-tab${item.id === era.id ? ' active' : ''}`}
            onClick={() => choose(item.id)}
          >
            <span>{text(item.title, item.titleRw)}</span>
            <small>{text(item.age, item.ageRw)}</small>
          </button>
        ))}
      </div>

      <div className="era-stage">
        <TerrainSlice era={era.id} west={text('West', 'Iburengerazuba')} east={text('East', 'Iburasirazuba')} />
        <div className="era-detail">
          <p className="era-age">{text(era.age, era.ageRw)}</p>
          <h3>{text(era.title, era.titleRw)}</h3>
          <p>{text(era.look, era.lookRw)}</p>
          <p className="era-remains">
            <strong>{text('Still in today’s landscape', 'Ibigaragara n’uyu munsi')}: </strong>
            {text(era.remains, era.remainsRw)}
          </p>
          <p className="lesson-task">
            <strong>{text('Check', 'Ikibazo')}: </strong>
            {text(era.check, era.checkRw)}
          </p>
          <button type="button" className="answer-toggle" onClick={() => setShowAnswer((open) => !open)}>
            {showAnswer ? text('Hide answer', 'Hisha igisubizo') : text('Show answer', 'Erekana igisubizo')}
          </button>
          {showAnswer ? <p className="lesson-answer">{text(era.answer, era.answerRw)}</p> : null}
        </div>
      </div>
    </section>
  )
}

function TerrainSlice({ era, west, east }: { era: EraId; west: string; east: string }) {
  return (
    <svg className="era-slice" viewBox="0 0 720 300" role="img" aria-hidden>
      <rect width="720" height="300" fill="#102033" />
      <text x="28" y="28" fill="#8fb4c9" fontSize="14">
        {west}
      </text>
      <text x="640" y="28" fill="#8fb4c9" fontSize="14">
        {east}
      </text>
      {era === 'rocks' && <Rocks />}
      {era === 'plateau' && <Plateau />}
      {era === 'rift' && <Rift />}
      {era === 'volcanoes' && <Volcanoes />}
      {era === 'today' && <Today />}
    </svg>
  )
}

function Rocks() {
  return (
    <>
      <path d="M0 150 L80 90 L140 150 L210 70 L280 140 L360 60 L450 145 L530 85 L620 150 L720 110 L720 300 L0 300 Z" fill="#5c4a55" />
      <path d="M0 190 L90 150 L170 200 L260 140 L340 195 L430 150 L520 200 L640 155 L720 190 L720 300 L0 300 Z" fill="#3d3340" />
      <path d="M40 210 L120 180 L180 220 L260 175 L340 225 L430 180 L530 220 L640 185" fill="none" stroke="#c4a484" strokeWidth="3" />
    </>
  )
}

function Plateau() {
  return (
    <>
      <path d="M0 128 C160 118 280 124 400 120 C520 116 640 122 720 118 L720 300 L0 300 Z" fill="#6d8f62" />
      <path d="M0 168 C180 160 360 166 540 158 C620 154 680 160 720 156 L720 300 L0 300 Z" fill="#4f6b49" />
      <path d="M70 150 C140 146 180 162 240 150 C300 138 360 158 430 148 C500 138 560 156 640 146" fill="none" stroke="#7eb6d6" strokeWidth="4" />
    </>
  )
}

function Rift() {
  return (
    <>
      <path d="M0 210 L150 210 L190 130 C280 118 420 124 560 116 L720 112 L720 300 L0 300 Z" fill="#5f8a58" />
      <path d="M190 150 L230 126 L250 168" fill="none" stroke="#e7c56a" strokeWidth="3" />
      <path d="M0 210 L150 210 L168 250 L0 268 Z" fill="#2c6d9e" />
      <path d="M250 168 L330 150 L390 176 L470 142 L560 170 L650 146" fill="none" stroke="#d7e7c8" strokeWidth="3" />
    </>
  )
}

function Volcanoes() {
  return (
    <>
      <path d="M0 214 L140 214 L188 128 C300 116 460 122 720 112 L720 300 L0 300 Z" fill="#5f8a58" />
      <path d="M0 214 L140 214 L158 252 L0 270 Z" fill="#2c6d9e" />
      <path d="M250 150 L300 78 L348 150 Z" fill="#8d4b3a" />
      <path d="M318 92 L330 70 L342 92 Z" fill="#e7c56a" />
      <path d="M300 78 L330 48" stroke="#f2d48a" strokeWidth="3" />
      <path d="M230 160 L310 148 L390 172 L490 140 L600 166 L690 148" fill="none" stroke="#d7e7c8" strokeWidth="3" />
    </>
  )
}

function Today() {
  return (
    <>
      <path d="M0 214 L140 214 L188 128 C280 112 400 140 470 118 C540 98 620 128 720 110 L720 300 L0 300 Z" fill="#3f7d45" />
      <path d="M0 214 L140 214 L158 252 L0 270 Z" fill="#2f86c4" />
      <path d="M248 152 L298 80 L346 152 Z" fill="#7c4638" />
      <path d="M316 94 L328 72 L340 94 Z" fill="#f0d48a" />
      <path d="M220 150 L300 168 L360 140 L430 162 L510 132 L600 158 L680 140" fill="none" stroke="#d7e7c8" strokeWidth="3" />
      <circle cx="470" cy="118" r="4" fill="#f4f7fb" />
      <circle cx="560" cy="124" r="3" fill="#f4f7fb" />
      <circle cx="390" cy="150" r="3" fill="#f4f7fb" />
    </>
  )
}
