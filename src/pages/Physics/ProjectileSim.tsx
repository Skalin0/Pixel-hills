import { useEffect, useMemo, useRef, useState } from 'react'
import { logEvent } from '../../study/logEvent'

const VIEW_W = 620
const VIEW_H = 340
const PADDING = 30

export default function ProjectileSim() {
  const [angle, setAngle] = useState(45)
  const [speed, setSpeed] = useState(30)
  const [gravity, setGravity] = useState(9.8)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const rafRef = useRef<number>()
  const startRef = useRef<number>()

  // Physics derived from launch parameters.
  const { flightTime, range, maxHeight, vx, vy } = useMemo(() => {
    const rad = (angle * Math.PI) / 180
    const vx = speed * Math.cos(rad)
    const vy = speed * Math.sin(rad)
    const flightTime = (2 * vy) / gravity
    const range = vx * flightTime
    const maxHeight = (vy * vy) / (2 * gravity)
    return { flightTime, range, maxHeight, vx, vy }
  }, [angle, speed, gravity])

  // Scale world metres into the SVG viewBox so the whole arc fits.
  const scale = useMemo(() => {
    const usableW = VIEW_W - PADDING * 2
    const usableH = VIEW_H - PADDING * 2
    const sx = range > 0 ? usableW / range : 1
    const sy = maxHeight > 0 ? usableH / maxHeight : 1
    return Math.min(sx, sy)
  }, [range, maxHeight])

  const toScreen = (x: number, y: number) => ({
    px: PADDING + x * scale,
    py: VIEW_H - PADDING - y * scale,
  })

  // Full trajectory path for the dotted arc.
  const pathData = useMemo(() => {
    const steps = 60
    let d = ''
    for (let i = 0; i <= steps; i++) {
      const t = (flightTime * i) / steps
      const x = vx * t
      const y = vy * t - 0.5 * gravity * t * t
      const { px, py } = toScreen(x, Math.max(y, 0))
      d += `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)} `
    }
    return d
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flightTime, vx, vy, gravity, scale])

  // Current projectile position.
  const cx = vx * time
  const cy = Math.max(vy * time - 0.5 * gravity * time * time, 0)
  const ball = toScreen(cx, cy)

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
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="sim-svg">
          {/* ground */}
          <line
            x1={PADDING}
            y1={VIEW_H - PADDING}
            x2={VIEW_W - PADDING}
            y2={VIEW_H - PADDING}
            className="sim-ground"
          />
          {/* trajectory */}
          <path d={pathData} className="sim-path" />
          {/* launch angle indicator */}
          <line
            x1={PADDING}
            y1={VIEW_H - PADDING}
            x2={PADDING + Math.cos((angle * Math.PI) / 180) * 60}
            y2={VIEW_H - PADDING - Math.sin((angle * Math.PI) / 180) * 60}
            className="sim-angle"
          />
          {/* projectile */}
          <circle cx={ball.px} cy={ball.py} r="8" className="sim-ball" />
        </svg>
      </div>

      <div className="sim-controls">
        <div className="sim-sliders">
          <label>
            <span>Angle</span>
            <input type="range" min={5} max={85} value={angle} onChange={(e) => { reset(); setAngle(+e.target.value) }} />
            <output>{angle}&deg;</output>
          </label>
          <label>
            <span>Speed</span>
            <input type="range" min={5} max={60} value={speed} onChange={(e) => { reset(); setSpeed(+e.target.value) }} />
            <output>{speed} m/s</output>
          </label>
          <label>
            <span>Gravity</span>
            <input type="range" min={1} max={25} step={0.1} value={gravity} onChange={(e) => { reset(); setGravity(+e.target.value) }} />
            <output>{gravity.toFixed(1)} m/s&sup2;</output>
          </label>
        </div>

        <div className="sim-buttons">
          <button className="sim-launch" onClick={launch} disabled={playing}>
            &#9654; Launch
          </button>
          <button className="sim-reset" onClick={reset}>
            Reset
          </button>
        </div>

        <div className="sim-readout">
          <div>
            <span className="sim-stat-label">Range</span>
            <span className="sim-stat-value">{range.toFixed(1)} m</span>
          </div>
          <div>
            <span className="sim-stat-label">Max height</span>
            <span className="sim-stat-value">{maxHeight.toFixed(1)} m</span>
          </div>
          <div>
            <span className="sim-stat-label">Flight time</span>
            <span className="sim-stat-value">{flightTime.toFixed(2)} s</span>
          </div>
        </div>
      </div>
    </div>
  )
}
