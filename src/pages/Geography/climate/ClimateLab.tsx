import { useState } from 'react'
import { SEASONS, climateStations } from '../../../data/geography/climate'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import { fromMap, toMap } from '../../../maps/projection'
import { Source, TryThis } from '../common/ui'
import DistrictMap from '../common/DistrictMap'
import { findDistrict } from '../common/districts'
import { formatNumber } from '../common/format'
import { MONTHS_EN, MONTHS_RW, annualRain, extremeMonth, meanTemperature, seasonOf } from './stats'

export default function ClimateLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const months = lang === 'rw' ? MONTHS_RW : MONTHS_EN
  const [stationId, setStationId] = useState('kigali')
  const station = climateStations.find((item) => item.id === stationId) ?? climateStations[0]
  const rain = annualRain(station)
  const mean = meanTemperature(station)
  const driest = extremeMonth(station.rainMm, 'min')
  const wettest = extremeMonth(station.rainMm, 'max')
  const maxRain = Math.max(...climateStations.flatMap((item) => item.rainMm))

  return (
    <div className="gx-split">
      <div className="gx-card">
        <DistrictMap
          label={c.mapLabel}
          selected={station.district}
          fill={(name) => (name === station.district ? '#1fa187' : '#243044')}
          onSelect={(name) => {
            const district = findDistrict(name)
            if (!district) return
            const { lon, lat } = fromMap(district.point[0], district.point[1])
            let best = climateStations[0]
            let bestKm = Infinity
            for (const item of climateStations) {
              const km = (item.lon - lon) ** 2 + (item.lat - lat) ** 2
              if (km < bestKm) {
                best = item
                bestKm = km
              }
            }
            setStationId(best.id)
          }}
          describe={(name) => name}
        >
          {climateStations.map((item) => {
            const point = toMap(item.lon, item.lat)
            const on = item.id === station.id
            return (
              <g key={item.id} className="gx-pin">
                <circle cx={point.x} cy={point.y} r={12} fill="transparent" onClick={() => setStationId(item.id)} />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={on ? 6 : 4}
                  fill={on ? '#fbdc6a' : '#93c8f0'}
                  stroke="#101820"
                  strokeWidth={1.2}
                  pointerEvents="none"
                />
              </g>
            )
          })}
        </DistrictMap>
        <ul className="gx-list">
          {climateStations.map((item) => (
            <li key={item.id}>
              <button type="button" aria-pressed={item.id === station.id} onClick={() => setStationId(item.id)}>
                <span>{item.name}</span>
                <small>
                  {formatNumber(annualRain(item), 0)} mm
                </small>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <aside className="gx-readout">
        <h3>{station.name}</h3>
        <p>
          {station.district}. {c.elev.replace('{m}', formatNumber(station.elevationM))} {c.period.replace('{p}', station.period)}
        </p>
        <div className="gx-stats">
          <div className="gx-stat">
            <span>{c.rainYear}</span>
            <strong>{formatNumber(rain, 0)} mm</strong>
          </div>
          <div className="gx-stat">
            <span>{c.mean}</span>
            <strong>{mean === null ? c.noTemp : `${formatNumber(mean, 1)} °C`}</strong>
          </div>
          <div className="gx-stat">
            <span>{c.wet}</span>
            <strong>{months[wettest]}</strong>
          </div>
          <div className="gx-stat">
            <span>{c.dry}</span>
            <strong>{months[driest]}</strong>
          </div>
        </div>
        <ClimateChart stationId={station.id} maxRain={maxRain} months={[...months]} />
        <p>{c.seasons}</p>
        <ul className="gx-list">
          {SEASONS.map((season) => (
            <li key={season.id}>
              <span>{lang === 'rw' ? `${season.nameRw} · ${season.name}` : `${season.name} · ${season.nameRw}`}</span>
            </li>
          ))}
        </ul>
        <TryThis question={c.question} answer={c.answer} />
        <Source>{station.source}. {c.source}</Source>
      </aside>
    </div>
  )
}

function ClimateChart({ stationId, maxRain, months }: { stationId: string; maxRain: number; months: string[] }) {
  const station = climateStations.find((item) => item.id === stationId) ?? climateStations[0]
  const width = 360
  const height = 200
  const left = 36
  const bottom = 28
  const top = 16
  const innerW = width - left - 12
  const innerH = height - top - bottom
  const barW = innerW / 12
  const yRain = (mm: number) => top + innerH - (mm / maxRain) * innerH
  const yTemp = (deg: number) => top + innerH - ((deg - 8) / 24) * innerH
  return (
    <svg className="gx-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${station.name} monthly rain`}>
      {SEASONS.map((season) => {
        const start = Math.min(...season.months)
        const end = Math.max(...season.months) + 1
        return (
          <rect
            key={season.id}
            x={left + start * barW}
            y={top}
            width={(end - start) * barW}
            height={innerH}
            fill={season.id === 'icyi' || season.id === 'urugaryi' ? 'rgba(251, 220, 106, 0.08)' : 'rgba(99, 169, 227, 0.1)'}
          />
        )
      })}
      {station.rainMm.map((mm, month) => (
        <g key={month}>
          <rect x={left + month * barW + 3} y={yRain(mm)} width={barW - 6} height={top + innerH - yRain(mm)} fill="#3f8bd0" rx={2}>
            <title>
              {months[month]}: {formatNumber(mm, 0)} mm, {seasonOf(month).name}
            </title>
          </rect>
          <text x={left + month * barW + barW / 2} y={height - 8} textAnchor="middle">
            {months[month].slice(0, 3)}
          </text>
        </g>
      ))}
      {station.tmax && station.tmin ? (
        <polyline
          fill="none"
          stroke="#ea8146"
          strokeWidth={2}
          points={station.tmax
            .map((max, month) => {
              const mid = (max + (station.tmin?.[month] ?? max)) / 2
              return `${left + month * barW + barW / 2},${yTemp(mid)}`
            })
            .join(' ')}
        />
      ) : null}
      <text x={4} y={top + 8}>
        {formatNumber(maxRain, 0)}
      </text>
      <text x={4} y={top + innerH}>
        0
      </text>
    </svg>
  )
}

const en = {
  mapLabel: 'Weather stations in Rwanda',
  elev: 'About {m} m above sea level.',
  period: 'Normals for {p}.',
  rainYear: 'Rain in a year',
  mean: 'Mean temperature',
  noTemp: 'Not published',
  wet: 'Wettest month',
  dry: 'Driest month',
  seasons:
    'Blue bars are rain, on the same scale for every station, so you can compare them. The orange line, where it is drawn, is the average of the daily high and the daily low. Pale bands are the four seasons.',
  question: 'Why is July so dry in Kigali, while April is wet?',
  answer:
    'July is in Icyi, the long dry season, when the rain belt has moved away. April is in Itumba, the long rains. Nyagatare, lower and farther east, is even drier in July. Kamembe, by the lake and the forest, keeps more rain.',
  source: 'Heights are read from the elevation grid, so they are approximate. Butare’s temperature is an older normal, 1961–1990. Kamembe has rain but no published temperature normal.',
}

const rw: typeof en = {
  mapLabel: 'Ibirombe by’ikirere mu Rwanda',
  elev: 'Hafi {m} m hejuru y’inyanja.',
  period: 'Impuzandengo za {p}.',
  rainYear: 'Imvura y’umwaka',
  mean: 'Impuzandengo y’ubushyuhe',
  noTemp: 'Ntitangazwe',
  wet: 'Ukwezi kw’imvura nyinshi',
  dry: 'Ukwezi kw’imvura nke',
  seasons:
    'Udushinga tw’ubururu ni imvura, ku gipimo kimwe kuri buri kirombe, kugira ngo ubigere. Umurongo w’oranje, aho uri, ni impuzandengo y’ubushyuhe bwo ku manywa n’ubw’ijoro. Ibirombyo byerurutse ni ibihe bine.',
  question: 'Kuki Nyakanga ikiruhije i Kigali, mu gihe Mata ifite imvura nyinshi?',
  answer:
    'Nyakanga iri mu Icyi, igihe kirekire cy’izuba, ubwo imvura yimukiye ahandi. Mata iri mu Itumba, imvura y’igihe kirekire. Nyagatare, hasi no iburasirazuba, irushaho kwumya muri Nyakanga. Kamembe, hafi y’ikiyaga n’ishyamba, igumana imvura nyinshi.',
  source:
    'Uburebure busomwa ku ikarita y’ubutumburuke, bityo ni ubugereranye. Ubushyuhe bwa Butare ni impuzandengo ya kera, 1961–1990. Kamembe ifite imvura ariko nta bushyuhe bwatangajwe.',
}
