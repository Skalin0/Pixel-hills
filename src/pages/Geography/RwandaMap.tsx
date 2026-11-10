import { useEffect, useMemo, useState } from 'react'
import { provinces, ProvinceId } from '../../data/rwanda'

interface RwandaMapProps {
  selected: ProvinceId | 'all'
  onSelect: (id: ProvinceId) => void
}

// Real Rwanda ADM1 (province) boundaries from geoBoundaries (CC BY 4.0).
// Fetched at runtime and projected to SVG; falls back to a schematic if offline.
const GEOJSON_URL =
  'https://raw.githubusercontent.com/wmgeolab/geoBoundaries/9469f09/releaseData/gbOpen/RWA/ADM1/geoBoundaries-RWA-ADM1_simplified.geojson'

const VIEW_W = 420
const VIEW_H = 360
const PAD = 20

type LngLat = [number, number]

interface Feature {
  properties: Record<string, unknown>
  geometry: { type: string; coordinates: unknown }
}

interface RenderedRegion {
  id: ProvinceId
  d: string
  label: [number, number]
}

/** Normalize any Polygon/MultiPolygon into a list of polygons (each a list of rings). */
function toPolygons(geometry: Feature['geometry']): LngLat[][][] {
  if (geometry.type === 'Polygon') return [geometry.coordinates as LngLat[][]]
  if (geometry.type === 'MultiPolygon') return geometry.coordinates as LngLat[][][]
  return []
}

function forEachCoord(feature: Feature, fn: (lng: number, lat: number) => void) {
  toPolygons(feature.geometry).forEach((poly) =>
    poly.forEach((ring) => ring.forEach(([lng, lat]) => fn(lng, lat))),
  )
}

