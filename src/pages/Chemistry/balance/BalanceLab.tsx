import { useState } from 'react'
import {
  BALANCE_PUZZLES,
  elementOrder,
  equationBalanced,
  gcd,
  isSimplest,
  puzzleById,
  sideCounts,
} from '../../../data/chemistry/balance'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import Formula from '../shared/Formula'
import TryThis from '../shared/TryThis'
import '../labs.css'

const en = {
  title: 'Balance the equation',
  lead: 'Change the big numbers in front of each formula. Do not change the small numbers inside a formula: those belong to the substance.',
  left: 'Left',
  right: 'Right',
  element: 'Element',
  balanced: 'Balanced, in the smallest whole numbers.',
  multiple: 'Balanced. Every number can be divided by {n} and it still balances.',
  open: 'Not balanced yet. The red rows do not match.',
  show: 'Show the smallest numbers',
  less: 'Fewer',
  more: 'More',
  q: 'Why does the water equation need a 2 in front of H₂?',
  a: 'Each oxygen molecule is O₂, so it brings two oxygen atoms. One water molecule only has one. Two water molecules use both atoms, and that takes two H₂ as well.',
  setup: 'Open the water equation',
}
const rw: typeof en = {
  title: 'Tunganya ingano',
  lead: 'Hindura imibare minini iri imbere ya buri forimile. Ntuhindure imibare mito iri muri forimile: iyo ni iy’ikintu.',
  left: 'Ibumoso',
  right: 'Iburyo',
  element: 'Ikinyabutabire',
  balanced: 'Byatunganijwe, mu mibare mito yuzuye.',
  multiple: 'Byatunganijwe. Buri mubare ushobora kugabanywamo {n} kandi bikaguma bitungananye.',
  open: 'Ntibiratungana. Imirongo itukura ntisa.',
  show: 'Erekana imibare mito',
  less: 'Gabanya',
  more: 'Ongera',
  q: 'Kuki ingano y’amazi ikeneye 2 imbere ya H₂?',
  a: 'Buri molekile y’okisijeni ni O₂, bityo izana atomi z’okisijeni ebyiri. Molekile imwe y’amazi ifite imwe gusa. Molekile ebyiri z’amazi zikoresha atomi zombi, bityo zikenera na H₂ ebyiri.',
  setup: 'Fungura ingano y’amazi',
}

function Stepper({
  value,
  label,
  less,
  more,
  onChange,
}: {
  value: number
  label: string
  less: string
  more: string
  onChange: (next: number) => void
}) {
  return (
    <span className="stepper">
      <button type="button" aria-label={`${less} ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        −
      </button>
      <strong>{value}</strong>
      <button type="button" aria-label={`${more} ${label}`} disabled={value >= 8} onClick={() => onChange(value + 1)}>
        +
      </button>
    </span>
  )
}

export default function BalanceLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [id, setId] = useState(BALANCE_PUZZLES[0].id)
  const puzzle = puzzleById(id)
  const [coeffs, setCoeffs] = useState<number[]>(() => puzzle.solution.map(() => 1))
  const formulas = [...puzzle.left, ...puzzle.right]
  const leftCounts = sideCounts(puzzle.left, coeffs.slice(0, puzzle.left.length))
  const rightCounts = sideCounts(puzzle.right, coeffs.slice(puzzle.left.length))
  const symbols = elementOrder(formulas)
  const balanced = equationBalanced(puzzle, coeffs)
  const status = !balanced ? c.open : isSimplest(coeffs) ? c.balanced : c.multiple.replace('{n}', String(gcd(coeffs)))

  const open = (next: string) => {
    setId(next)
    setCoeffs(puzzleById(next).solution.map(() => 1))
  }
  const setAt = (index: number, value: number) => {
    setCoeffs((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)))
  }

  const term = (formula: string, index: number, showPlus: boolean) => (
    <span key={`${formula}-${index}`} className="term">
      {showPlus && <span aria-hidden="true">+</span>}
      <Stepper value={coeffs[index] ?? 1} label={formula} less={c.less} more={c.more} onChange={(value) => setAt(index, value)} />
      <Formula text={formula} />
    </span>
  )

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <div className="seg" role="group" aria-label={c.title}>
            {BALANCE_PUZZLES.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === id} onClick={() => open(item.id)}>
                {lang === 'rw' ? item.titleRw : item.title}
              </button>
            ))}
          </div>
          <div className="equation" aria-live="polite">
            {puzzle.left.map((formula, index) => term(formula, index, index > 0))}
            <span aria-hidden="true">→</span>
            {puzzle.right.map((formula, index) => term(formula, index + puzzle.left.length, index > 0))}
          </div>
          <p className="status">{status}</p>
          <div className="seg" style={{ marginTop: 12 }}>
            <button type="button" onClick={() => setCoeffs([...puzzle.solution])}>
              {c.show}
            </button>
          </div>
        </section>
        <aside className="bench-side">
          <table className="tally">
            <thead>
              <tr>
                <th>{c.element}</th>
                <th>{c.left}</th>
                <th>{c.right}</th>
              </tr>
            </thead>
            <tbody>
              {symbols.map((symbol) => {
                const left = leftCounts[symbol] ?? 0
                const right = rightCounts[symbol] ?? 0
                return (
                  <tr key={symbol} className={left === right ? 'ok' : 'bad'}>
                    <td>{symbol}</td>
                    <td>{left}</td>
                    <td>{right}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </aside>
      </div>
      <TryThis
        items={[
          {
            question: c.q,
            answer: c.a,
            action: { label: c.setup, run: () => open('water') },
          },
        ]}
      />
    </div>
  )
}
