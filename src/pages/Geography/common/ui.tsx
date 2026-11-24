import { ReactNode, useId, useState } from 'react'
import { useCopy } from '../../../i18n/copy'
import './common.css'

const en = {
  tryThis: 'Try this',
  show: 'Show answer',
  hide: 'Hide answer',
  source: 'Source',
}

const rw: typeof en = {
  tryThis: 'Gerageza',
  show: 'Erekana igisubizo',
  hide: 'Hisha igisubizo',
  source: 'Inkomoko',
}

export function TryThis({ question, answer }: { question: ReactNode; answer: ReactNode }) {
  const c = useCopy({ en, rw })
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="gx-try">
      <p className="gx-try-q">
        <strong>{c.tryThis}: </strong>
        {question}
      </p>
      <button type="button" className="gx-btn gx-try-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>
        {open ? c.hide : c.show}
      </button>
      <p id={id} className="gx-try-a" hidden={!open}>
        {answer}
      </p>
    </div>
  )
}

export interface Option<T extends string> {
  value: T
  label: ReactNode
  disabled?: boolean
}

/** A row of toggle buttons where one is on. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  wrap = true,
}: {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  wrap?: boolean
}) {
  return (
    <div className={`gx-seg${wrap ? '' : ' gx-seg-scroll'}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="gx-btn"
          aria-pressed={option.value === value}
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function Source({ children }: { children: ReactNode }) {
  const c = useCopy({ en, rw })
  return (
    <p className="gx-source">
      {c.source}: {children}
    </p>
  )
}

export interface LegendItem {
  color: string
  label: string
  hatch?: boolean
}

export function ClassLegend({ title, items }: { title: string; items: LegendItem[] }) {
  return (
    <div className="gx-legend">
      <span className="gx-legend-title">{title}</span>
      <ul>
        {items.map((item) => (
          <li key={item.label}>
            <span className={`gx-swatch${item.hatch ? ' gx-swatch-hatch' : ''}`} style={{ backgroundColor: item.color }} aria-hidden />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
