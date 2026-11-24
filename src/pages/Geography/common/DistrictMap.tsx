import { ReactNode, useId, useMemo } from 'react'
import { districtGeometry, rwandaViewBox } from './districts'

interface DistrictMapProps {
  /** Fill colour for each district. */
  fill: (name: string) => string
  /** Districts drawn with stripes as well as colour, such as those with no production. */
  hatched?: (name: string) => boolean
  selected: string | null
  onSelect: (name: string) => void
  label: string
  /** Hover text for a district. */
  describe?: (name: string) => string
  /** Drawn over the districts, in map units. */
  children?: ReactNode
  /** Drawn under the districts, such as a relief image. */
  under?: ReactNode
  fillOpacity?: number
  viewBox?: string
}

export default function DistrictMap({
  fill,
  hatched,
  selected,
  onSelect,
  label,
  describe,
  children,
  under,
  fillOpacity = 1,
  viewBox,
}: DistrictMapProps) {
  const districts = districtGeometry()
  const hatchId = `gx-hatch-${useId().replace(/:/g, '')}`
  const box = useMemo(() => viewBox ?? rwandaViewBox(), [viewBox])
  const chosen = districts.find((district) => district.name === selected)
  return (
    <svg className="gx-map" viewBox={box} role="img" aria-label={label}>
      <defs>
        <pattern id={hatchId} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="#8b95a5" strokeWidth="1.4" />
        </pattern>
      </defs>
      {under}
      {districts.map((district) => (
        <path
          key={district.name}
          className="gx-district"
          d={district.d}
          fill={fill(district.name)}
          fillOpacity={fillOpacity}
          fillRule="evenodd"
          stroke="#d5deea"
          strokeWidth={1.15}
          role="button"
          tabIndex={0}
          aria-label={describe ? describe(district.name) : district.name}
          aria-pressed={district.name === selected}
          onClick={() => onSelect(district.name)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onSelect(district.name)
            }
          }}
        >
          {describe ? <title>{describe(district.name)}</title> : null}
        </path>
      ))}
      {hatched
        ? districts
            .filter((district) => hatched(district.name))
            .map((district) => (
              <path key={`h-${district.name}`} d={district.d} fill={`url(#${hatchId})`} fillRule="evenodd" pointerEvents="none" />
            ))
        : null}
      {chosen ? (
        <path d={chosen.d} fill="none" stroke="#ffffff" strokeWidth={2.6} strokeLinejoin="round" pointerEvents="none" />
      ) : null}
      {children}
      {chosen ? (
        <text className="gx-map-label" x={chosen.point[0]} y={chosen.point[1]} pointerEvents="none">
          {chosen.name}
        </text>
      ) : null}
    </svg>
  )
}
