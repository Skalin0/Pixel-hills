import { ReactNode, useId, useState } from 'react'
import { useCopy } from '../../../i18n/copy'
import './tryThis.css'

const en = {
  title: 'Try this',
  show: 'Show answer',
  hide: 'Hide answer',
}
const rw: typeof en = {
  title: 'Gerageza ibi',
  show: 'Erekana igisubizo',
  hide: 'Hisha igisubizo',
}

export interface TryItem {
  question: ReactNode
  answer: ReactNode
  /** A button that sets the lab up for the question, e.g. "Show Na and K". */
  action?: { label: string; run: () => void }
}

export default function TryThis({ items, title }: { items: TryItem[]; title?: string }) {
  const c = useCopy({ en, rw })
  return (
    <section className="ctry" aria-label={title ?? c.title}>
      <h3 className="ctry-title">
        <span aria-hidden="true">?</span> {title ?? c.title}
      </h3>
      <ol className="ctry-list">
        {items.map((item, index) => (
          <TryRow key={index} item={item} show={c.show} hide={c.hide} />
        ))}
      </ol>
    </section>
  )
}

function TryRow({ item, show, hide }: { item: TryItem; show: string; hide: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <li className="ctry-item">
      <p className="ctry-q">{item.question}</p>
      <div className="ctry-actions">
        {item.action && (
          <button type="button" className="ctry-btn ctry-btn-action" onClick={item.action.run}>
            {item.action.label}
          </button>
        )}
        <button type="button" className="ctry-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          {open ? hide : show}
        </button>
      </div>
      <div id={id} className="ctry-a" hidden={!open}>
        {item.answer}
      </div>
    </li>
  )
}
