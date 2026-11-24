import { KeyboardEvent, PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import { places } from '../../../data/geography/places'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import { elevationGrid, heightAt } from '../../../maps/elevation'
import { toMap } from '../../../maps/projection'
import { Segmented, Source, TryThis } from '../common/ui'
import { districtAt } from '../common/districts'
import { formatNumber } from '../common/format'
import { reliefImage } from '../common/reliefImage'
import { CONGO, basinAt, isWater, rwandaWater } from '../common/terrain'
import {
  invert,
  raycastSurface,
  screenRay,
  toScreen,
  viewProjection,
  type OrbitView,
  type Vec3,
} from './camera'
import { BASE_M, buildTerrainMesh, lonLatToWorld, worldToLonLat, type TerrainMesh } from './mesh'
import { nearestPlace, profileFeatures, sampleProfile, type Profile } from './profile'
import { createTerrainRenderer, type TerrainRenderer } from './webgl'

const HOME_VIEW: OrbitView = { yaw: 0.5, pitch: 0.62, distance: 340 }

const ROUTES = [
  { id: 'kivu-east', a: { lon: 29.12, lat: -2.0 }, b: { lon: 30.72, lat: -1.72 } },
  { id: 'volcanoes-south', a: { lon: 29.5, lat: -1.47 }, b: { lon: 29.27, lat: -2.48 } },
] as const

type RouteId = (typeof ROUTES)[number]['id']

interface Pick {
  lon: number
  lat: number
  metres: number
  water: boolean
  basin: 'congo' | 'nile' | null
  district: string | null
  place: string
  km: number
}

export default function TerrainLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<TerrainRenderer | null>(null)
  const meshRef = useRef<TerrainMesh | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const drag = useRef({ x: 0, y: 0, moved: false, pinch: 0 })
  const [mode, setMode] = useState<'loading' | 'webgl' | 'flat'>('loading')
  const [view, setView] = useState<OrbitView>(HOME_VIEW)
  const [exaggeration, setExaggeration] = useState(4)
  const [routeId, setRouteId] = useState<RouteId>('kivu-east')
  const [picked, setPicked] = useState<Pick | null>(null)
  const [size, setSize] = useState({ width: 1, height: 1, cssWidth: 1, cssHeight: 1 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let renderer: TerrainRenderer | null = null
    try {
      const mesh = buildTerrainMesh(elevationGrid(), rwandaWater())
      meshRef.current = mesh
      renderer = createTerrainRenderer(canvas, mesh)
    } catch {
      renderer = null
    }
    if (!renderer) {
      setMode('flat')
      return
    }
    rendererRef.current = renderer
    setMode('webgl')
    return () => {
      renderer?.dispose()
      rendererRef.current = null
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    if (!canvas || !parent) return
    const apply = () => {
      const rect = parent.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, Math.round(rect.width * dpr))
      const height = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      setSize({ width, height, cssWidth: Math.max(1, rect.width), cssHeight: Math.max(1, rect.height) })
    }
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(parent)
    return () => observer.disconnect()
  }, [mode])

  useEffect(() => {
    if (mode !== 'webgl') return
    const renderer = rendererRef.current
    if (!renderer) return
    renderer.draw(viewProjection(view, lookTarget(exaggeration), size.width / size.height), exaggeration, size.width, size.height)
  }, [mode, view, exaggeration, size])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (event: globalThis.WheelEvent) => {
      event.preventDefault()
      setView((current) => ({ ...current, distance: clamp(current.distance * Math.exp(event.deltaY * 0.0012), 90, 520) }))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])

  const pointerSpan = () => {
    const points = [...pointers.current.values()]
    if (points.length < 2) return 0
    return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)
  }

  const profile = useMemo(() => {
    const route = ROUTES.find((item) => item.id === routeId) ?? ROUTES[0]
    const grid = elevationGrid()
    return sampleProfile([route.a, route.b], 2, (lon, lat) => {
      const metres = heightAt(grid, lon, lat)
      if (metres === null) return null
      return { metres, water: isWater(lon, lat), basin: basinAt(lon, lat) }
    })
  }, [routeId])
  const features = profile.points.length > 1 ? profileFeatures(profile.points) : null

  const labels = useMemo(() => {
    if (mode !== 'webgl') return []
    const grid = elevationGrid()
    const matrix = viewProjection(view, lookTarget(exaggeration), size.width / size.height)
    return places.flatMap((place) => {
      if (!place.inRwanda || place.kind === 'park') return []
      const metres = heightAt(grid, place.lon, place.lat)
      if (metres === null) return []
      const { x, z } = lonLatToWorld(grid, place.lon, place.lat)
      const y = ((metres - BASE_M) / 1000) * exaggeration
      const screen = toScreen(matrix, [x, y, z], size.cssWidth, size.cssHeight)
      if (!screen.visible || screen.x < 8 || screen.y < 8 || screen.x > size.cssWidth - 8 || screen.y > size.cssHeight - 8) return []
      return [{ id: place.id, name: lang === 'rw' ? place.nameRw : place.name, x: screen.x, y: screen.y }]
    })
  }, [mode, view, exaggeration, size, lang])

  const flat = mode === 'flat' ? reliefImage(2, exaggeration) : null

  const pick = (cssX: number, cssY: number) => {
    const grid = elevationGrid()
    const mesh = meshRef.current
    const matrix = viewProjection(view, lookTarget(exaggeration), size.width / size.height)
    const inverse = invert(matrix)
    if (!mesh || !inverse) return
    const ray = screenRay(inverse, (cssX / size.cssWidth) * size.width, (cssY / size.cssHeight) * size.height, size.width, size.height)
    const hit = raycastSurface(
      ray.origin,
      ray.direction,
      (x, z) => {
        if (Math.abs(x) > mesh.width / 2 || Math.abs(z) > mesh.depth / 2) return null
        const { lon, lat } = worldToLonLat(grid, x, z)
        const metres = heightAt(grid, lon, lat)
        if (metres === null) return null
        return ((metres - BASE_M) / 1000) * exaggeration
      },
      view.distance * 3,
      2,
    )
    if (!hit) return
    const { lon, lat } = worldToLonLat(grid, hit[0], hit[2])
    const metres = heightAt(grid, lon, lat)
    if (metres === null) return
    const map = toMap(lon, lat)
    const district = districtAt(map.x, map.y)
    const near = nearestPlace(places.filter((place) => place.inRwanda), { lon, lat })
    const basin = basinAt(lon, lat)
    setPicked({
      lon,
      lat,
      metres,
      water: isWater(lon, lat),
      basin: basin === null ? null : basin === CONGO ? 'congo' : 'nile',
      district: district?.name ?? null,
      place: lang === 'rw' ? near.place.nameRw : near.place.name,
      km: near.km,
    })
  }

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size === 1) drag.current = { x: event.clientX, y: event.clientY, moved: false, pinch: 0 }
    else drag.current.pinch = pointerSpan()
  }

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!pointers.current.has(event.pointerId)) return
    const previous = pointers.current.get(event.pointerId)!
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size >= 2) {
      const span = pointerSpan()
      if (drag.current.pinch > 0 && span > 0) {
        const scale = drag.current.pinch / span
        setView((current) => ({ ...current, distance: clamp(current.distance * scale, 90, 520) }))
      }
      drag.current.pinch = span
      drag.current.moved = true
      return
    }
    const dx = event.clientX - previous.x
    const dy = event.clientY - previous.y
    if (Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y) > 5) drag.current.moved = true
    setView((current) => ({
      ...current,
      yaw: current.yaw - dx * 0.007,
      pitch: clamp(current.pitch + dy * 0.005, 0.28, 1.2),
    }))
  }

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(event.pointerId)
    if (!drag.current.moved && pointers.current.size === 0) {
      const rect = event.currentTarget.getBoundingClientRect()
      pick(event.clientX - rect.left, event.clientY - rect.top)
    }
  }

  const nudge = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const step = event.shiftKey ? 0.22 : 0.1
    if (event.key === 'ArrowLeft') setView((current) => ({ ...current, yaw: current.yaw - step }))
    else if (event.key === 'ArrowRight') setView((current) => ({ ...current, yaw: current.yaw + step }))
    else if (event.key === 'ArrowUp') setView((current) => ({ ...current, pitch: clamp(current.pitch + step * 0.4, 0.28, 1.2) }))
    else if (event.key === 'ArrowDown') setView((current) => ({ ...current, pitch: clamp(current.pitch - step * 0.4, 0.28, 1.2) }))
    else if (event.key === '+' || event.key === '=') setView((current) => ({ ...current, distance: clamp(current.distance * 0.9, 90, 520) }))
    else if (event.key === '-' || event.key === '_') setView((current) => ({ ...current, distance: clamp(current.distance * 1.1, 90, 520) }))
    else return
    event.preventDefault()
  }

  return (
    <div>
      <div className="gx-split">
        <div className="gx-card">
          <div className="gx-stage">
            {mode === 'flat' && flat ? <img src={flat} alt={c.flatAlt} /> : null}
            <canvas
              ref={canvasRef}
              aria-label={c.canvas}
              tabIndex={0}
              hidden={mode === 'flat'}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={nudge}
            />
            {labels.map((label) => (
              <span key={label.id} className="gx-tag" style={{ left: label.x, top: label.y }}>
                {label.name}
              </span>
            ))}
          </div>
          <div className="gx-row">
            <label className="gx-field">
              <span>{c.stretch.replace('{n}', exaggeration.toFixed(1))}</span>
              <input
                type="range"
                min={1}
                max={8}
                step={0.5}
                value={exaggeration}
                onChange={(event) => setExaggeration(Number(event.target.value))}
              />
            </label>
            <button type="button" className="gx-btn" onClick={() => setView(HOME_VIEW)}>
              {c.reset}
            </button>
          </div>
          <p className="gx-note">{mode === 'flat' ? c.flatHelp : c.help}</p>
        </div>
        <aside className="gx-readout">
          <h3>{picked ? (picked.district ?? c.outside) : c.tap}</h3>
          {picked ? (
            <div aria-live="polite">
              <div className="gx-stats">
                <div className="gx-stat">
                  <span>{c.height}</span>
                  <strong>{formatNumber(picked.metres, 0)} m</strong>
                </div>
                <div className="gx-stat">
                  <span>{c.basin}</span>
                  <strong>{picked.water ? c.water : picked.basin === 'congo' ? c.congo : c.nile}</strong>
                </div>
              </div>
              <p>
                {c.near.replace('{place}', picked.place).replace('{km}', formatNumber(picked.km, 0))}{' '}
                {picked.basin === 'congo' ? c.congoNote : c.nileNote}
              </p>
            </div>
          ) : (
            <p>{c.introPick}</p>
          )}
          <TryThis question={c.question} answer={c.answer} />
          <Source>{c.source}</Source>
        </aside>
      </div>
      <div className="gx-card" style={{ marginTop: 16 }}>
        <Segmented
          label={c.route}
          value={routeId}
          onChange={setRouteId}
          options={[
            { value: 'kivu-east', label: c.east },
            { value: 'volcanoes-south', label: c.south },
          ]}
        />
        <ProfileChart profile={profile} />
        {features ? (
          <p className="gx-note">
            {c.profile
              .replace('{high}', formatNumber(features.highest.metres, 0))
              .replace('{low}', formatNumber(features.lowest.metres, 0))
              .replace('{km}', formatNumber(profile.lengthKm, 0))}{' '}
            {features.lake ? c.lake : ''} {features.ridge ? c.ridge.replace('{m}', formatNumber(features.ridge.metres, 0)) : ''}
          </p>
        ) : null}
      </div>
    </div>
  )
}

