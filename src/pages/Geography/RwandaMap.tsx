import { KeyboardEvent, useMemo } from 'react'
import { ProvinceId, provinces } from '../../data/rwanda'
import { useI18n } from '../../i18n/LanguageContext'
import {
  DistrictShape,
  RWANDA_MAP_SIZE,
  SectorShape,
  districtShapes,
  provinceShapes,
  sectorShapes,
} from '../../maps/rwandaBoundaries'

interface RwandaMapProps {
  province: ProvinceId | 'all'
  district: string | null
  sector: string | null
  onSelectProvince: (id: ProvinceId) => void
  onSelectDistrict: (name: string) => void
  onSelectSector: (name: string) => void
}

interface ViewBox {
  x: number
  y: number
  w: number
  h: number
}

const PROVINCE_RW: Record<string, string> = {
  Northern: 'Amajyaruguru',
  Southern: 'Amajyepfo',
  Eastern: 'Iburasirazuba',
  Western: 'Iburengerazuba',
  Kigali: 'Kigali',
}

function onRegionKey(event: KeyboardEvent<SVGGElement>, action: () => void): void {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  action()
}

function provinceColor(id: ProvinceId): string {
  return provinces.find((p) => p.id === id)?.color ?? '#5eead4'
}

function unionBox(boxes: Array<[number, number, number, number]>): [number, number, number, number] {
  const x0 = Math.min(...boxes.map((b) => b[0]))
  const y0 = Math.min(...boxes.map((b) => b[1]))
  const x1 = Math.max(...boxes.map((b) => b[2]))
  const y1 = Math.max(...boxes.map((b) => b[3]))
  return [x0, y0, x1, y1]
}

function padBox(box: [number, number, number, number], fraction: number): ViewBox {
  const [x0, y0, x1, y1] = box
  const pad = Math.max(8, (x1 - x0) * fraction, (y1 - y0) * fraction)
  return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 }
}

export default function RwandaMap({
  province,
  district,
  sector,
  onSelectProvince,
  onSelectDistrict,
  onSelectSector,
}: RwandaMapProps) {
  const districtsHere = useMemo(
    () => (province === 'all' ? [] : districtShapes.filter((d) => d.province === province)),
    [province],
  )
  const sectorsHere = useMemo(
    () =>
      province === 'all' || !district
        ? []
        : sectorShapes.filter((s) => s.province === province && s.district === district),
    [province, district],
  )

  const view = useMemo((): ViewBox => {
    if (sectorsHere.length > 0) {
      return padBox(
        unionBox(sectorsHere.map((s) => s.box)),
        0.1,
      )
    }
    if (districtsHere.length > 0) {
      return padBox(
        unionBox(districtsHere.map((d) => d.box)),
        0.08,
      )
    }
    return { x: 0, y: 0, w: RWANDA_MAP_SIZE.width, h: RWANDA_MAP_SIZE.height }
  }, [districtsHere, sectorsHere])

  const { lang } = useI18n()
  const labelSize = Math.max(8, view.w / 16)

  return (
    <svg
      className="rwanda-map"
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      role="img"
      aria-label="Map of Rwanda drawn from real province, district, and sector boundaries"
    >
      {sectorsHere.length > 0
        ? sectorsHere.map((shape) => (
            <SectorRegion
              key={`${shape.district}-${shape.name}`}
              shape={shape}
              active={sector === shape.name}
              dim={sector !== null && sector !== shape.name}
              labelSize={labelSize}
              onSelect={() => onSelectSector(shape.name)}
            />
          ))
        : districtsHere.length > 0
          ? districtsHere.map((shape) => (
              <DistrictRegion
                key={shape.name}
                shape={shape}
                labelSize={labelSize * 0.72}
                onSelect={() => onSelectDistrict(shape.name)}
              />
            ))
          : provinceShapes.map((shape) => {
              const fill = provinceColor(shape.id)
              const short = shape.name.replace(' Province', '').replace('City of ', '')
              const label = lang === 'rw' ? (PROVINCE_RW[short] ?? short) : short
              return (
                <g
                  key={shape.id}
                  className="map-region"
                  style={{ color: fill }}
                  role="button"
                  tabIndex={0}
                  aria-label={shape.name}
                  onClick={() => onSelectProvince(shape.id)}
                  onKeyDown={(event) => onRegionKey(event, () => onSelectProvince(shape.id))}
                >
                  <title>{shape.name}</title>
                  <path
                    d={shape.d}
                    fill={fill}
                    fillOpacity={0.82}
                    fillRule="evenodd"
                    stroke="#04231d"
                    strokeWidth={1.4}
                    vectorEffect="non-scaling-stroke"
                  />
                  <text
                    className="region-name"
                    x={shape.lx}
                    y={shape.ly}
                    style={{ fontSize: labelSize * 0.55, strokeWidth: labelSize * 0.045 }}
                  >
                    {label}
                  </text>
                </g>
              )
            })}
    </svg>
  )
}

function DistrictRegion({
  shape,
  labelSize,
  onSelect,
}: {
  shape: DistrictShape
  labelSize: number
  onSelect: () => void
}) {
  const fill = provinceColor(shape.province)
  return (
    <g
      className="map-region"
      style={{ color: fill }}
      role="button"
      tabIndex={0}
      aria-label={`${shape.name} district`}
      onClick={onSelect}
      onKeyDown={(event) => onRegionKey(event, onSelect)}
    >
      <title>{shape.name} district</title>
      <path
        d={shape.d}
        fill={fill}
        fillOpacity={0.78}
        fillRule="evenodd"
        stroke="#04231d"
        strokeWidth={1.2}
        vectorEffect="non-scaling-stroke"
      />
      <text
        className="region-name"
        x={shape.lx}
        y={shape.ly}
        style={{ fontSize: labelSize, strokeWidth: labelSize * 0.08 }}
      >
        {shape.name}
      </text>
    </g>
  )
}

function SectorRegion({
  shape,
  active,
  dim,
  labelSize,
  onSelect,
}: {
  shape: SectorShape
  active: boolean
  dim: boolean
  labelSize: number
  onSelect: () => void
}) {
  const fill = provinceColor(shape.province)
  const cls = `map-region${active ? ' active' : ''}${dim ? ' dim' : ''}`
  return (
    <g
      className={cls}
      style={{ color: fill }}
      role="button"
      tabIndex={0}
      aria-pressed={active}
      aria-label={`${shape.name} sector, ${shape.district}`}
      onClick={onSelect}
      onKeyDown={(event) => onRegionKey(event, onSelect)}
    >
      <title>{shape.name} sector, {shape.district}</title>
      <path
        d={shape.d}
        fill={fill}
        fillOpacity={active ? 0.95 : 0.5}
        fillRule="evenodd"
        stroke={active ? '#ffffff' : '#04231d'}
        strokeWidth={active ? 2.4 : 0.9}
        vectorEffect="non-scaling-stroke"
      />
              {active ? (
                <text
                  className="region-name"
                  x={shape.lx}
                  y={shape.ly}
                  style={{ fontSize: Math.max(5, labelSize * 0.34), strokeWidth: labelSize * 0.06 }}
                >
                  {shape.name}
                </text>
              ) : null}
    </g>
  )
}
