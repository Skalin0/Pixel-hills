import { CSSProperties, KeyboardEvent, ReactNode, useCallback, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './labTabs.css'

export interface LabEntry {
  /** Also the URL hash, so a link such as /physics#waves opens that lab. */
  id: string
  label: string
  /** One or two sentences under the lab's heading. */
  blurb: string
  render: () => ReactNode
  /** Drops the panel's frame, for labs that are already laid out as cards. */
  bare?: boolean
}

/** The open lab lives in the URL hash. Switching labs replaces the entry, so Back leaves the page. */
export function useLabHash(ids: readonly string[], fallback: string): [string, (id: string) => void] {
  const location = useLocation()
  const navigate = useNavigate()
  const fromHash = decodeURIComponent(location.hash.replace(/^#/, ''))
  const active = ids.includes(fromHash) ? fromHash : fallback
  const select = useCallback(
    (id: string) => {
      navigate({ pathname: location.pathname, search: location.search, hash: id === fallback ? '' : id }, { replace: true })
    },
    [navigate, location.pathname, location.search, fallback],
  )
  return [active, select]
}

interface LabTabsProps {
  labs: LabEntry[]
  active: string
  onSelect: (id: string) => void
  /** Names the tab list for screen readers. */
  label: string
  /** Colour of the selected tab, e.g. 'var(--noble-gas)'. */
  accent: string
}

export function LabTabs({ labs, active, onSelect, label, accent }: LabTabsProps) {
  const current = labs.find((lab) => lab.id === active) ?? labs[0]
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tab = listRef.current?.querySelector<HTMLButtonElement>(`[data-lab="${current.id}"]`)
    if (!tab || !listRef.current) return
    const list = listRef.current
    const left = tab.offsetLeft - list.offsetLeft
    if (left < list.scrollLeft || left + tab.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: Math.max(0, left - 16) })
    }
  }, [current.id])

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1
    if (event.key === 'ArrowRight') next = (index + 1) % labs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + labs.length) % labs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = labs.length - 1
    if (next < 0) return
    event.preventDefault()
    onSelect(labs[next].id)
    listRef.current?.querySelector<HTMLButtonElement>(`[data-lab="${labs[next].id}"]`)?.focus()
  }

  return (
    <div className="lab-tabs" style={{ '--lab-accent': accent } as CSSProperties}>
      <div className="lab-tablist" role="tablist" aria-label={label} ref={listRef}>
        {labs.map((lab, index) => {
          const selected = lab.id === current.id
          return (
            <button
              key={lab.id}
              type="button"
              role="tab"
              id={`lab-tab-${lab.id}`}
              data-lab={lab.id}
              aria-selected={selected}
              aria-controls={`lab-panel-${lab.id}`}
              tabIndex={selected ? 0 : -1}
              className={`lab-tab${selected ? ' active' : ''}`}
              onClick={() => onSelect(lab.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              {lab.label}
            </button>
          )
        })}
      </div>
      <section
        key={current.id}
        className={`lab-panel${current.bare ? ' bare' : ''}`}
        role="tabpanel"
        id={`lab-panel-${current.id}`}
        aria-labelledby={`lab-tab-${current.id}`}
      >
        <header className="lab-panel-head">
          <h2>{current.label}</h2>
          <p>{current.blurb}</p>
        </header>
        {current.render()}
      </section>
    </div>
  )
}
