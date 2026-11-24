import { useMemo, useState } from 'react'
import { CROPS, Crop, SAS_SEASON, districtProduction, nationalProduction, teaFactories } from '../../../data/geography/agriculture'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import { ClassLegend, Segmented, Source, TryThis } from '../common/ui'
import DistrictMap from '../common/DistrictMap'
import { findDistrict } from '../common/districts'
import { classIndex, classRanges, paletteFor, PALETTES, quantileBreaks } from '../common/classify'
import { formatNumber } from '../common/format'

const CROP_LABEL: Record<Crop, { en: string; rw: string }> = {
  maize: { en: 'Maize', rw: 'Ibigori' },
  rice: { en: 'Rice', rw: 'Umuceri' },
  cassava: { en: 'Cassava', rw: 'Imyumbati' },
  sweetPotato: { en: 'Sweet potato', rw: 'Ibijumba' },
  irishPotato: { en: 'Irish potato', rw: 'Ibirayi' },
  banana: { en: 'Banana', rw: 'Ibitoki' },
  beans: { en: 'Beans', rw: 'Ibishyimbo' },
  sorghum: { en: 'Sorghum', rw: 'Amasaka' },
  wheat: { en: 'Wheat', rw: 'Ingano' },
}

export default function FarmingLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [crop, setCrop] = useState<Crop>('irishPotato')
  const [selected, setSelected] = useState('Nyabihu')

  const tonnes = (name: string) => districtProduction[name]?.[crop] ?? 0
  const positive = useMemo(
    () => Object.values(districtProduction).map((row) => row[crop]).filter((value) => value > 0),
    [crop],
  )
  const breaks = useMemo(() => quantileBreaks(positive, 5), [positive])
  const colors = paletteFor(PALETTES.greens, Math.max(1, breaks.length + 1))
  const ranges = classRanges(breaks)
  const top = Object.entries(districtProduction).sort((a, b) => b[1][crop] - a[1][crop])[0]
  const here = tonnes(selected)
  const national = nationalProduction[crop]
  const factories = teaFactories.filter((factory) => factory.district === selected)
  const label = lang === 'rw' ? CROP_LABEL[crop].rw : CROP_LABEL[crop].en

  return (
    <div className="gx-split">
      <div className="gx-card">
        <Segmented
          label={c.crop}
          value={crop}
          onChange={setCrop}
          options={CROPS.map((item) => ({ value: item, label: lang === 'rw' ? CROP_LABEL[item].rw : CROP_LABEL[item].en }))}
        />
        <DistrictMap
          label={c.mapLabel}
          selected={selected}
          onSelect={setSelected}
          fill={(name) => (tonnes(name) === 0 ? '#2a3140' : colors[classIndex(tonnes(name), breaks)])}
          hatched={(name) => tonnes(name) === 0}
          describe={(name) => `${name}: ${formatNumber(tonnes(name))} t`}
        >
          {teaDots()}
        </DistrictMap>
        <ClassLegend
          title={c.tonnes}
          items={[
            ...ranges.map((range, index) => ({ color: colors[index], label: rangeLabel(range.from, range.to) })),
            { color: '#2a3140', label: c.none, hatch: true },
          ]}
        />
        <p className="gx-note">{c.teaNote}</p>
      </div>
      <aside className="gx-readout">
        <h3>
          {selected} · {label}
        </h3>
        <div className="gx-stats">
          <div className="gx-stat">
            <span>{SAS_SEASON}</span>
            <strong>{formatNumber(here)} t</strong>
          </div>
          <div className="gx-stat">
            <span>{c.ofCountry}</span>
            <strong>{national === 0 ? '—' : `${formatNumber((here / national) * 100, 1)}%`}</strong>
          </div>
          <div className="gx-stat">
            <span>{c.country}</span>
            <strong>{formatNumber(national)} t</strong>
          </div>
          <div className="gx-stat">
            <span>{c.top}</span>
            <strong>{top[0]}</strong>
          </div>
        </div>
        <p>{factories.length === 0 ? c.noTea : c.tea.replace('{n}', String(factories.length)).replace('{list}', factories.map((factory) => factory.name).join(', '))}</p>
        <TryThis question={c.question} answer={c.answer} />
        <Source>{c.source}</Source>
      </aside>
    </div>
  )
}

