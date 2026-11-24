import { KeyboardEvent, PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useCopy } from '../../i18n/copy'
import './viewer3d.css'

export interface Atom3D {
  x: number
  y: number
  z: number
  /** Drawn radius, in the same unit as the position. */
  r: number
  /** Hex colour such as '#ff0d0d'. */
  color: string
  label?: string
}

export interface Bond3D {
  a: number
  b: number
  order?: 1 | 2 | 3
  /** One colour for the whole bond. Without it, each half takes its atom's colour. */
  color?: string
  /** Thickness in the position unit. */
  width?: number
  dashed?: boolean
}

interface Viewer3DProps {
  atoms: Atom3D[]
  bonds: Bond3D[]
  ariaLabel: string
  height?: number
  autoRotate?: boolean
  showLabels?: boolean
  selected?: number | null
  onPick?: (index: number | null) => void
  /** Changing it resets the view, for example when another model is opened. */
  modelKey?: string
  initialPitch?: number
}

const en = {
  spin: 'Turn automatically',
  stop: 'Stop turning',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  tiltUp: 'Tilt up',
  tiltDown: 'Tilt down',
  reset: 'Reset view',
  hint: 'Drag to turn. Pinch or use + and − to zoom. Arrow keys also turn the model.',
}
const rw: typeof en = {
  spin: 'Zunguruka wenyine',
  stop: 'Hagarika kuzunguruka',
  zoomIn: 'Egereza',
  zoomOut: 'Igiza kure',
  tiltUp: 'Ubura hejuru',
  tiltDown: 'Ubura hasi',
  reset: 'Garura uko byari biri',
  hint: 'Kurura kugira ngo uzunguruke. Fata n’intoki ebyiri cyangwa ukoreshe + na − kugira ngo wegereze. Utubuto tw’imyambi na two turazunguruka.',
}

interface Projected {
  sx: number
  sy: number
  depth: number
  scale: number
}

