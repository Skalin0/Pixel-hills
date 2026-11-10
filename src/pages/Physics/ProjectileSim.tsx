import { useEffect, useMemo, useRef, useState } from 'react'
import { fill } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import { logEvent } from '../../study/logEvent'
import { tickStep } from './formulas'

const VIEW_W = 640
const VIEW_H = 380
const PAD = { left: 58, right: 16, top: 12, bottom: 42 }

function formatTick(value: number, step: number): string {
  return step < 1 ? value.toFixed(1) : String(Math.round(value))
}

export default function ProjectileSim() {
  const { phys: p } = useSurface()
  const [angle, setAngle] = useState(45)
  const [speed, setSpeed] = useState(30)
  const [gravity, setGravity] = useState(9.8)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const rafRef = useRef<number>()
  const startRef = useRef<number>()

  // Horizontal velocity stays constant. Gravity changes only the vertical velocity.
  const { flightTime, range, maxHeight, vx, vy } = useMemo(() => {
    const rad = (angle * Math.PI) / 180
    const vx = speed * Math.cos(rad)
    const vy = speed * Math.sin(rad)
    const flightTime = (2 * vy) / gravity
    const range = vx * flightTime
    const maxHeight = (vy * vy) / (2 * gravity)
    return { flightTime, range, maxHeight, vx, vy }
  }, [angle, speed, gravity])

  // Square metres, extended so the grid covers the whole graph and not only the flight.
  const usableW = VIEW_W - PAD.left - PAD.right
  const usableH = VIEW_H - PAD.top - PAD.bottom
  const plotAspect = usableW / usableH
  const minWorldW = Math.max(range * 1.08, 1)
  const minWorldH = Math.max(maxHeight * 1.18, 1)
  const worldW = minWorldW / minWorldH > plotAspect ? minWorldW : minWorldH * plotAspect
  const worldH = worldW / plotAspect
  const xStep = tickStep(worldW)
  const yStep = tickStep(worldH)
  const scale = usableW / worldW

  const toScreen = (x: number, y: number) => ({
    px: PAD.left + x * scale,
    py: VIEW_H - PAD.bottom - y * scale,
  })

  const origin = toScreen(0, 0)
  const xTicks = useMemo(() => {
    const ticks: number[] = []
    for (let x = 0; x <= worldW + xStep * 0.01; x += xStep) ticks.push(x)
    return ticks
  }, [worldW, xStep])
  const yTicks = useMemo(() => {
    const ticks: number[] = []
    for (let y = 0; y <= worldH + yStep * 0.01; y += yStep) ticks.push(y)
    return ticks
  }, [worldH, yStep])

  const pathData = useMemo(() => {
    const project = (x: number, y: number) => ({
      px: PAD.left + x * scale,
      py: VIEW_H - PAD.bottom - y * scale,
    })
    const steps = 60
    let d = ''
    for (let i = 0; i <= steps; i++) {
      const t = (flightTime * i) / steps
      const x = vx * t
      const y = Math.max(vy * t - 0.5 * gravity * t * t, 0)
      const point = project(x, y)
      d += `${i === 0 ? 'M' : 'L'}${point.px.toFixed(1)} ${point.py.toFixed(1)} `
    }
    return d
  }, [flightTime, vx, vy, gravity, scale])

  const cx = vx * time
  const cy = Math.max(vy * time - 0.5 * gravity * time * time, 0)
  const ball = toScreen(cx, cy)
  const far = toScreen(worldW, worldH)

  useEffect(() => {
    if (!playing) return
    startRef.current = undefined

    const tick = (now: number) => {
      if (startRef.current === undefined) startRef.current = now
      const elapsed = (now - startRef.current) / 1000
      if (elapsed >= flightTime) {
        setTime(flightTime)
        setPlaying(false)
        return
      }
      setTime(elapsed)
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [playing, flightTime])

  const launch = () => {
    logEvent('projectile_run', { angle, speed, gravity: Math.round(gravity * 10) / 10 })
    setTime(0)
    setPlaying(true)
  }

  const reset = () => {
    setPlaying(false)
    setTime(0)
  }

  return (
    <div className="sim">
      <div className="sim-stage">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="sim-svg" role="img" aria-label="Projectile on a metre grid">
          <rect
            x={PAD.left}
            y={PAD.top}
            width={usableW}
            height={usableH}
            className="sim-grid-frame"
          />
          {yTicks.map((y) => {
            const row = toScreen(0, y)
            return (
              <g key={`y-${y}`}>
                <line x1={origin.px} y1={row.py} x2={far.px} y2={row.py} className="sim-grid" />
                {y > 0 && (
                  <text x={origin.px - 8} y={row.py + 4} textAnchor="end" className="sim-axis-label">
                    {formatTick(y, yStep)}
                  </text>
                )}
              </g>
            )
          })}
          {xTicks.map((x) => {
            const col = toScreen(x, 0)
            return (
              <g key={`x-${x}`}>
                <line x1={col.px} y1={origin.py} x2={col.px} y2={far.py} className="sim-grid" />
                <text x={col.px} y={origin.py + 16} textAnchor="middle" className="sim-axis-label">
                  {formatTick(x, xStep)}
                </text>
              </g>
            )
          })}
          <text x={(origin.px + far.px) / 2} y={VIEW_H - 8} textAnchor="middle" className="sim-axis-title">
            {p.distanceM}
          </text>
          <text x={16} y={(origin.py + far.py) / 2} textAnchor="middle" transform={`rotate(-90 16 ${(origin.py + far.py) / 2})`} className="sim-axis-title">
            {p.heightM}
          </text>
          <line x1={origin.px} y1={origin.py} x2={far.px} y2={origin.py} className="sim-ground" />
          <path d={pathData} className="sim-path" />
          <line
            x1={origin.px}
            y1={origin.py}
            x2={origin.px + Math.cos((angle * Math.PI) / 180) * 52}
            y2={origin.py - Math.sin((angle * Math.PI) / 180) * 52}
            className="sim-angle"
          />
          <line x1={ball.px} y1={ball.py} x2={ball.px} y2={origin.py} className="sim-guide" />
          <line x1={origin.px} y1={ball.py} x2={ball.px} y2={ball.py} className="sim-guide" />
          <circle cx={ball.px} cy={ball.py} r="8" className="sim-ball" />
          <text x={VIEW_W - PAD.right - 6} y={PAD.top + 16} textAnchor="end" className="sim-live-label">
            {fill(p.across, { x: cx.toFixed(1), y: cy.toFixed(1) })}
          </text>
        </svg>
      </div>

      <div className="sim-controls">
        <div className="sim-sliders">
          <label>
            <span>{p.angle}</span>
            <input type="range" min={5} max={85} value={angle} onChange={(e) => { reset(); setAngle(+e.target.value) }} />
            <output>{angle}&deg;</output>
          </label>
          <label>
            <span>{p.speed}</span>
            <input type="range" min={5} max={60} value={speed} onChange={(e) => { reset(); setSpeed(+e.target.value) }} />
            <output>{speed} m/s</output>
          </label>
          <label>
            <span>{p.gravity}</span>
            <input type="range" min={1} max={25} step={0.1} value={gravity} onChange={(e) => { reset(); setGravity(+e.target.value) }} />
            <output>{gravity.toFixed(1)} m/s&sup2;</output>
          </label>
        </div>

        <div className="sim-buttons">
          <button className="sim-launch" onClick={launch} disabled={playing}>
            &#9654; {p.launch}
          </button>
          <button className="sim-reset" onClick={reset}>
            {p.reset}
          </button>
        </div>

        <div className="sim-readout">
          <div>
            <span className="sim-stat-label">{p.distanceNow}</span>
            <span className="sim-stat-value">{cx.toFixed(1)} m</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.heightNow}</span>
            <span className="sim-stat-value">{cy.toFixed(1)} m</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.range}</span>
            <span className="sim-stat-value">{range.toFixed(1)} m</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.maxHeight}</span>
            <span className="sim-stat-value">{maxHeight.toFixed(1)} m</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.flight}</span>
            <span className="sim-stat-value">{flightTime.toFixed(2)} s</span>
          </div>
        </div>
      </div>
    </div>
  )
}
