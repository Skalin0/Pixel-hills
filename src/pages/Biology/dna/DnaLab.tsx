import { useState } from 'react'
import { complementStrand, gcFraction, hydrogenBonds } from '../../../data/biology/dna'
import { useCopy } from '../../../i18n/copy'
import TryThis from '../../Chemistry/shared/TryThis'
import '../labs.css'

const COLOUR: Record<string, string> = { A: '#ecbe59', T: '#4cddf3', G: '#3ecf8e', C: '#f87171' }

const en = {
  title: 'DNA base pairs',
  lead: 'Type a strand using A, T, G and C. Adenine pairs with thymine using two hydrogen bonds. Guanine pairs with cytosine using three. The two strands run in opposite directions.',
  strand: 'Your strand',
  pair: 'Paired strand',
  bonds: 'Hydrogen bonds',
  gc: 'G and C',
  bad: 'Use only the letters A, T, G and C.',
  empty: 'Type a few bases to see the pair.',
  q: 'A strand reads ATG. What is the other strand, and why is a G–C pair harder to pull apart than an A–T pair?',
  a: 'The pair is TAC. Guanine and cytosine share three hydrogen bonds. Adenine and thymine share two, so a G–C pair holds on more tightly.',
  setup: 'Set the strand to ATG',
}
const rw: typeof en = {
  title: 'Amakosa ya DNA',
  lead: 'Andika umurongo ukoresheje A, T, G na C. Adenine ihura na thymine ikoresheje amakosa abiri ya hidrojeni. Guanine ihura na cytosine ikoresheje atatu. Imirongo ibiri igenda mu nzira zitandukanye.',
  strand: 'Umurongo wawe',
  pair: 'Umurongo wawuhuje',
  bonds: 'Amakosa ya hidrojeni',
  gc: 'G na C',
  bad: 'Koresha inyuguti A, T, G na C gusa.',
  empty: 'Andika amabaze make kugira ngo ubone uwahuje.',
  q: 'Umurongo usoma ATG. Undi murongo ni uwuhe, kandi kuki aka-G–C gakomeye gukurwaho kurusha aka-A–T?',
  a: 'Uwuhuje ni TAC. Guanine na cytosine basangira amakosa atatu ya hidrojeni. Adenine na thymine basangira abiri, bityo aka-G–C gakomeza gufatana kurushaho.',
  setup: 'Shyira umurongo kuri ATG',
}

export default function DnaLab() {
  const c = useCopy({ en, rw })
  const [text, setText] = useState('ATGCGT')
  const clean = text.toUpperCase().replace(/[^ATGC]/g, '')
  const pair = complementStrand(clean)
  const bonds = hydrogenBonds(clean)
  const gc = gcFraction(clean)
  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <label className="field">
            {c.strand}
            <input
              type="text"
              value={text}
              maxLength={18}
              spellCheck={false}
              autoCapitalize="characters"
              onChange={(event) => setText(event.target.value.toUpperCase().replace(/[^ATGC]/g, '').slice(0, 18))}
            />
          </label>
          <svg className="chart" viewBox="0 0 360 220" role="img" aria-label={c.title}>
            <path d={helix(40)} fill="none" stroke="#9aa6b6" strokeWidth="3" />
            <path d={helix(210)} fill="none" stroke="#c5cedb" strokeWidth="3" />
            {clean.split('').map((base, index) => {
              const y = 28 + index * (160 / Math.max(clean.length, 1))
              const mate = pair?.[index] ?? ''
              return (
                <g key={`${base}-${index}`}>
                  <line x1="70" y1={y} x2="250" y2={y} stroke={COLOUR[base]} strokeWidth={base === 'G' || base === 'C' ? 4 : 2} />
                  <circle cx="70" cy={y} r="11" fill={COLOUR[base]} />
                  <circle cx="250" cy={y} r="11" fill={COLOUR[mate] ?? '#888'} />
                  <text x="70" y={y + 4} textAnchor="middle" fontSize="11" fill="#101318">
                    {base}
                  </text>
                  <text x="250" y={y + 4} textAnchor="middle" fontSize="11" fill="#101318">
                    {mate}
                  </text>
                </g>
              )
            })}
          </svg>
        </section>
        <aside className="bench-side">
          <p className="strand">{clean || '—'}</p>
          <p className="strand">{pair || '—'}</p>
          <ul className="stats">
            <li>
              <span>{c.bonds}</span>
              <strong>{bonds === null || clean.length === 0 ? '—' : bonds}</strong>
            </li>
            <li>
              <span>{c.gc}</span>
              <strong>{gc === null ? '—' : `${Math.round(gc * 100)}%`}</strong>
            </li>
          </ul>
          <p className="quiet">{clean.length === 0 ? c.empty : c.lead}</p>
        </aside>
      </div>
      <TryThis items={[{ question: c.q, answer: c.a, action: { label: c.setup, run: () => setText('ATG') } }]} />
    </div>
  )
}

function helix(x: number): string {
  const points: string[] = []
  for (let i = 0; i <= 24; i += 1) {
    const y = 16 + i * 8
    const wave = Math.sin(i * 0.55) * 16
    points.push(`${i === 0 ? 'M' : 'L'}${x + wave} ${y}`)
  }
  return points.join(' ')
}