function shade(hex: string, amount: number): string {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const n = parseInt(full, 16)
  const channel = (shift: number) => {
    const c = (n >> shift) & 255
    const next = amount >= 0 ? c + (255 - c) * amount : c * (1 + amount)
    return Math.round(Math.max(0, Math.min(255, next)))
  }
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`
}

function isLight(hex: string): boolean {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const n = parseInt(full, 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 150
}

export default function Viewer3D({
  atoms,
  bonds,
  ariaLabel,
  height = 340,
  autoRotate = true,
  showLabels = true,
  selected = null,
  onPick,
  modelKey,
  initialPitch = -0.35,
}: Viewer3DProps) {
  const copy = useCopy({ en, rw })
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const view = useRef({ yaw: 0.6, pitch: initialPitch, zoom: 1 })
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef({ moved: 0, pinch: 0 })
  const projected = useRef<Projected[]>([])
  const reducedMotion = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [spinning, setSpinning] = useState(autoRotate && !reducedMotion.current)
  const [size, setSize] = useState({ w: 600, h: height })

  useEffect(() => {
    view.current = { yaw: 0.6, pitch: initialPitch, zoom: 1 }
  }, [modelKey, initialPitch])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: Math.max(200, Math.round(entry.contentRect.width)), h: height })
    })
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [height])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || atoms.length === 0) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (canvas.width !== size.w * dpr || canvas.height !== size.h * dpr) {
      canvas.width = size.w * dpr
      canvas.height = size.h * dpr
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size.w, size.h)

    let cx = 0
    let cy = 0
    let cz = 0
    for (const atom of atoms) {
      cx += atom.x
      cy += atom.y
      cz += atom.z
    }
    cx /= atoms.length
    cy /= atoms.length
    cz /= atoms.length
    let radius = 0.5
    for (const atom of atoms) {
      radius = Math.max(radius, Math.hypot(atom.x - cx, atom.y - cy, atom.z - cz) + atom.r)
    }

    const { yaw, pitch, zoom } = view.current
    const cosY = Math.cos(yaw)
    const sinY = Math.sin(yaw)
    const cosP = Math.cos(pitch)
    const sinP = Math.sin(pitch)
    const fit = ((Math.min(size.w, size.h) / 2) * 0.86 * zoom) / radius
    const camera = radius * 4.5

    const points: Projected[] = atoms.map((atom) => {
      const x = atom.x - cx
      const y = atom.y - cy
      const z = atom.z - cz
      const x1 = x * cosY + z * sinY
      const z1 = -x * sinY + z * cosY
      const y2 = y * cosP - z1 * sinP
      const z2 = y * sinP + z1 * cosP
      const perspective = camera / (camera - z2)
      return { sx: size.w / 2 + x1 * fit * perspective, sy: size.h / 2 - y2 * fit * perspective, depth: z2, scale: fit * perspective }
    })
    projected.current = points

    type Item = { depth: number; paint: () => void }
    const items: Item[] = []
    const fog = (depth: number) => 0.55 + 0.45 * ((depth + radius) / (2 * radius))

    for (const bond of bonds) {
      const a = points[bond.a]
      const b = points[bond.b]
      if (!a || !b) continue
      const mid = { sx: (a.sx + b.sx) / 2, sy: (a.sy + b.sy) / 2 }
      const len = Math.hypot(b.sx - a.sx, b.sy - a.sy) || 1
      const nx = -(b.sy - a.sy) / len
      const ny = (b.sx - a.sx) / len
      const scale = (a.scale + b.scale) / 2
      const width = Math.max(1.2, (bond.width ?? 0.13) * scale)
      const order = bond.order ?? 1
      const gap = width * 1.35
      const offsets = order === 1 ? [0] : order === 2 ? [-gap / 2, gap / 2] : [-gap, 0, gap]
      const lineWidth = order === 1 ? width : width * 0.7
      const halves: Array<{ from: Projected; to: { sx: number; sy: number }; color: string; depth: number }> = [
        { from: a, to: mid, color: bond.color ?? atoms[bond.a].color, depth: (a.depth * 3 + b.depth) / 4 },
        { from: b, to: mid, color: bond.color ?? atoms[bond.b].color, depth: (b.depth * 3 + a.depth) / 4 },
      ]
      for (const half of halves) {
        items.push({
          depth: half.depth - 0.001,
          paint: () => {
            ctx.globalAlpha = fog(half.depth)
            ctx.lineCap = 'round'
            ctx.setLineDash(bond.dashed ? [Math.max(2, width), Math.max(3, width * 1.6)] : [])
            for (const offset of offsets) {
              const x1 = half.from.sx + nx * offset
              const y1 = half.from.sy + ny * offset
              const x2 = half.to.sx + nx * offset
              const y2 = half.to.sy + ny * offset
              ctx.strokeStyle = shade(half.color, -0.45)
              ctx.lineWidth = lineWidth + 1.5
              ctx.beginPath()
              ctx.moveTo(x1, y1)
              ctx.lineTo(x2, y2)
              ctx.stroke()
              ctx.strokeStyle = shade(half.color, -0.05)
              ctx.lineWidth = lineWidth
              ctx.beginPath()
              ctx.moveTo(x1, y1)
              ctx.lineTo(x2, y2)
              ctx.stroke()
            }
            ctx.setLineDash([])
          },
        })
      }
    }

    atoms.forEach((atom, index) => {
      const p = points[index]
      const r = Math.max(2, atom.r * p.scale)
      items.push({
        depth: p.depth,
        paint: () => {
          ctx.globalAlpha = fog(p.depth)
          const gradient = ctx.createRadialGradient(p.sx - r * 0.35, p.sy - r * 0.4, r * 0.12, p.sx, p.sy, r)
          gradient.addColorStop(0, shade(atom.color, 0.55))
          gradient.addColorStop(0.55, atom.color)
          gradient.addColorStop(1, shade(atom.color, -0.5))
          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)'
          ctx.lineWidth = 1
          ctx.stroke()
          if (index === selected) {
            ctx.globalAlpha = 1
            ctx.strokeStyle = '#ffffff'
            ctx.lineWidth = 2.5
            ctx.beginPath()
            ctx.arc(p.sx, p.sy, r + 4, 0, Math.PI * 2)
            ctx.stroke()
          }
          if (showLabels && atom.label && r >= 8) {
            ctx.globalAlpha = 1
            ctx.fillStyle = isLight(atom.color) ? '#101318' : '#ffffff'
            ctx.font = `600 ${Math.min(16, Math.max(10, r * 0.75))}px system-ui, sans-serif`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(atom.label, p.sx, p.sy + 0.5)
          }
        },
      })
    })

    items.sort((left, right) => left.depth - right.depth)
    for (const item of items) item.paint()
    ctx.globalAlpha = 1
  }, [atoms, bonds, selected, showLabels, size])

  useEffect(() => {
    draw()
    if (!spinning) return
    let frame = 0
    let last = performance.now()
    let visible = true
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    if (wrapRef.current) observer.observe(wrapRef.current)
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50)
      last = now
      if (visible && pointers.current.size === 0) {
        view.current.yaw += dt * 0.0005
        draw()
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [draw, spinning])

  const rotate = (dYaw: number, dPitch: number) => {
    view.current.yaw += dYaw
    view.current.pitch = Math.max(-1.5, Math.min(1.5, view.current.pitch + dPitch))
    draw()
  }

  const zoomBy = (factor: number) => {
    view.current.zoom = Math.max(0.45, Math.min(3.2, view.current.zoom * factor))
    draw()
  }

  const pickAt = (clientX: number, clientY: number) => {
    if (!onPick || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    let best: number | null = null
    let bestDepth = -Infinity
    projected.current.forEach((p, index) => {
      const r = Math.max(6, atoms[index].r * p.scale)
      if (Math.hypot(p.sx - x, p.sy - y) <= r && p.depth > bestDepth) {
        best = index
        bestDepth = p.depth
      }
    })
    onPick(best)
  }

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current.moved = 0
    if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()]
      gesture.current.pinch = Math.hypot(p1.x - p2.x, p1.y - p2.y)
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const previous = pointers.current.get(event.pointerId)
    if (!previous) return
    const next = { x: event.clientX, y: event.clientY }
    pointers.current.set(event.pointerId, next)
    if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()]
      const distance = Math.hypot(p1.x - p2.x, p1.y - p2.y)
      if (gesture.current.pinch > 0) zoomBy(distance / gesture.current.pinch)
      gesture.current.pinch = distance
      gesture.current.moved += 10
      return
    }
    const dx = next.x - previous.x
    const dy = next.y - previous.y
    gesture.current.moved += Math.abs(dx) + Math.abs(dy)
    rotate(dx * 0.01, event.pointerType === 'mouse' ? dy * 0.01 : 0)
  }

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const wasTap = pointers.current.size === 1 && gesture.current.moved < 6
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2) gesture.current.pinch = 0
    if (wasTap && event.type === 'pointerup') pickAt(event.clientX, event.clientY)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const step = 0.15
    if (event.key === 'ArrowLeft') rotate(-step, 0)
    else if (event.key === 'ArrowRight') rotate(step, 0)
    else if (event.key === 'ArrowUp') rotate(0, -step)
    else if (event.key === 'ArrowDown') rotate(0, step)
    else if (event.key === '+' || event.key === '=') zoomBy(1.15)
    else if (event.key === '-' || event.key === '_') zoomBy(1 / 1.15)
    else return
    event.preventDefault()
  }

  return (
    <div className="viewer3d" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className="viewer3d-canvas"
        style={{ width: '100%', height: size.h }}
        role="img"
        aria-label={ariaLabel}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        onWheel={(event) => {
          if (!event.ctrlKey && !event.metaKey) return
          event.preventDefault()
          zoomBy(Math.exp(-event.deltaY * 0.002))
        }}
      />
      <div className="viewer3d-tools">
        <button type="button" onClick={() => setSpinning((value) => !value)} aria-pressed={spinning}>
          {spinning ? copy.stop : copy.spin}
        </button>
        <button type="button" onClick={() => zoomBy(1.2)} aria-label={copy.zoomIn} title={copy.zoomIn}>
          +
        </button>
        <button type="button" onClick={() => zoomBy(1 / 1.2)} aria-label={copy.zoomOut} title={copy.zoomOut}>
          −
        </button>
        <button type="button" onClick={() => rotate(0, -0.2)} aria-label={copy.tiltUp} title={copy.tiltUp}>
          ▲
        </button>
        <button type="button" onClick={() => rotate(0, 0.2)} aria-label={copy.tiltDown} title={copy.tiltDown}>
          ▼
        </button>
        <button
          type="button"
          onClick={() => {
            view.current = { yaw: 0.6, pitch: initialPitch, zoom: 1 }
            draw()
          }}
        >
          {copy.reset}
        </button>
      </div>
      <p className="viewer3d-hint">{copy.hint}</p>
    </div>
  )
}
