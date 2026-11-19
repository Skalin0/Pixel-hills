import { useRef, useState } from 'react'
import { labTools } from '../../data/labTools'
import { useI18n } from '../../i18n/LanguageContext'

export default function LabTools() {
  const { lang } = useI18n()
  const [activeId, setActiveId] = useState(labTools[0].id)
  const panelRef = useRef<HTMLElement>(null)
  const active = labTools.find((tool) => tool.id === activeId) ?? labTools[0]
  const rw = lang === 'rw'

  const choose = (id: string) => {
    setActiveId(id)
    panelRef.current?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <section className="tool-bench" aria-labelledby="tool-title">
      <article className="tool-detail" ref={panelRef}>
        <ToolIcon id={active.id} />
        <div>
          <p className="tool-kicker" id="tool-title">
            {rw ? 'Icyo gikora' : 'What it is for'}
          </p>
          <h2>{rw ? active.nameRw : active.name}</h2>
          <p>{rw ? active.useRw : active.use}</p>
        </div>
      </article>
      <div className="tool-grid">
        {labTools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={`tool-card${tool.id === active.id ? ' active' : ''}`}
            aria-pressed={tool.id === active.id}
            onClick={() => choose(tool.id)}
          >
            <ToolIcon id={tool.id} />
            <span>{rw ? tool.nameRw : tool.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function ToolIcon({ id }: { id: string }) {
  return (
    <svg className="tool-icon" viewBox="0 0 64 64" aria-hidden>
      {id === 'beaker' && <Beaker />}
      {id === 'flask' && <Flask />}
      {id === 'testTube' && <TestTube />}
      {id === 'rack' && <Rack />}
      {id === 'bunsen' && <Bunsen />}
      {id === 'tripod' && <Tripod />}
      {id === 'cylinder' && <Cylinder />}
      {id === 'burette' && <Burette />}
      {id === 'pipette' && <Pipette />}
      {id === 'funnel' && <Funnel />}
      {id === 'basin' && <Basin />}
      {id === 'spatula' && <Spatula />}
      {id === 'balance' && <Balance />}
      {id === 'goggles' && <Goggles />}
      {id === 'thermometer' && <Thermometer />}
    </svg>
  )
}

function Beaker() {
  return (
    <>
      <path d="M18 14 h28 v8 L40 52 h-16 L18 22 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M20 28 h20" stroke="#5eead4" strokeWidth="2" />
    </>
  )
}

function Flask() {
  return <path d="M28 10 h8 v16 l12 26 h-32 l12-26 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
}

function TestTube() {
  return <path d="M30 8 h6 v34 a8 8 0 0 1 -8 8 h-2 a6 6 0 0 1 -6-6 V28" fill="none" stroke="#9ad7cf" strokeWidth="2" transform="rotate(18 32 32)" />
}

function Rack() {
  return (
    <>
      <path d="M10 40 h44 v8 h-44 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M18 40 V22 M32 40 V22 M46 40 V22" stroke="#9ad7cf" strokeWidth="2" />
    </>
  )
}

function Bunsen() {
  return (
    <>
      <path d="M28 58 h8 l2-16 h-12 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M32 42 C28 34 26 30 32 20 C38 30 36 34 32 42" fill="#7ec8ff" />
    </>
  )
}

function Tripod() {
  return (
    <>
      <path d="M14 24 h36" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M18 24 L12 54 M32 24 V54 M46 24 L52 54" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M16 24 h32" stroke="#e7c56a" strokeWidth="3" />
    </>
  )
}

function Cylinder() {
  return (
    <>
      <path d="M24 10 h16 v44 h-16 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M24 22 h6 M24 30 h6 M24 38 h6" stroke="#5eead4" strokeWidth="2" />
    </>
  )
}

function Burette() {
  return (
    <>
      <path d="M30 6 h4 v40 h-4 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M30 46 h4 l-2 10 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <circle cx="32" cy="44" r="2" fill="#e7c56a" />
    </>
  )
}

function Pipette() {
  return <path d="M30 8 h4 v28 l6 16 h-16 l6-16 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
}

function Funnel() {
  return (
    <>
      <path d="M14 14 h36 l-14 18 v20 h-8 V32 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M24 20 h16" stroke="#e7c56a" strokeWidth="2" />
    </>
  )
}

function Basin() {
  return <path d="M12 28 h40 l-6 18 h-28 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
}

function Spatula() {
  return <path d="M16 46 L40 16 h8 l-22 34 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
}

function Balance() {
  return (
    <>
      <path d="M32 18 v28 M20 46 h24" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M16 24 h32" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M16 24 l-6 12 h12 Z M48 24 l-6 12 h12 Z" fill="none" stroke="#e7c56a" strokeWidth="2" />
    </>
  )
}

function Goggles() {
  return (
    <>
      <circle cx="22" cy="32" r="10" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <circle cx="42" cy="32" r="10" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <path d="M32 32 h0 M12 30 H8 M52 30 h4" stroke="#9ad7cf" strokeWidth="2" />
    </>
  )
}

function Thermometer() {
  return (
    <>
      <path d="M30 8 h4 v36 a6 6 0 1 1 -4 0 Z" fill="none" stroke="#9ad7cf" strokeWidth="2" />
      <circle cx="32" cy="50" r="3" fill="#f07167" />
    </>
  )
}