export default function RwandaMap({ selected, onSelect }: RwandaMapProps) {
  const [features, setFeatures] = useState<Feature[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch(GEOJSON_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data) => {
        if (cancelled) return
        const feats = (data?.features ?? []) as Feature[]
        if (feats.length === 5) setFeatures(feats)
        else setFailed(true)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const regions = useMemo<RenderedRegion[] | null>(() => {
    if (!features || features.length === 0) return null

    // Global bounds for the projection.
    let minLng = Infinity
    let maxLng = -Infinity
    let minLat = Infinity
    let maxLat = -Infinity
    features.forEach((f) =>
      forEachCoord(f, (lng, lat) => {
        minLng = Math.min(minLng, lng)
        maxLng = Math.max(maxLng, lng)
        minLat = Math.min(minLat, lat)
        maxLat = Math.max(maxLat, lat)
      }),
    )
    const midLat = ((minLat + maxLat) / 2) * (Math.PI / 180)
    const cosLat = Math.cos(midLat)
    const w = (maxLng - minLng) * cosLat
    const h = maxLat - minLat
    const scale = Math.min((VIEW_W - PAD * 2) / w, (VIEW_H - PAD * 2) / h)
    const offX = (VIEW_W - w * scale) / 2
    const offY = (VIEW_H - h * scale) / 2
    const project = (lng: number, lat: number): [number, number] => [
      offX + (lng - minLng) * cosLat * scale,
      offY + (maxLat - lat) * scale,
    ]

    // Per-feature centroid (lng/lat) and bbox area, used to assign province ids by position.
    const info = features.map((f) => {
      let sx = 0
      let sy = 0
      let n = 0
      let aMinLng = Infinity
      let aMaxLng = -Infinity
      let aMinLat = Infinity
      let aMaxLat = -Infinity
      forEachCoord(f, (lng, lat) => {
        sx += lng
        sy += lat
        n += 1
        aMinLng = Math.min(aMinLng, lng)
        aMaxLng = Math.max(aMaxLng, lng)
        aMinLat = Math.min(aMinLat, lat)
        aMaxLat = Math.max(aMaxLat, lat)
      })
      return {
        feature: f,
        cLng: sx / n,
        cLat: sy / n,
        bboxArea: (aMaxLng - aMinLng) * (aMaxLat - aMinLat),
      }
    })

    // Kigali City is the smallest province; assign it first.
    const remaining = [...info]
    const kigali = remaining.reduce((a, b) => (b.bboxArea < a.bboxArea ? b : a))
    remaining.splice(remaining.indexOf(kigali), 1)

    const pick = (fn: (x: (typeof remaining)[number]) => number) => {
      const chosen = remaining.reduce((a, b) => (fn(b) > fn(a) ? b : a))
      remaining.splice(remaining.indexOf(chosen), 1)
      return chosen
    }
    const northern = pick((x) => x.cLat) // highest latitude
    const southern = pick((x) => -x.cLat) // lowest latitude
    const eastern = pick((x) => x.cLng) // highest longitude
    const western = remaining[0] // the last one (westernmost)

    const assignment: [ProvinceId, (typeof info)[number]][] = [
      ['kigali', kigali],
      ['northern', northern],
      ['southern', southern],
      ['eastern', eastern],
      ['western', western],
    ]

    return assignment.map(([id, item]) => {
      const d = toPolygons(item.feature.geometry)
        .map((poly) =>
          poly
            .map((ring) => {
              const pts = ring.map(([lng, lat]) => {
                const [x, y] = project(lng, lat)
                return `${x.toFixed(1)},${y.toFixed(1)}`
              })
              return `M${pts.join(' L')} Z`
            })
            .join(' '),
        )
        .join(' ')
      const [lx, ly] = project(item.cLng, item.cLat)
      return { id, d, label: [lx, ly] }
    })
  }, [features])

  // Offline / error fallback: a simple schematic so the page still shows a map.
  if (failed && !regions) {
    return <SchematicMap selected={selected} onSelect={onSelect} />
  }

  if (!regions) {
    return (
      <div className="map-loading">
        <span className="map-spinner" aria-hidden />
        Loading map of Rwanda&hellip;
      </div>
    )
  }

  const provinceById = (id: ProvinceId) => provinces.find((p) => p.id === id)!

  return (
    <svg className="rwanda-map" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label="Map of Rwanda's provinces">
      {regions.map((r) => {
        const p = provinceById(r.id)
        const isActive = selected === r.id
        const dim = selected !== 'all' && !isActive
        return (
          <g
            key={r.id}
            className={`map-region${isActive ? ' active' : ''}${dim ? ' dim' : ''}`}
            style={{ color: p.color }}
            onClick={() => onSelect(r.id)}
          >
            <path
              d={r.d}
              fill={p.color}
              fillOpacity={isActive ? 0.85 : 0.32}
              stroke={p.color}
              strokeWidth={isActive ? 1.6 : 1}
            />
          </g>
        )
      })}

      {regions.map((r) => {
        const p = provinceById(r.id)
        const dim = selected !== 'all' && selected !== r.id
        return (
          <g key={`lbl-${r.id}`} className={`map-label${dim ? ' dim' : ''}`} pointerEvents="none">
            <text x={r.label[0]} y={r.label[1]} className="region-name">
              {r.id === 'kigali' ? 'Kigali' : p.name.replace(' Province', '')}
            </text>
            <text x={r.label[0]} y={r.label[1] + 12} className="capital-name" textAnchor="middle">
              {p.capital}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/* ---- Fallback schematic (used only if the boundary data can't be fetched) ---- */
const schematicShapes: Record<ProvinceId, { path: string; label: [number, number] }> = {
  western: { path: 'M60,92 L150,72 L150,152 L138,232 L92,250 L56,180 Z', label: [98, 165] },
  northern: { path: 'M150,72 L272,56 L302,112 L230,132 L150,152 Z', label: [212, 98] },
  eastern: { path: 'M302,112 L346,182 L320,262 L240,250 L232,176 L230,132 Z', label: [292, 190] },
  kigali: { path: 'M150,152 L230,132 L232,176 L200,202 L160,190 Z', label: [192, 168] },
  southern: { path: 'M92,250 L138,232 L160,190 L200,202 L240,250 L200,300 L120,296 Z', label: [168, 262] },
}

function SchematicMap({ selected, onSelect }: RwandaMapProps) {
  return (
    <svg className="rwanda-map" viewBox="0 0 400 340" role="img" aria-label="Schematic map of Rwanda's provinces">
      {provinces.map((p) => {
        const s = schematicShapes[p.id]
        const isActive = selected === p.id
        const dim = selected !== 'all' && !isActive
        return (
          <g
            key={p.id}
            className={`map-region${isActive ? ' active' : ''}${dim ? ' dim' : ''}`}
            style={{ color: p.color }}
            onClick={() => onSelect(p.id)}
          >
            <path
              d={s.path}
              fill={p.color}
              fillOpacity={isActive ? 0.85 : 0.32}
              stroke={p.color}
              strokeWidth={isActive ? 2.5 : 1.5}
            />
          </g>
        )
      })}
      {provinces.map((p) => {
        const s = schematicShapes[p.id]
        const dim = selected !== 'all' && selected !== p.id
        return (
          <g key={`lbl-${p.id}`} className={`map-label${dim ? ' dim' : ''}`} pointerEvents="none">
            <text x={s.label[0]} y={s.label[1]} className="region-name">
              {p.id === 'kigali' ? 'Kigali' : p.name.replace(' Province', '')}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
