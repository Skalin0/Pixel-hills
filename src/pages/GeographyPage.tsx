import { useEffect, useMemo, useState } from "react"
import { PageIntro, PageWrap } from "@/components/PageIntro.tsx"
import { Button } from "@/components/ui/button.tsx"
import {
  ATTRACTIONS,
  LOCAL_BOUNDARY_URL,
  PLACE_CATEGORIES,
  PROVINCES,
  REMOTE_BOUNDARY_URL,
  provinceByIso,
  type PlaceCategory,
} from "@/data/rwanda.ts"
import { cn } from "@/lib/utils.ts"
import { usePageTitle } from "@/lib/title.ts"

type Ring = number[][]

type Feature = {
  properties: { shapeISO?: string; shapeName?: string }
  geometry: { type: string; coordinates: Ring[] | Ring[][] }
}

type Status =
  | { kind: "loading" }
  | { kind: "map"; features: Feature[]; source: "live" | "bundled" }
  | { kind: "schematic"; message: string }

const SCHEMATIC: { iso: string; d: string }[] = [
  { iso: "RW-03", d: "M70 36 L210 28 L250 130 L90 150 Z" },
  { iso: "RW-04", d: "M36 120 L100 112 L130 250 L78 400 L28 280 Z" },
  { iso: "RW-05", d: "M90 240 L230 230 L250 400 L80 420 Z" },
  { iso: "RW-02", d: "M230 70 L390 60 L400 360 L240 340 L214 160 Z" },
  { iso: "RW-01", d: "M150 150 L230 142 L236 214 L156 222 Z" },
]

async function fetchJson(url: string, ms: number): Promise<unknown> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), ms)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(String(response.status))
    return await response.json()
  } finally {
    window.clearTimeout(timer)
  }
}

function asFeatures(payload: unknown): Feature[] | null {
  if (!payload || typeof payload !== "object" || !("features" in payload)) return null
  const features = (payload as { features: unknown }).features
  if (!Array.isArray(features) || features.length === 0) return null
  return features as Feature[]
}

function exterior(feature: Feature): Ring | null {
  const { geometry } = feature
  if (geometry.type === "Polygon") {
    const rings = geometry.coordinates as Ring[]
    return rings[0] ?? null
  }
  if (geometry.type === "MultiPolygon") {
    const polygons = geometry.coordinates as Ring[][]
    return polygons[0]?.[0] ?? null
  }
  return null
}

