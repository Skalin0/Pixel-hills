import { CSSProperties, KeyboardEvent, useMemo, useRef, useState } from 'react'
import type { ElementInfo } from '../../../data/chemistry/elementInfo'

export interface CellLook {
  background: string
  color: string
  /** Shown under the symbol on big tiles, e.g. "227". */
  note?: string
  noData?: boolean
}

interface MiniTableProps {
  elements: ElementInfo[]
  picked: number[]
  big: boolean
  label: string
  cellLabel: (info: ElementInfo) => string
  look?: (info: ElementInfo) => CellLook | null
  onPick: (info: ElementInfo) => void
  /** Lets the trend map show which cell was opened last. */
  current?: number | null
}

export default function MiniTable({ elements, picked, big, label, cellLabel, look, onPick, current = null }: MiniTableProps) {
  const [focusNumber, setFocusNumber] = useState<number>(picked[0] ?? 1)
  const gridRef = useRef<HTMLDivElement>(null)
  const byPlace = useMemo(() => {
    const map = new Map<string, ElementInfo>()
    for (const item of elements) map.set(`${item.row}-${item.column}`, item)
    return map
  }, [elements])

  const move = (from: ElementInfo, dRow: number, dCol: number): ElementInfo | null => {
    let row = from.row
    let col = from.column
    for (let step = 0; step < 18; step += 1) {
      row += dRow
      col += dCol
      if (row === 8) row += dRow
      if (row < 1 || row > 10 || col < 1 || col > 18) return null
      const found = byPlace.get(`${row}-${col}`)
      if (found) return found
    }
    return null
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, info: ElementInfo) => {
    let next: ElementInfo | null = null
    if (event.key === 'ArrowRight') next = move(info, 0, 1)
    else if (event.key === 'ArrowLeft') next = move(info, 0, -1)
    else if (event.key === 'ArrowDown') next = move(info, 1, 0)
    else if (event.key === 'ArrowUp') next = move(info, -1, 0)
    else if (event.key === 'Home') next = elements[0]
    else if (event.key === 'End') next = elements[elements.length - 1]
    else return
    event.preventDefault()
    if (!next) return
    setFocusNumber(next.number)
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-z="${next.number}"]`)?.focus()
  }

  return (
    <div className={`cmp-table-scroll${big ? ' big' : ''}`}>
      <div className="cmp-table" role="group" aria-label={label} ref={gridRef}>
        {elements.map((info) => {
          const isPicked = picked.includes(info.number)
          const custom = look?.(info) ?? null
          const style: CSSProperties = {
            gridColumn: info.column,
            gridRow: info.row,
            ...(custom
              ? { backgroundColor: custom.background, color: custom.color, borderColor: isPicked ? '#ffffff' : 'transparent' }
              : ({ '--cat': `var(--${info.category})` } as CSSProperties)),
          }
          return (
            <button
              key={info.number}
              type="button"
              data-z={info.number}
              className={`cmp-cell${custom ? ' heat' : ''}${custom?.noData ? ' nodata' : ''}${isPicked ? ' picked' : ''}${current === info.number ? ' current' : ''}`}
              style={style}
              aria-label={cellLabel(info)}
              aria-pressed={custom ? undefined : isPicked}
              tabIndex={info.number === focusNumber ? 0 : -1}
              onFocus={() => setFocusNumber(info.number)}
              onClick={() => onPick(info)}
              onKeyDown={(event) => onKeyDown(event, info)}
            >
              <span className="cmp-cell-z" aria-hidden="true">
                {info.number}
              </span>
              <span className="cmp-cell-sym" aria-hidden="true">
                {info.symbol}
              </span>
              {custom?.note && (
                <span className="cmp-cell-note" aria-hidden="true">
                  {custom.note}
                </span>
              )}
            </button>
          )
        })}
        <span className="cmp-fblock-mark" style={{ gridColumn: 3, gridRow: 6 }} aria-hidden="true">
          57–71
        </span>
        <span className="cmp-fblock-mark" style={{ gridColumn: 3, gridRow: 7 }} aria-hidden="true">
          89–103
        </span>
      </div>
    </div>
  )
}
