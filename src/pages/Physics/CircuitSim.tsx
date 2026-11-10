import { useEffect, useState } from 'react'
import { useSurface } from '../../i18n/surface'
import { circuitCurrent } from './formulas'

const LOOP = { left: 90, right: 520, top: 54, bottom: 186 }

function pointOnLoop(t: number): { x: number; y: number } {
  const width = LOOP.right - LOOP.left
  const height = LOOP.bottom - LOOP.top
  const perimeter = 2 * (width + height)
  let distance = ((t % 1) + 1) % 1
  distance *= perimeter
  if (distance <= width) return { x: LOOP.left + distance, y: LOOP.bottom }
  distance -= width
  if (distance <= height) return { x: LOOP.right, y: LOOP.bottom - distance }
  distance -= height
  if (distance <= width) return { x: LOOP.right - distance, y: LOOP.top }
  distance -= width
  return { x: LOOP.left, y: LOOP.top + distance }
}

export default function CircuitSim() {
  const { phys: p } = useSurface()
  const [voltage, setVoltage] = useState(6)
  const [resistance, setResistance] = useState(10)
  const [closed, setClosed] = useState(true)
  const [offset, setOffset] = useState(0)

  const current = circuitCurrent(voltage, resistance, closed)
  const power = current * current * resistance
  const brightness = Math.max(0, Math.min(1, power / 8))

  useEffect(() => {
    if (current === 0) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setOffset((value) => (value + dt * current * 0.18) % 1)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [current])

  const charges = [0, 1, 2, 3, 4, 5].map((index) => pointOnLoop(offset + index / 6))

  return (
    <div className="sim">
      <div className="sim-stage">
        <svg viewBox="0 0 640 240" className="sim-svg" role="img" aria-label={p.circuitLabel}>
          <line x1={LOOP.left} y1={LOOP.bottom} x2={LOOP.right} y2={LOOP.bottom} className="wire" />
          <line x1={LOOP.right} y1={LOOP.bottom} x2={LOOP.right} y2={LOOP.top} className="wire" />
          <line x1={LOOP.right} y1={LOOP.top} x2={300} y2={LOOP.top} className="wire" />
          <line x1={210} y1={LOOP.top} x2={LOOP.left} y2={LOOP.top} className="wire" />
          <line x1={LOOP.left} y1={LOOP.top} x2={LOOP.left} y2={78} className="wire" />
          <line x1={LOOP.left} y1={162} x2={LOOP.left} y2={LOOP.bottom} className="wire" />

          {/* Battery: the long plate is positive, so conventional current leaves the top. */}
          <line x1={LOOP.left - 16} y1={100} x2={LOOP.left + 16} y2={100} className="battery-plus" />
          <line x1={LOOP.left - 8} y1={116} x2={LOOP.left + 8} y2={116} className="battery-minus" />
          <text x={LOOP.left + 22} y={106} className="sim-axis-label">+</text>
          <text x={LOOP.left + 22} y={124} className="sim-axis-label">−</text>

          {closed ? (
            <line x1={214} y1={LOOP.top} x2={296} y2={LOOP.top} className="switch-closed" />
          ) : (
            <line x1={210} y1={LOOP.top} x2={292} y2={LOOP.top - 28} className="wire switch-open" />
          )}
          <circle cx={210} cy={LOOP.top} r="4" className="wire-joint" />
          <circle cx={300} cy={LOOP.top} r="4" className="wire-joint" />

          <circle cx={LOOP.right} cy={120} r="28" className="bulb-glass" />
          <circle cx={LOOP.right} cy={120} r="34" className="bulb-glow" style={{ opacity: closed ? 0.3 + brightness * 0.7 : 0 }} />
          <path d={`M ${LOOP.right - 12} 108 L ${LOOP.right - 4} 120 L ${LOOP.right + 4} 112 L ${LOOP.right + 12} 132`} className="bulb-filament" />

          {closed &&
            charges.map((charge, index) => (
              <circle key={index} cx={charge.x} cy={charge.y} r="4" className="charge" />
            ))}

          <text x={LOOP.left - 8} y={210} className="sim-axis-label">{p.battery}</text>
          <text x={232} y={36} className="sim-axis-label">{p.switch}</text>
          <text x={LOOP.right - 16} y={210} className="sim-axis-label">{p.bulb}</text>
        </svg>
      </div>

      <div className="sim-controls">
        <div className="sim-sliders">
          <label>
            <span>{p.battery}</span>
            <input type="range" min={1.5} max={12} step={0.5} value={voltage} onChange={(e) => setVoltage(+e.target.value)} />
            <output>{voltage.toFixed(1)} V</output>
          </label>
          <label>
            <span>{p.bulb}</span>
            <input type="range" min={2} max={40} step={1} value={resistance} onChange={(e) => setResistance(+e.target.value)} />
            <output>{resistance} Ω</output>
          </label>
        </div>
        <div className="sim-buttons">
          <button type="button" className="sim-launch" onClick={() => setClosed((value) => !value)} aria-pressed={closed}>
            {closed ? p.openSwitch : p.closeSwitch}
          </button>
        </div>
        <div className="sim-readout">
          <div>
            <span className="sim-stat-label">{p.current}</span>
            <span className="sim-stat-value">{current.toFixed(2)} A</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.power}</span>
            <span className="sim-stat-value">{power.toFixed(2)} W</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.bulb}</span>
            <span className="sim-stat-value">{closed && brightness > 0.05 ? p.lit : p.off}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
