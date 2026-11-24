import { useMemo, useState } from 'react'
import { districtCensus, NATIONAL_POPULATION } from '../../../data/geography/census'
import { useCopy } from '../../../i18n/copy'
import { ClassLegend, Segmented, Source, TryThis } from '../common/ui'
import DistrictMap from '../common/DistrictMap'
import { classIndex, classRanges, paletteFor, PALETTES, quantileBreaks } from '../common/classify'
import { formatNumber, formatSigned } from '../common/format'
import { CensusYear, density, fastestGrowth, growthPercent, nationalPopulation, population, rankBy } from './stats'

type Metric = 'people' | 'density' | 'growth'

const YEARS: CensusYear[] = [2002, 2012, 2022]

export default function PopulationLab() {
  const c = useCopy({ en, rw })
  const [metric, setMetric] = useState<Metric>('density')
  const [year, setYear] = useState<CensusYear>(2022)
  const [selected, setSelected] = useState('Gasabo')

  const valueOf = (name: string) => {
    const row = districtCensus.find((item) => item.name === name)
    if (!row) return 0
    if (metric === 'growth') return growthPercent(row)
    if (metric === 'density') return density(row, year)
    return population(row, year)
  }

  const breaks = useMemo(() => quantileBreaks(districtCensus.map((row) => valueOf(row.name)), 5), [metric, year])
  const colors = paletteFor(metric === 'growth' ? PALETTES.warm : PALETTES.viridis, breaks.length + 1)
  const ranges = classRanges(breaks)
  const row = districtCensus.find((item) => item.name === selected) ?? districtCensus[0]
  const fastest = fastestGrowth(districtCensus)
  const people = population(row, year)
  const share = (row.pop2022 / NATIONAL_POPULATION.pop2022) * 100

  return (
    <div className="gx-split">
      <div className="gx-card">
        <div className="gx-row">
          <Segmented
            label={c.metric}
            value={metric}
            onChange={setMetric}
            options={[
              { value: 'density', label: c.density },
              { value: 'people', label: c.people },
              { value: 'growth', label: c.growth },
            ]}
          />
          {metric !== 'growth' ? (
            <Segmented
              label={c.year}
              value={String(year) as `${CensusYear}`}
              onChange={(value) => setYear(Number(value) as CensusYear)}
              options={YEARS.map((item) => ({ value: String(item) as `${CensusYear}`, label: String(item) }))}
            />
          ) : null}
        </div>
        <DistrictMap
          label={c.mapLabel}
          selected={selected}
          onSelect={setSelected}
          fill={(name) => colors[classIndex(valueOf(name), breaks)]}
          describe={(name) => `${name}: ${formatNumber(valueOf(name), metric === 'people' ? 0 : 1)}`}
        />
        <ClassLegend
          title={metric === 'growth' ? c.growth : metric === 'density' ? c.perKm : c.people}
          items={ranges.map((range, index) => ({
            color: colors[index],
            label: rangeLabel(range.from, range.to, metric === 'people' ? 0 : 0),
          }))}
        />
        <label className="gx-field">
          <span>{c.choose}</span>
          <select value={selected} onChange={(event) => setSelected(event.target.value)}>
            {districtCensus.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <aside className="gx-readout">
        <h3>{row.name}</h3>
        <p>{c.rank.replace('{n}', String(rankBy(districtCensus, (item) => valueOf(item.name), row.name)))}</p>
        <div className="gx-stats">
          <div className="gx-stat">
            <span>{year}</span>
            <strong>{formatNumber(people)}</strong>
          </div>
          <div className="gx-stat">
            <span>{c.perKm}</span>
            <strong>{formatNumber(density(row, year), 0)}</strong>
          </div>
          <div className="gx-stat">
            <span>{c.since2012}</span>
            <strong>{formatSigned(growthPercent(row), 0)}%</strong>
          </div>
          <div className="gx-stat">
            <span>{c.share}</span>
            <strong>{formatNumber(share, 1)}%</strong>
          </div>
        </div>
        <p>
          {c.national
            .replace('{pop}', formatNumber(nationalPopulation(2022)))
            .replace('{urban}', formatNumber(NATIONAL_POPULATION.urban2022))
            .replace('{young}', formatNumber(NATIONAL_POPULATION.under15In2022))}
        </p>
        <TryThis
          question={c.question}
          answer={c.answer.replace('{name}', fastest.name).replace('{pct}', formatNumber(growthPercent(fastest), 0))}
        />
        <Source>{c.source}</Source>
      </aside>
    </div>
  )
}

function rangeLabel(from: number | null, to: number | null, digits: number): string {
  if (from === null) return `< ${formatNumber(to ?? 0, digits)}`
  if (to === null) return `≥ ${formatNumber(from, digits)}`
  return `${formatNumber(from, digits)}–${formatNumber(to, digits)}`
}

const en = {
  metric: 'What to colour',
  year: 'Census year',
  people: 'People',
  density: 'People per km²',
  growth: 'Growth, 2012–2022',
  perKm: 'People per km²',
  mapLabel: 'Districts of Rwanda coloured by population',
  choose: 'District',
  rank: 'Rank {n} of 30 on the measure you chose. Rank 1 is the highest.',
  since2012: 'Change since 2012',
  share: 'Share of Rwanda, 2022',
  national:
    'On 15 August 2022 the census counted {pop} people. About {urban} lived in towns, and {young} were under 15. The east is less crowded per square kilometre, but several eastern districts grew fastest.',
  question: 'Which district’s population grew by the largest percent from 2012 to 2022?',
  answer: '{name}, up about {pct} percent. Percent growth is not the same as the most new people: a smaller district can lead the percent while Kigali adds more people.',
  source: 'National Institute of Statistics of Rwanda, population censuses of 2002, 2012 and 2022. Areas are measured from the district outlines and include lake water inside a district.',
}

const rw: typeof en = {
  metric: 'Icyo ushaka kureba',
  year: 'Umwaka w’ibarura',
  people: 'Abaturage',
  density: 'Abaturage kuri km²',
  growth: 'Ukwiyongera, 2012–2022',
  perKm: 'Abaturage kuri km²',
  mapLabel: 'Uturere twa Rwanda twanditse ukurikije abaturage',
  choose: 'Akarere',
  rank: 'Umwanya wa {n} muri 30 ku kintu wahisemo. Umwanya wa 1 ni uwo hejuru.',
  since2012: 'Impinduka kuva 2012',
  share: 'Igice cya Rwanda, 2022',
  national:
    'Ku wa 15 Kanama 2022 ibarura ribaruye abantu {pop}. Hafi {urban} baba mu mijyi, na {young} bari munsi y’imyaka 15. Iburasirazuba ntibuzuye ku kilometero kare, ariko uturere twinshi two muri icyo gihugu cyiyongereye vuba.',
  question: 'Ni akahe karere abaturage bariyongereyeho ku ijana kuva 2012 kugeza 2022?',
  answer:
    '{name}, abariyongereye hafi {pct} ku ijana. Kwiyongera ku ijana si uko nyine n’abantu benshi bashya: akarere gato gashobora kuba imbere ku ijana, mu gihe Kigali yongeraho abantu benshi.',
  source:
    'Ikigo cy’Igihugu cy’Ibarurishamibare, ibarura ry’abaturage rya 2002, 2012 na 2022. Ubuso bupimwa ku mipaka y’uturere, harimo n’amazi y’ikiyaga ari mu karere.',
}