function teaDots() {
  const grouped = new Map<string, number>()
  return teaFactories.map((factory) => {
    const district = findDistrict(factory.district)
    if (!district) return null
    const n = grouped.get(factory.district) ?? 0
    grouped.set(factory.district, n + 1)
    const angle = (n / 4) * Math.PI * 2
    const x = district.point[0] + Math.cos(angle) * 4
    const y = district.point[1] + Math.sin(angle) * 4
    return <circle key={factory.name} cx={x} cy={y} r={2.2} fill="#f6ae4b" stroke="#101820" strokeWidth={0.6} pointerEvents="none" />
  })
}

function rangeLabel(from: number | null, to: number | null): string {
  if (from === null && to === null) return '0'
  if (from === null) return `< ${formatNumber(to ?? 0)}`
  if (to === null) return `≥ ${formatNumber(from)}`
  return `${formatNumber(from)}–${formatNumber(to)}`
}

const en = {
  crop: 'Crop',
  mapLabel: 'Crop production by district',
  tonnes: 'Tonnes',
  none: 'None recorded',
  teaNote: 'Orange dots are tea factories. Tea is an export crop and is not in this season’s tonne table.',
  ofCountry: 'Share of the country',
  country: 'Rwanda',
  top: 'Most tonnes',
  noTea: 'No tea factory is listed in this district.',
  tea: '{n} tea factories: {list}.',
  question: 'Why do Nyabihu and Rubavu grow so much Irish potato, while Nyagatare grows maize and banana?',
  answer:
    'Irish potato prefers the cool volcanic soils under the Virunga volcanoes. Nyagatare is lower and warmer, on the eastern plains, so maize, banana and sorghum do better there. The map is one season, not the whole year.',
  source:
    'National Institute of Statistics of Rwanda, Seasonal Agricultural Survey, Season A 2026 (September 2025 to February 2026), district production. Tea factory districts are from the National Agricultural Export Development Board list.',
}

const rw: typeof en = {
  crop: 'Igihingwa',
  mapLabel: 'Umusaruro w’igihingwa ku karere',
  tonnes: 'Toni',
  none: 'Nta na kimwe cyanditswe',
  teaNote: 'Utudomo tw’oranje ni uruganda rwa icyayi. Icyayi ni igihingwa cyo kohereza mu mahanga, ntikiri muri iyi mbonerahamwe ya toni.',
  ofCountry: 'Igice cy’igihugu',
  country: 'Rwanda',
  top: 'Toni nyinshi',
  noTea: 'Nta ruganda rwa icyayi rwanditswe muri aka karere.',
  tea: 'Inganda {n} za icyayi: {list}.',
  question: 'Kuki Nyabihu na Rubavu bingana ibirayi byinshi, mu gihe Nyagatare ihinga ibigori n’ibitoki?',
  answer:
    'Ibirayi bikunda ubutaka bukonje bw’ibirunga. Nyagatare iri hasi kandi irushaho gushyuha, ku buso bw’iburasirazuba, ni yo mpamvu ibigori, ibitoki n’amasaka bikunda. Iyi ikarita ni igihembwe kimwe, si umwaka wose.',
  source:
    'Ikigo cy’Igihugu cy’Ibarurishamibare, Ubushakashatsi bw’ubuhinzi bw’igihembwe, Igihembwe A 2026 (Nzeri 2025 kugeza Gashyantare 2026). Inganda za icyayi ziva ku rutonde rwa NAEB.',
}
