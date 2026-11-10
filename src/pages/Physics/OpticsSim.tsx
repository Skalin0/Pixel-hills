import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import { describeImage, imageDistanceCm, magnification, signedFocalLength, type OpticKind } from './formulas'

const VIEW_W = 640
const VIEW_H = 300
const PAD = { left: 24, right: 24, top: 28, bottom: 28 }
const KIND_IDS: OpticKind[] = ['convex-lens', 'concave-lens', 'concave-mirror']

function kindLabel(id: OpticKind, labels: { convex: string; concaveLens: string; concaveMirror: string }): string {
  if (id === 'convex-lens') return labels.convex
  if (id === 'concave-lens') return labels.concaveLens
  return labels.concaveMirror
}

function imageSummary(lang: 'en' | 'rw', kind: OpticKind, imageCm: number | null, objectCm: number): string {
  if (lang !== 'rw') return describeImage(kind, imageCm, objectCm)
  if (imageCm === null) return 'Imirongo isohoka igororotse, ni yo mpamvu ishusho iri kure cyane.'
  const mag = magnification(imageCm, objectCm)
  const real = imageCm > 0
  const upright = mag > 0
  const size = Math.abs(mag) > 1.05 ? 'nini kurusha ikintu' : Math.abs(mag) < 0.95 ? 'nto kurusha ikintu' : 'ingana n’ikintu'
  const place =
    kind === 'concave-mirror'
      ? real
        ? 'imbere y’indorerwamo'
        : 'inyuma y’indorerwamo'
      : real
        ? 'ku ruhande rwa lense rutari urw’ikintu'
        : 'ku ruhande rumwe n’ikintu'
  return `${real ? 'Nyayo' : 'Idahari'}, ${upright ? 'ihagaze' : 'yikubye'}, kandi ${size}. Ikora ${place}.`
}

interface Point {
  x: number
  y: number
}

interface Ray {
  name: string
  solid: Point[]
  dashed: Point[]
}

function atX(a: Point, b: Point, x: number): Point | null {
  const dx = b.x - a.x
  if (Math.abs(dx) < 1e-6) return null
  const t = (x - a.x) / dx
  return { x, y: a.y + t * (b.y - a.y) }
}

/**
 * A fixed centimetre window. The object and the image move inside it.
 * The picture does not zoom out when the image rushes off toward infinity.
 */
export function sceneBounds(kind: OpticKind, objectCm: number, focalCm: number): { minX: number; maxX: number } {
  const minX = Math.min(-110, -objectCm - 16, -focalCm * 2 - 16)
  const maxX = kind === 'concave-mirror' ? Math.max(55, focalCm + 12) : Math.max(120, focalCm * 2 + 16)
  return { minX, maxX }
}

function onScreen(x: number, y: number, minX: number, maxX: number): boolean {
  return x >= minX + 4 && x <= maxX - 4 && Math.abs(y) <= 8
}

function clipEnd(inside: Point, outside: Point, minX: number, maxX: number, limitY: number): Point {
  let t = 1
  const dx = outside.x - inside.x
  const dy = outside.y - inside.y
  const consider = (delta: number, start: number, limit: number) => {
    if (Math.abs(delta) < 1e-9) return
    const hit = (limit - start) / delta
    if (hit >= 0 && hit < t) t = hit
  }
  if (outside.x < minX) consider(dx, inside.x, minX)
  if (outside.x > maxX) consider(dx, inside.x, maxX)
  if (outside.y < -limitY) consider(dy, inside.y, -limitY)
  if (outside.y > limitY) consider(dy, inside.y, limitY)
  return { x: inside.x + dx * t, y: inside.y + dy * t }
}