export function GeographyPage() {
  usePageTitle("Geography")
  const [status, setStatus] = useState<Status>({ kind: "loading" })
  const [selected, setSelected] = useState<string | null>(null)
  const [category, setCategory] = useState<PlaceCategory | "All">("All")

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const live = asFeatures(await fetchJson(REMOTE_BOUNDARY_URL, 5000))
        if (live && !cancelled) {
          setStatus({ kind: "map", features: live, source: "live" })
          return
        }
      } catch {
        // Fall through to the bundled extract.
      }
      try {
        const local = asFeatures(await fetchJson(LOCAL_BOUNDARY_URL, 2000))
        if (local && !cancelled) {
          setStatus({ kind: "map", features: local, source: "bundled" })
          return
        }
      } catch {
        // Schematic below.
      }
      if (!cancelled) {
        setStatus({
          kind: "schematic",
          message: "Boundary data did not load. This is a schematic, not the survey file.",
        })
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const province = selected ? provinceByIso(selected) : undefined
  const places = ATTRACTIONS.filter((place) => {
    const provinceOk = !selected || place.province === selected
    const categoryOk = category === "All" || place.category === category
    return provinceOk && categoryOk
  })

  return (
    <PageWrap>
      <PageIntro kicker="Geography bench" title="Rwanda, province by province.">
        Five provinces, their districts, and a short set of places. The map is the geoBoundaries ADM1 file for Rwanda,
        CC BY 4.0. If that request fails, the page uses a copy bundled with the lab, then a schematic.
      </PageIntro>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,460px)_1fr]">
        <div className="rounded-3xl border border-line bg-card p-4">
          {status.kind === "loading" ? (
            <div className="flex h-80 items-center justify-center rounded-2xl bg-sand text-sm text-muted" role="status">
              Loading province boundaries…
            </div>
          ) : null}
          {status.kind === "schematic" ? (
            <div>
              <p className="mb-3 rounded-xl bg-[#f8e7da] px-3 py-2 text-sm" role="alert">
                {status.message}
              </p>
              <Schematic selected={selected} onSelect={setSelected} />
            </div>
          ) : null}
          {status.kind === "map" ? <ProvinceMap features={status.features} selected={selected} onSelect={setSelected} /> : null}
          <p className="mt-3 text-xs text-muted">
            {status.kind === "map" && status.source === "live"
              ? "Loaded from geoBoundaries."
              : status.kind === "map"
                ? "Showing the bundled geoBoundaries extract. The live file did not load."
                : status.kind === "schematic"
                  ? "Schematic layout only."
                  : "Asking geoBoundaries for the simplified ADM1 file."}
          </p>
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={selected === null ? "default" : "outline"} onClick={() => setSelected(null)}>
              All provinces
            </Button>
            {PROVINCES.map((item) => (
              <Button
                key={item.iso}
                size="sm"
                variant={selected === item.iso ? "default" : "outline"}
                onClick={() => setSelected(item.iso)}
              >
                {item.name}
              </Button>
            ))}
          </div>

          <article className="mt-4 rounded-2xl border border-line bg-card p-5">
            {province ? (
              <>
                <h2 className="font-display text-2xl font-semibold">{province.name}</h2>
                <p className="mt-1 text-sm text-muted">Capital · {province.capital}</p>
                <p className="mt-3 text-sm leading-relaxed">{province.blurb}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {province.districts.map((district) => (
                    <li key={district} className="rounded-full bg-sand px-2.5 py-1 text-xs">
                      {district}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <h2 className="font-display text-2xl font-semibold">All five provinces</h2>
                <p className="mt-2 text-sm text-muted">
                  Select one on the map or in the row above. Kigali City is the small province in the center.
                </p>
              </>
            )}
          </article>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Place categories">
            <Button size="sm" variant={category === "All" ? "secondary" : "ghost"} onClick={() => setCategory("All")}>
              All places
            </Button>
            {PLACE_CATEGORIES.map((item) => (
              <Button key={item} size="sm" variant={category === item ? "secondary" : "ghost"} onClick={() => setCategory(item)}>
                {item}
              </Button>
            ))}
          </div>

          {places.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-6 text-sm text-muted">
              Nothing in this filter. Clear the province or the category.
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {places.map((place) => (
                <li key={place.id} className="rounded-2xl border border-line bg-card p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wide text-clay">{place.category}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold">{place.name}</h3>
                  <p className="mt-1 text-xs text-muted">{provinceByIso(place.province)?.name}</p>
                  <p className="mt-2 text-sm leading-relaxed">{place.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageWrap>
  )
}

function ProvinceMap({
  features,
  selected,
  onSelect,
}: {
  features: Feature[]
  selected: string | null
  onSelect: (iso: string) => void
}) {
  const drawn = useMemo(() => {
    const rings = features
      .map((feature) => ({ feature, ring: exterior(feature) }))
      .filter((item): item is { feature: Feature; ring: Ring } => item.ring !== null)
    let minLon = Infinity
    let maxLon = -Infinity
    let minLat = Infinity
    let maxLat = -Infinity
    for (const item of rings) {
      for (const [lon, lat] of item.ring) {
        minLon = Math.min(minLon, lon)
        maxLon = Math.max(maxLon, lon)
        minLat = Math.min(minLat, lat)
        maxLat = Math.max(maxLat, lat)
      }
    }
    const width = 460
    const height = 480
    const pad = 12
    const spanLon = maxLon - minLon || 1
    const spanLat = maxLat - minLat || 1
    const paths = rings.map(({ feature, ring }) => {
      const d = ring
        .map(([lon, lat], index) => {
          const x = pad + ((lon - minLon) / spanLon) * (width - pad * 2)
          const y = pad + ((maxLat - lat) / spanLat) * (height - pad * 2)
          return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`
        })
        .join(" ")
      return { iso: feature.properties.shapeISO ?? "", name: feature.properties.shapeName ?? "", d: `${d} Z` }
    })
    return { width, height, paths }
  }, [features])

  return (
    <svg viewBox={`0 0 ${drawn.width} ${drawn.height}`} className="h-auto w-full" role="img" aria-label="Map of Rwanda's provinces">
      {drawn.paths.map((path) => (
        <path
          key={path.iso || path.name}
          d={path.d}
          tabIndex={0}
          role="button"
          aria-label={provinceByIso(path.iso)?.name ?? path.name}
          aria-pressed={selected === path.iso}
          onClick={() => onSelect(path.iso)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              onSelect(path.iso)
            }
          }}
          className={cn("cursor-pointer stroke-ink", selected === path.iso ? "fill-moss" : "fill-[#c9d7c4] hover:fill-[#9fbfa4]")}
          strokeWidth={1.2}
        />
      ))}
    </svg>
  )
}

function Schematic({ selected, onSelect }: { selected: string | null; onSelect: (iso: string) => void }) {
  return (
    <svg viewBox="0 0 430 450" className="h-auto w-full" role="img" aria-label="Schematic of Rwanda's provinces">
      {SCHEMATIC.map((shape) => (
        <path
          key={shape.iso}
          d={shape.d}
          role="button"
          tabIndex={0}
          aria-label={provinceByIso(shape.iso)?.name}
          aria-pressed={selected === shape.iso}
          onClick={() => onSelect(shape.iso)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              onSelect(shape.iso)
            }
          }}
          className={cn("cursor-pointer stroke-ink", selected === shape.iso ? "fill-moss" : "fill-[#e7d7c4] hover:fill-[#d8c3a4]")}
          strokeWidth={1.4}
        />
      ))}
    </svg>
  )
}
