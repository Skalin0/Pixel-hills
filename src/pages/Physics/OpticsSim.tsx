import { useMemo, useState } from 'react'
import { describeImage, imageDistanceCm, magnification, signedFocalLength, type OpticKind } from './formulas'

const VIEW_W = 640
const VIEW_H = 300
const PAD = { left: 28, right: 28, top: 24, bottom: 24 }
const KINDS: { id: OpticKind; label: string }[] = [
  { id: 'convex-lens', label: 'Convex lens' },
  { id: 'concave-lens', label: 'Concave lens' },
  { id: 'concave-mirror', label: 'Concave mirror' },
]

interface Point {
  x: number
  y: number
}

function atX(a: Point, b: Point, x: number): Point {
  const dx = b.x - a.x
  if (Math.abs(dx) < 1e-9) return { x, y: a.y }
  const t = (x - a.x) / dx
  return { x, y: a.y + t * (b.y - a.y) }
}

interface Ray {
  name: string
  solid: Point[]
  dashed: Point[]
}

/**
 * Three textbook rays. x is centimetres (light travels toward +x for a lens).
 * y is in object-heights, so the object tip is at y = 1 and the image tip is at y = magnification.
 */
function buildRays(kind: OpticKind, objectCm: number, focalCm: number, imageCm: number | null, minX: number, maxX: number): Ray[] {
  const object: Point = { x: -objectCm, y: 1 }
  const focal = Math.abs(focalCm)
  const imageX = imageCm === null ? null : kind === 'concave-mirror' ? -imageCm : imageCm
  const image: Point | null = imageCm === null || imageX === null ? null : { x: imageX, y: magnification(imageCm, objectCm) }
  const virtual = imageCm !== null && imageCm < 0

  if (kind === 'concave-mirror') {
    const focus: Point = { x: -focal, y: 0 }
    const centre: Point = { x: -2 * focal, y: 0 }
    const parallelHit: Point = { x: 0, y: 1 }
    const throughFocusHit: Point = { x: 0, y: atX(focus, object, 0).y }
    const throughCentreHit: Point = { x: 0, y: atX(object, centre, 0).y }
    return [
      {
        name: 'parallel',
        solid: [object, parallelHit, atX(parallelHit, focus, minX)],
        dashed: virtual && image ? [parallelHit, image] : [],
      },
      {
        name: 'focus',
        solid: [object, throughFocusHit, { x: minX, y: throughFocusHit.y }],
        dashed: virtual && image ? [throughFocusHit, image] : [],
      },
      {
        name: 'centre',
        solid: [atX(throughCentreHit, centre, minX), throughCentreHit],
        dashed: virtual && image ? [throughCentreHit, image] : [],
      },
    ]
  }

  const signed = signedFocalLength(kind, focal)
  const farFocus: Point = { x: Math.abs(signed), y: 0 }
  const nearFocus: Point = { x: -Math.abs(signed), y: 0 }
  const centre: Point = { x: 0, y: 0 }

  if (kind === 'convex-lens') {
    const parallelHit: Point = { x: 0, y: 1 }
    const aimed = atX(object, nearFocus, 0)
    return [
      {
        name: 'parallel',
        solid: [object, parallelHit, atX(parallelHit, farFocus, maxX)],
        dashed: virtual && image ? [parallelHit, image] : [],
      },
      {
        name: 'centre',
        solid: [object, atX(object, centre, maxX)],
        dashed: virtual && image ? [centre, image] : [],
      },
      {
        name: 'focus',
        solid: [object, aimed, { x: maxX, y: aimed.y }],
        dashed: virtual && image ? [aimed, image] : [],
      },
    ]
  }

  const parallelHit: Point = { x: 0, y: 1 }
  const aimed = atX(object, farFocus, 0)
  // A concave lens spreads a parallel ray as if it had come from the near focus.
  return [
    {
      name: 'parallel',
      solid: [object, parallelHit, atX(nearFocus, parallelHit, maxX)],
      dashed: image ? [parallelHit, image] : [],
    },
    {
      name: 'centre',
      solid: [object, atX(object, centre, maxX)],
      dashed: image ? [centre, image] : [],
    },
    {
      name: 'focus',
      solid: [object, aimed, { x: maxX, y: aimed.y }],
      dashed: image ? [aimed, image] : [],
    },
  ]
}