function lookTarget(exaggeration: number): Vec3 {
  return [0, ((1550 - BASE_M) / 1000) * exaggeration, 0]
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function ProfileChart({ profile }: { profile: Profile }) {
  if (profile.points.length < 2) return null
  const width = 680
  const height = 190
  const pad = 36
  const metres = profile.points.map((point) => point.metres)
  const minM = Math.min(...metres)
  const maxM = Math.max(...metres)
  const xOf = (km: number) => pad + (km / profile.lengthKm) * (width - pad - 10)
  const yOf = (value: number) => 14 + (1 - (value - minM) / Math.max(1, maxM - minM)) * (height - 40)
  const line = profile.points.map((point, index) => `${index === 0 ? 'M' : 'L'}${xOf(point.km).toFixed(1)} ${yOf(point.metres).toFixed(1)}`).join(' ')
  return (
    <svg className="gx-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Elevation profile">
      <path d={`${line} L${xOf(profile.lengthKm)} ${yOf(minM)} L${xOf(0)} ${yOf(minM)} Z`} fill="rgba(79, 161, 83, 0.28)" />
      <path d={line} fill="none" stroke="#ecf5a5" strokeWidth={2} />
      {profile.points
        .filter((point) => point.water)
        .map((point) => (
          <circle key={`${point.km}`} cx={xOf(point.km)} cy={yOf(point.metres)} r={2.2} fill="#63a9e3" />
        ))}
      <text x={pad} y={height - 6}>
        0 km
      </text>
      <text x={width - 8} y={height - 6} textAnchor="end">
        {formatNumber(profile.lengthKm, 0)} km
      </text>
      <text x={4} y={18}>
        {formatNumber(maxM, 0)} m
      </text>
      <text x={4} y={height - 18}>
        {formatNumber(minM, 0)}
      </text>
    </svg>
  )
}

const en = {
  canvas: 'Three-dimensional relief of Rwanda. Drag to turn it. Pinch or use the plus and minus keys to zoom. Click to read a height.',
  flatAlt: 'Shaded relief map of Rwanda',
  flatHelp: 'This browser could not start the 3D view, so you are seeing a flat shaded-relief map. The profile below still works. Move the stretch slider to change the shadows.',
  help: 'Drag to turn the land. Pinch, or scroll, to come closer. Arrow keys turn it too. At a stretch of 1 the heights are real, and the hills look flat because Rwanda is wide. A higher stretch makes the volcanoes and the Congo–Nile ridge easier to see. It does not change the metres.',
  stretch: 'Height stretch ×{n}',
  reset: 'Reset view',
  tap: 'Tap the land',
  outside: 'Outside Rwanda',
  height: 'Height',
  basin: 'Water goes to',
  water: 'Lake',
  congo: 'Congo',
  nile: 'Nile',
  near: 'About {km} km from {place}.',
  congoNote: 'Rain on this side of the ridge runs west, toward Lake Kivu and the Congo.',
  nileNote: 'Rain on this side runs east and north, and in time can reach the Nile.',
  introPick: 'The green is lower land, the brown is higher, and the white is the Virunga summits. Lake Kivu is the blue water on the west. Land outside Rwanda is grey.',
  question: 'Why does Karisimbi look so much taller when the stretch is 8 than when it is 1?',
  answer:
    'The slider multiplies every height before drawing. At 1 you see true scale: a 4,500 m volcano on a country more than 200 km across is a small bump. At 8 the bump is eight times taller on the screen, so the shape is easy to learn. The number of metres does not change.',
  route: 'Cross-section',
  east: 'Kivu to the east',
  south: 'Volcanoes to Nyungwe',
  profile: 'This line is about {km} km. The highest sample is {high} m and the lowest is {low} m.',
  lake: 'Blue dots are water, mostly Lake Kivu.',
  ridge: 'The high ground near the Congo–Nile divide on this line is about {m} m.',
  source: 'Heights are from a public elevation grid (SRTM and other open data), one sample about every 1.3 km. The country outline is geoBoundaries, CC BY 4.0.',
}

const rw: typeof en = {
  canvas: 'Imisozi y’u Rwanda mu buryo bwa gatatu. Kurura kugira ngo uyizenguruke. Kina cyangwa ukoreshe + na − kugira ngo wegere. Kanda usome uburebure.',
  flatAlt: 'Ikarita y’imisozi y’u Rwanda',
  flatHelp: 'Iyi mushakisha ntiyashoboye gutangiza ishusho ya 3D, kubw’ibyo ubona ikarita y’agaciro. Igice kiri hasi kirakora. Sunika uburebure uhindure ibicucu.',
  help: 'Kurura ubutaka ubuzenguruke. Kina, cyangwa unyereze, wegere. Utubuto tw’imyambi na byo burazenguruka. Ku gukura 1 uburebure ni bwo nyabwo, imisozi igasa y’isanzure kuko u Rwanda rurerure. Gukura hejuru bituma ibirunga n’umusozi wa Kongo na Nilu biba byoroshye kubona. Ntibihindura metero.',
  stretch: 'Gukura uburebure inshuro {n}',
  reset: 'Subiza ishusho',
  tap: 'Kanda ku butaka',
  outside: 'Hanze y’u Rwanda',
  height: 'Uburebure',
  basin: 'Amazi ajya',
  water: 'Ikiyaga',
  congo: 'Kongo',
  nile: 'Nilu',
  near: 'Hafi km {km} uvuye {place}.',
  congoNote: 'Imvura y’uru ruhande y’umusozi ijya iburengerazuba, i Kivu no muri Kongo.',
  nileNote: 'Imvura y’uru ruhande ijya iburasirazuba no mu majyaruguru, ishobora kugera mu Nilu.',
  introPick: 'Icyatsi kibisi ni ubutaka buri hasi, ibara ry’ikigina ni uburebure, umweru ni imisozi ya Virunga. Kivu ni amazi y’ubururu iburengerazuba. Ubutaka bwo hanze y’u Rwanda ni ubwijuju.',
  question: 'Kuki Karisimbi igasa iremereye cyane ku gukura 8 kurusha ku gukura 1?',
  answer:
    'Iki gikoresho kongera buri burebure mbere yo gushushanya. Ku 1 ubona igipimo nyacyo: ikirunga cya m 4,500 ku gihugu kirenze km 200 ni agatonyanga gato. Ku 8 ako gatonyanga kaba inshuro umunani ku ishusho, bityo imiterere iba yoroshye kwiga. Metero ntizihinduka.',
  route: 'Igice',
  east: 'Kivu kugeza iburasirazuba',
  south: 'Ibirunga kugeza Nyungwe',
  profile: 'Iyi murongo ingana hafi km {km}. Aho hejuru ni m {high}, aho hasi ni m {low}.',
  lake: 'Utudomo tw’ubururu ni amazi, cyane cyane Kivu.',
  ridge: 'Ubutaka burebure hafi y’umusozi utandukanya Kongo na Nilu kuri iyi murongo ni hafi m {m}.',
  source: 'Uburebure buva ku ikarita rusange (SRTM n’andi makuru afunguye), igipimo kimwe buri km 1.3. Umupaka w’igihugu ni geoBoundaries, CC BY 4.0.',
}
