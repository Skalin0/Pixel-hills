import { useState } from 'react'
import { COLOUR_NAMES, indicatorColour, tintedLiquid, type IndicatorId } from '../../../data/chemistry/indicators'
import { acidityOf, hydrogenIonConcentration, nearestExample, PH_EXAMPLES } from '../../../data/chemistry/phScale'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import { sciNotation } from '../shared/format'
import TryThis from '../shared/TryThis'
import '../labs.css'

const INDICATORS: IndicatorId[] = ['universal', 'litmus', 'phenolphthalein', 'methyl-orange', 'red-cabbage']

const en = {
  title: 'pH scale',
  lead: 'pH 7 is neutral. Lower than 7 is acidic. Higher than 7 is alkaline. One pH step multiplies the hydrogen-ion concentration by ten.',
  slider: 'pH',
  indicator: 'Indicator',
  universal: 'Universal indicator',
  litmus: 'Litmus',
  phenolphthalein: 'Phenolphthalein',
  methyl: 'Methyl orange',
  cabbage: 'Red cabbage',
  colour: 'Colour',
  kind: 'Type',
  acid: 'Acid',
  neutral: 'Neutral',
  alkali: 'Alkali',
  ions: 'Hydrogen ions, mol/L',
  like: 'Close to',
  jumps: 'Try a household liquid',
  q: 'Lemon juice is about pH 2 and soapy water is about pH 10. Which has more hydrogen ions, and by how many times?',
  a: 'The lemon juice. The gap is 8 pH steps, and each step is a factor of ten, so the lemon juice has about 100 million times more hydrogen ions.',
  lemon: 'Set lemon juice',
}
const rw: typeof en = {
  title: 'Igipimo cya pH',
  lead: 'pH 7 ni impuzandengo. Munsi ya 7 ni aside. Hejuru ya 7 ni alikali. Intambwe imwe ya pH igwiza igipimo cy’ioni za idrojeni incuro icumi.',
  slider: 'pH',
  indicator: 'Ikimenyetso',
  universal: 'Ikimenyetso rusange',
  litmus: 'Litimusi',
  phenolphthalein: 'Fenolfataleine',
  methyl: 'Metili oranje',
  cabbage: 'Ibishyimbo bitukura',
  colour: 'Ibara',
  kind: 'Ubwoko',
  acid: 'Aside',
  neutral: 'Impuzandengo',
  alkali: 'Alikali',
  ions: 'Ioni za idrojeni, mol/L',
  like: 'Hafi ya',
  jumps: 'Gerageza ikintu cyo mu rugo',
  q: 'Umutobe w’indimu uri hafi pH 2, amazi y’isabune ari hafi pH 10. Ni ikihe gifite ioni za idrojeni nyinshi, kandi incuro zingahe?',
  a: 'Umutobe w’indimu. Itandukaniro ni intambwe 8 za pH, kandi buri ntambwe ni incuro icumi, bityo umutobe w’indimu ufite hafi incuro 100,000,000 z’ioni za idrojeni.',
  lemon: 'Shyira umutobe w’indimu',
}

export default function PhLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [ph, setPh] = useState(7)
  const [indicator, setIndicator] = useState<IndicatorId>('universal')
  const colour = indicatorColour(indicator, ph)
  const kind = acidityOf(ph)
  const example = nearestExample(ph)
  const names: Record<IndicatorId, string> = {
    universal: c.universal,
    litmus: c.litmus,
    phenolphthalein: c.phenolphthalein,
    'methyl-orange': c.methyl,
    'red-cabbage': c.cabbage,
  }
  const kindLabel = kind === 'acid' ? c.acid : kind === 'alkali' ? c.alkali : c.neutral

  return (
    <div>
      <div className="bench" style={{ gridTemplateColumns: '1fr' }}>
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <label className="field">
            {c.slider}: {ph.toFixed(1)}
            <input
              type="range"
              min={0}
              max={14}
              step={0.1}
              value={ph}
              aria-valuetext={ph.toFixed(1)}
              onChange={(event) => setPh(Number(event.target.value))}
            />
          </label>
          <label className="field">
            {c.indicator}
            <select value={indicator} onChange={(event) => setIndicator(event.target.value as IndicatorId)}>
              {INDICATORS.map((id) => (
                <option key={id} value={id}>
                  {names[id]}
                </option>
              ))}
            </select>
          </label>
          <div className="beaker" aria-hidden="true">
            <i style={{ background: tintedLiquid(colour) }} />
          </div>
          <ul className="stats">
            <li>
              <span>{c.kind}</span>
              <strong>{kindLabel}</strong>
            </li>
            <li>
              <span>{c.colour}</span>
              <strong>{COLOUR_NAMES[colour.name][lang]}</strong>
            </li>
            <li>
              <span>{c.ions}</span>
              <strong>{sciNotation(hydrogenIonConcentration(ph))}</strong>
            </li>
            <li>
              <span>{c.like}</span>
              <strong>{lang === 'rw' ? example.rw : example.en}</strong>
            </li>
          </ul>
          <p className="quiet">{c.jumps}</p>
          <div className="seg">
            {PH_EXAMPLES.map((item) => (
              <button key={item.id} type="button" aria-pressed={example.id === item.id && Math.abs(item.ph - ph) < 0.05} onClick={() => setPh(item.ph)}>
                {lang === 'rw' ? item.rw : item.en}
              </button>
            ))}
          </div>
        </section>
      </div>
      <TryThis
        items={[
          {
            question: c.q,
            answer: c.a,
            action: { label: c.lemon, run: () => setPh(2.3) },
          },
        ]}
      />
    </div>
  )
}