function clipLine(points: Point[], minX: number, maxX: number, limitY: number): Point[] {
  const inside = (point: Point) => point.x >= minX && point.x <= maxX && Math.abs(point.y) <= limitY
  const kept: Point[] = []
  for (let i = 0; i < points.length; i++) {
    const current = points[i]
    if (inside(current)) {
      kept.push(current)
      continue
    }
    const previous = points[i - 1]
    const next = points[i + 1]
    if (previous && inside(previous)) kept.push(clipEnd(previous, current, minX, maxX, limitY))
    if (next && inside(next)) kept.push(clipEnd(next, current, minX, maxX, limitY))
  }
  return kept
}

/**
 * Three textbook rays. x is centimetres. y is in object-heights, so the object tip is at y = 1
 * and a real image tip is at y = magnification. Rays stop at the image when it is on screen.
 */
export function buildRays(
  kind: OpticKind,
  objectCm: number,
  focalCm: number,
  image: Point | null,
  minX: number,
  maxX: number,
): Ray[] {
  const object: Point = { x: -objectCm, y: 1 }
  const focal = Math.abs(focalCm)
  const showImage = image !== null && onScreen(image.x, image.y, minX, maxX)
  const virtual = image !== null && ((kind === 'concave-mirror' && image.x > 0) || (kind !== 'concave-mirror' && image.x < 0))

  const forward = (from: Point, through: Point, stopX: number): Point => {
    const end = atX(from, through, stopX) ?? { x: stopX, y: from.y }
    return end
  }

  if (kind === 'concave-mirror') {
    const focus: Point = { x: -focal, y: 0 }
    const centre: Point = { x: -2 * focal, y: 0 }
    const parallelHit: Point = { x: 0, y: 1 }
    const throughFocus = atX(focus, object, 0)
    const throughCentre = atX(object, centre, 0)
    const rays: Ray[] = [
      {
        name: 'parallel',
        solid: [object, parallelHit, showImage && image && image.x < 0 ? image : forward(parallelHit, focus, minX)],
        dashed: virtual && showImage && image ? [parallelHit, image] : [],
      },
    ]
    if (throughFocus) {
      rays.push({
        name: 'focus',
        solid: [object, throughFocus, { x: minX, y: throughFocus.y }],
        dashed: virtual && showImage && image ? [throughFocus, image] : [],
      })
    }
    if (throughCentre) {
      rays.push({
        name: 'centre',
        solid: [object, throughCentre],
        dashed: virtual && showImage && image ? [throughCentre, image] : [],
      })
    }
    return rays
  }

  const farFocus: Point = { x: focal, y: 0 }
  const nearFocus: Point = { x: -focal, y: 0 }
  const centre: Point = { x: 0, y: 0 }
  const centreEnd = atX(object, centre, maxX)

  if (kind === 'convex-lens') {
    const parallelHit: Point = { x: 0, y: 1 }
    const aimed = atX(object, nearFocus, 0)
    const rays: Ray[] = [
      {
        name: 'parallel',
        solid: [object, parallelHit, showImage && image && image.x > 0 ? image : forward(parallelHit, farFocus, maxX)],
        dashed: virtual && showImage && image ? [parallelHit, image] : [],
      },
    ]
    if (centreEnd) {
      // The centre ray is straight. A virtual image sits on its backward extension.
      rays.push({
        name: 'centre',
        solid: [object, centreEnd],
        dashed: virtual && showImage && image ? [centre, image] : [],
      })
    }
    if (aimed) {
      rays.push({
        name: 'focus',
        solid: [object, aimed, showImage && image && image.x > 0 ? image : { x: maxX, y: aimed.y }],
        dashed: virtual && showImage && image ? [aimed, image] : [],
      })
    }
    return rays
  }

  const parallelHit: Point = { x: 0, y: 1 }
  const aimed = atX(object, farFocus, 0)
  const rays: Ray[] = [
    {
      name: 'parallel',
      solid: [object, parallelHit, forward(nearFocus, parallelHit, maxX)],
      dashed: showImage && image ? [parallelHit, image] : [],
    },
  ]
  if (centreEnd) {
    rays.push({
      name: 'centre',
      solid: [object, centreEnd],
      dashed: showImage && image ? [centre, image] : [],
    })
  }
  if (aimed) {
    rays.push({
      name: 'focus',
      solid: [object, aimed, { x: maxX, y: aimed.y }],
      dashed: showImage && image ? [aimed, image] : [],
    })
  }
  return rays
}

