import { useMemo, useState } from 'react'
import { indicatorColour, tintedLiquid, type IndicatorId } from '../../../data/chemistry/indicators'
import { equivalenceVolumeMl, moles, titrationPh } from '../../../data/chemistry/titration'
import { useCopy } from '../../../i18n/copy'
import { fixed } from '../shared/format'
import TryThis from '../shared/TryThis'
import '../labs.css'

const en = {
  title: 'Titrate a strong acid',
  lead: 'Hydrochloric acid in the flask, sodium hydroxide in the burette. This sketch is only for a strong acid and a strong base, so equal moles meet at pH 7.',
  acid: 'Acid concentration',
  base: 'Base concentration',
  added: 'Base added',
  flask: '25.0 mL of acid in the flask',
  before: 'Still acidic. The acid is in excess.',
  at: 'Equivalence. The moles match, so the pH is 7.',
  after: 'Now alkaline. The base is in excess.',
  eq: 'Equivalence at',
  acidMoles: 'Moles of acid',
  baseMoles: 'Moles of base',
  ph: 'pH',
  q: 'Phenolphthalein stays colourless in the acid and turns pink just after equivalence. Where on this run does the flask change?',
  a: 'With the starting 0.10 mol/L acid and base, equivalence is 25.0 mL. The pink appears once the pH passes about 8.2, a few drops after that point, not before it.',
  setup: 'Add 25 mL of base',
}
const rw: typeof en = {
  title: 'Pima aside ikomeye',
  lead: 'Aside y’idorokilorike iri mu icupa, idosikiside ya sodiyumu iri mu burete. Iki gishushanyo ni icy’aside ikomeye n’ibanze rikomeye gusa, bityo mole zingana zihurira kuri pH 7.',
  acid: 'Igipimo cy’aside',
  base: 'Igipimo cy’ibanze',
  added: 'Ibanze ryongewe',
  flask: '25.0 mL y’aside mu icupa',
  before: 'Ikiracyari aside. Aside iruta.',
  at: 'Ikigereranyo. Mole zihuye, bityo pH iri 7.',
  after: 'Ubu ni alikali. Ibanze riruta.',
  eq: 'Ikigereranyo kuri',
  acidMoles: 'Mole z’aside',
  baseMoles: 'Mole z’ibanze',
  ph: 'pH',
  q: 'Fenolfataleine isigara idafite ibara muri aside, ihinduka iroza nyuma gato y’ikigereranyo. Ni hehe ku iyi nzira icupa gihinduka?',
  a: 'Na 0.10 mol/L y’aside n’ibanze, ikigereranyo ni 25.0 mL. Iroza riboneka pH irenze hafi 8.2, amadoni make nyuma y’aho, si mbere.',
  setup: 'Ongeramo 25 mL y’ibanze',
}

function chartPoint(volume: number, ph: number): string {
  const x = 36 + (volume / 50) * 250
  const clamped = Math.min(14, Math.max(0, ph))
  const y = 12 + (1 - clamped / 14) * 140
  return `${x.toFixed(1)},${y.toFixed(1)}`
}

export default function TitrationLab() {
  const c = useCopy({ en, rw })
  const [acidM, setAcidM] = useState(0.1)
  const [baseM, setBaseM] = useState(0.1)
  const [added, setAdded] = useState(0)
  const ph = titrationPh(25, acidM, added, baseM)
  const colour = indicatorColour('phenolphthalein' as IndicatorId, ph)
  const eq = equivalenceVolumeMl(25, acidM, baseM)
  const stage = eq === null ? 'before' : Math.abs(added - eq) < 0.05 ? 'at' : added > eq ? 'after' : 'before'
  const points = useMemo(() => {
    const list: string[] = []
    for (let volume = 0; volume <= 50; volume += 0.5) list.push(chartPoint(volume, titrationPh(25, acidM, volume, baseM)))
    return list.join(' ')
  }, [acidM, baseM])
  const marker = chartPoint(added, ph)
  const [mx, my] = marker.split(',')

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <p className="quiet">{c.flask}</p>
          <label className="field">
            {c.acid}: {acidM.toFixed(2)} mol/L
            <input type="range" min={0.05} max={0.5} step={0.05} value={acidM} onChange={(event) => setAcidM(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.base}: {baseM.toFixed(2)} mol/L
            <input type="range" min={0.05} max={0.5} step={0.05} value={baseM} onChange={(event) => setBaseM(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.added}: {added.toFixed(1)} mL
            <input type="range" min={0} max={50} step={0.1} value={added} onChange={(event) => setAdded(Number(event.target.value))} />
          </label>
          <svg className="chart" viewBox="0 0 320 180" role="img" aria-label={`${c.ph} ${fixed(ph, 2)}`}>
            <line x1="36" y1="12" x2="36" y2="152" stroke="#9aa6b6" />
            <line x1="36" y1="152" x2="300" y2="152" stroke="#9aa6b6" />
            <text x="8" y="20" fill="#c5d0de" fontSize="11">
              14
            </text>
            <text x="14" y="86" fill="#c5d0de" fontSize="11">
              7
            </text>
            <text x="14" y="156" fill="#c5d0de" fontSize="11">
              0
            </text>
            <polyline points={points} fill="none" stroke="#4cddf3" strokeWidth="2" />
            {eq !== null && <line x1={36 + (eq / 50) * 250} y1="12" x2={36 + (eq / 50) * 250} y2="152" stroke="#f4f0e6" strokeDasharray="3 3" />}
            <circle cx={mx} cy={my} r="5" fill="#ff3fa4" />
          </svg>
        </section>
        <aside className="bench-side">
          <div className="beaker" aria-hidden="true">
            <i style={{ background: tintedLiquid(colour) }} />
          </div>
          <p>{stage === 'at' ? c.at : stage === 'after' ? c.after : c.before}</p>
          <ul className="stats">
            <li>
              <span>{c.ph}</span>
              <strong>{fixed(Math.min(14, Math.max(0, ph)), 2)}</strong>
            </li>
            <li>
              <span>{c.acidMoles}</span>
              <strong>{moles(acidM, 25).toFixed(4)}</strong>
            </li>
            <li>
              <span>{c.baseMoles}</span>
              <strong>{moles(baseM, added).toFixed(4)}</strong>
            </li>
            <li>
              <span>{c.eq}</span>
              <strong>{eq === null ? '—' : `${eq.toFixed(1)} mL`}</strong>
            </li>
          </ul>
        </aside>
      </div>
      <TryThis items={[{ question: c.q, answer: c.a, action: { label: c.setup, run: () => { setAcidM(0.1); setBaseM(0.1); setAdded(25) } } }]} />
    </div>
  )
}