export default function OpticsSim() {
  const [kind, setKind] = useState<OpticKind>('convex-lens')
  const [objectCm, setObjectCm] = useState(40)
  const [focalCm, setFocalCm] = useState(15)

  const focal = signedFocalLength(kind, focalCm)
  const imageCm = imageDistanceCm(focal, objectCm)
  const mag = imageCm === null ? null : magnification(imageCm, objectCm)
  const summary = describeImage(kind, imageCm, objectCm)
  const drawable = imageCm !== null && Math.abs(imageCm) <= 160

  const scene = useMemo(() => {
    const focalMark = focalCm
    const xs = [-objectCm, -2 * focalMark, 2 * focalMark, 0]
    if (drawable && imageCm !== null) {
      xs.push(kind === 'concave-mirror' ? -imageCm : imageCm)
    }
    const minX = Math.min(...xs) - 12
    const maxX = Math.max(...xs) + 12
    const rays = buildRays(kind, objectCm, focalCm, drawable ? imageCm : null, minX, maxX)
    const imageY = drawable && mag !== null ? mag : 0
    const yExtent = Math.max(1.35, Math.abs(imageY) * 1.2, 1.35)
    return { minX, maxX, rays, yExtent, imageY }
  }, [drawable, focalCm, imageCm, kind, mag, objectCm])

  const scaleX = (VIEW_W - PAD.left - PAD.right) / (scene.maxX - scene.minX)
  const scaleY = (VIEW_H / 2 - PAD.top) / scene.yExtent
  const toX = (cm: number) => PAD.left + (cm - scene.minX) * scaleX
  const toY = (height: number) => VIEW_H / 2 - height * scaleY
  const axisY = toY(0)

  const line = (points: Point[]) => points.map((point) => `${toX(point.x).toFixed(1)},${toY(point.y).toFixed(1)}`).join(' ')
  const opticX = toX(0)
  const objectX = toX(-objectCm)
  const imageX = drawable && imageCm !== null ? toX(kind === 'concave-mirror' ? -imageCm : imageCm) : null

  return (
    <div className="sim">
      <div className="optic-kinds" role="group" aria-label="Optical instrument">
        {KINDS.map((item) => (
          <button key={item.id} type="button" className={item.id === kind ? 'active' : ''} aria-pressed={item.id === kind} onClick={() => setKind(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="sim-stage">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="sim-svg" role="img" aria-label="Ray diagram">
          <line x1={PAD.left} y1={axisY} x2={VIEW_W - PAD.right} y2={axisY} className="sim-ground" />
          {kind === 'concave-mirror' ? (
            <path d={`M ${opticX} ${toY(1.15)} Q ${opticX + 22} ${axisY} ${opticX} ${toY(-1.15)}`} className="mirror-curve" />
          ) : kind === 'convex-lens' ? (
            <path d={`M ${opticX} ${toY(1.15)} Q ${opticX + 16} ${axisY} ${opticX} ${toY(-1.15)} Q ${opticX - 16} ${axisY} ${opticX} ${toY(1.15)}`} className="lens-curve" />
          ) : (
            <path d={`M ${opticX - 12} ${toY(1.15)} Q ${opticX + 10} ${axisY} ${opticX - 12} ${toY(-1.15)} M ${opticX + 12} ${toY(1.15)} Q ${opticX - 10} ${axisY} ${opticX + 12} ${toY(-1.15)}`} className="lens-curve" />
          )}

          {scene.rays.map((ray) => (
            <g key={ray.name} className={`ray ray-${ray.name}`}>
              <polyline points={line(ray.solid)} />
              {ray.dashed.length > 1 && <polyline points={line(ray.dashed)} className="ray-dashed" />}
            </g>
          ))}

          <line x1={objectX} y1={axisY} x2={objectX} y2={toY(1)} className="object-arrow" />
          <polygon points={`${objectX},${toY(1)} ${objectX - 5},${toY(1) + 8} ${objectX + 5},${toY(1) + 8}`} className="object-arrow" />
          {imageX !== null && (
            <>
              <line x1={imageX} y1={axisY} x2={imageX} y2={toY(scene.imageY)} className="image-arrow" />
              <polygon
                points={
                  scene.imageY >= 0
                    ? `${imageX},${toY(scene.imageY)} ${imageX - 5},${toY(scene.imageY) + 8} ${imageX + 5},${toY(scene.imageY) + 8}`
                    : `${imageX},${toY(scene.imageY)} ${imageX - 5},${toY(scene.imageY) - 8} ${imageX + 5},${toY(scene.imageY) - 8}`
                }
                className="image-arrow"
              />
            </>
          )}

          <line x1={toX(-focalCm)} y1={axisY - 8} x2={toX(-focalCm)} y2={axisY + 8} className="focus-tick" />
          <text x={toX(-focalCm)} y={axisY + 22} textAnchor="middle" className="sim-axis-label">F</text>
          {kind !== 'concave-mirror' && (
            <>
              <line x1={toX(focalCm)} y1={axisY - 8} x2={toX(focalCm)} y2={axisY + 8} className="focus-tick" />
              <text x={toX(focalCm)} y={axisY + 22} textAnchor="middle" className="sim-axis-label">F</text>
            </>
          )}
          {kind === 'concave-mirror' && (
            <>
              <line x1={toX(-2 * focalCm)} y1={axisY - 8} x2={toX(-2 * focalCm)} y2={axisY + 8} className="focus-tick" />
              <text x={toX(-2 * focalCm)} y={axisY + 22} textAnchor="middle" className="sim-axis-label">C</text>
            </>
          )}
          <text x={objectX} y={toY(1) - 8} textAnchor="middle" className="sim-axis-label">object</text>
          {imageX !== null && (
            <text
              x={imageX + (imageX >= objectX ? 8 : -8)}
              y={toY(scene.imageY) + (scene.imageY >= 0 ? -8 : 16)}
              textAnchor={imageX >= objectX ? 'start' : 'end'}
              className="sim-axis-label"
            >
              image
            </text>
          )}
        </svg>
      </div>

      <div className="sim-controls">
        <div className="sim-sliders">
          <label>
            <span>Object</span>
            <input type="range" min={12} max={80} step={1} value={objectCm} onChange={(e) => setObjectCm(+e.target.value)} />
            <output>{objectCm} cm</output>
          </label>
          <label>
            <span>Focal length</span>
            <input type="range" min={8} max={30} step={1} value={focalCm} onChange={(e) => setFocalCm(+e.target.value)} />
            <output>{focalCm} cm</output>
          </label>
        </div>
        <p className="optic-summary">{summary}</p>
        <div className="sim-readout">
          <div>
            <span className="sim-stat-label">Object distance</span>
            <span className="sim-stat-value">{objectCm} cm</span>
          </div>
          <div>
            <span className="sim-stat-label">Image distance</span>
            <span className="sim-stat-value">{imageCm === null ? 'very far' : `${imageCm.toFixed(1)} cm`}</span>
          </div>
          <div>
            <span className="sim-stat-label">Magnification</span>
            <span className="sim-stat-value">{mag === null ? '—' : `${mag.toFixed(2)}×`}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