export default function OpticsSim() {
  const { lang } = useI18n()
  const { phys: p } = useSurface()
  const [kind, setKind] = useState<OpticKind>('convex-lens')
  const [objectCm, setObjectCm] = useState(40)
  const [focalCm, setFocalCm] = useState(15)

  const focal = signedFocalLength(kind, focalCm)
  const imageCm = imageDistanceCm(focal, objectCm)
  const mag = imageCm === null ? null : magnification(imageCm, objectCm)
  const summary = imageSummary(lang, kind, imageCm, objectCm)

  const scene = useMemo(() => {
    const { minX, maxX } = sceneBounds(kind, objectCm, focalCm)
    const imageX = imageCm === null || mag === null ? null : kind === 'concave-mirror' ? -imageCm : imageCm
    const image = imageX === null || mag === null ? null : { x: imageX, y: mag }
    const visible = image !== null && onScreen(image.x, image.y, minX, maxX)
    const yExtent = Math.max(1.55, visible && image ? Math.abs(image.y) * 1.22 : 1.55)
    const rays = buildRays(kind, objectCm, focalCm, visible ? image : null, minX, maxX).map((ray) => ({
      ...ray,
      solid: clipLine(ray.solid, minX, maxX, yExtent),
      dashed: clipLine(ray.dashed, minX, maxX, yExtent),
    }))
    return { minX, maxX, rays, yExtent, image: visible ? image : null }
  }, [focalCm, imageCm, kind, mag, objectCm])

  const scaleX = (VIEW_W - PAD.left - PAD.right) / (scene.maxX - scene.minX)
  const scaleY = (VIEW_H / 2 - PAD.top) / scene.yExtent
  const toX = (cm: number) => PAD.left + (cm - scene.minX) * scaleX
  const toY = (height: number) => VIEW_H / 2 - height * scaleY
  const axisY = toY(0)
  const line = (points: Point[]) => points.map((point) => `${toX(point.x).toFixed(1)},${toY(point.y).toFixed(1)}`).join(' ')

  const opticX = toX(0)
  const objectX = toX(-objectCm)
  const imageX = scene.image ? toX(scene.image.x) : null
  const lensTop = 32
  const lensBottom = VIEW_H - 32

  return (
    <div className="sim">
      <div className="optic-kinds" role="group" aria-label={p.opticLabel}>
        {KIND_IDS.map((id) => (
          <button key={id} type="button" className={id === kind ? 'active' : ''} aria-pressed={id === kind} onClick={() => setKind(id)}>
            {kindLabel(id, p)}
          </button>
        ))}
      </div>
      <div className="sim-stage">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="sim-svg" role="img" aria-label="Ray diagram">
          <line x1={PAD.left} y1={axisY} x2={VIEW_W - PAD.right} y2={axisY} className="sim-ground" />
          {kind === 'concave-mirror' ? (
            <path d={`M ${opticX} ${lensTop} Q ${opticX + 26} ${axisY} ${opticX} ${lensBottom}`} className="mirror-curve" />
          ) : kind === 'convex-lens' ? (
            <path d={`M ${opticX} ${lensTop} Q ${opticX + 18} ${axisY} ${opticX} ${lensBottom} Q ${opticX - 18} ${axisY} ${opticX} ${lensTop}`} className="lens-curve" />
          ) : (
            <path
              d={`M ${opticX - 14} ${lensTop} Q ${opticX + 8} ${axisY} ${opticX - 14} ${lensBottom} M ${opticX + 14} ${lensTop} Q ${opticX - 8} ${axisY} ${opticX + 14} ${lensBottom}`}
              className="lens-curve"
            />
          )}

          {scene.rays.map((ray) => (
            <g key={ray.name} className={`ray ray-${ray.name}`}>
              {ray.solid.length > 1 && <polyline points={line(ray.solid)} />}
              {ray.dashed.length > 1 && <polyline points={line(ray.dashed)} className="ray-dashed" />}
            </g>
          ))}

          <line x1={objectX} y1={axisY} x2={objectX} y2={toY(1)} className="object-arrow" />
          <polygon points={`${objectX},${toY(1)} ${objectX - 5},${toY(1) + 8} ${objectX + 5},${toY(1) + 8}`} className="object-arrow" />
          {scene.image && imageX !== null && (
            <>
              <line x1={imageX} y1={axisY} x2={imageX} y2={toY(scene.image.y)} className="image-arrow" />
              <polygon
                points={
                  scene.image.y >= 0
                    ? `${imageX},${toY(scene.image.y)} ${imageX - 5},${toY(scene.image.y) + 8} ${imageX + 5},${toY(scene.image.y) + 8}`
                    : `${imageX},${toY(scene.image.y)} ${imageX - 5},${toY(scene.image.y) - 8} ${imageX + 5},${toY(scene.image.y) - 8}`
                }
                className="image-arrow"
              />
            </>
          )}

          <line x1={toX(-focalCm)} y1={axisY - 8} x2={toX(-focalCm)} y2={axisY + 8} className="focus-tick" />
          <text x={toX(-focalCm)} y={Math.min(axisY + 20, VIEW_H - 10)} textAnchor="middle" className="sim-axis-label">F</text>
          {kind !== 'concave-mirror' && (
            <>
              <line x1={toX(focalCm)} y1={axisY - 8} x2={toX(focalCm)} y2={axisY + 8} className="focus-tick" />
              <text x={toX(focalCm)} y={Math.min(axisY + 20, VIEW_H - 10)} textAnchor="middle" className="sim-axis-label">F</text>
            </>
          )}
          {kind === 'concave-mirror' && (
            <>
              <line x1={toX(-2 * focalCm)} y1={axisY - 8} x2={toX(-2 * focalCm)} y2={axisY + 8} className="focus-tick" />
              <text x={toX(-2 * focalCm)} y={Math.min(axisY + 20, VIEW_H - 10)} textAnchor="middle" className="sim-axis-label">C</text>
            </>
          )}
          <text x={objectX} y={Math.max(16, toY(1) - 8)} textAnchor="middle" className="sim-axis-label">{p.object}</text>
          {scene.image && imageX !== null && (
            <text
              x={imageX + (imageX >= objectX ? 8 : -8)}
              y={Math.max(16, Math.min(VIEW_H - 12, toY(scene.image.y) + (scene.image.y >= 0 ? -8 : 16)))}
              textAnchor={imageX >= objectX ? 'start' : 'end'}
              className="sim-axis-label"
            >
              {p.image}
            </text>
          )}
        </svg>
      </div>

      <div className="sim-controls">
        <div className="sim-sliders">
          <label>
            <span>{p.object}</span>
            <input type="range" min={12} max={80} step={1} value={objectCm} onChange={(e) => setObjectCm(+e.target.value)} />
            <output>{objectCm} cm</output>
          </label>
          <label>
            <span>{p.focal}</span>
            <input type="range" min={8} max={30} step={1} value={focalCm} onChange={(e) => setFocalCm(+e.target.value)} />
            <output>{focalCm} cm</output>
          </label>
        </div>
        <p className="optic-summary">{summary}</p>
        <div className="sim-readout">
          <div>
            <span className="sim-stat-label">{p.objectDistance}</span>
            <span className="sim-stat-value">{objectCm} cm</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.imageDistance}</span>
            <span className="sim-stat-value">{imageCm === null ? p.veryFar : `${imageCm.toFixed(1)} cm`}</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.magnification}</span>
            <span className="sim-stat-value">{mag === null ? '—' : `${mag.toFixed(2)}×`}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
