import { useEffect, useRef, useState } from 'react'
import { useSurface } from '../../i18n/surface'
import { trackWavelengthMark, waveSpeed } from './formulas'

const VIEW_W = 640
const VIEW_H = 280
const PAD = { left: 52, right: 18, top: 16, bottom: 36 }
const LENGTH_M = 8
const HEIGHT_M = 1.8

export default function WaveSim() {
  const { phys: p } = useSurface()
  const [amplitude, setAmplitude] = useState(0.6)
  const [wavelength, setWavelength] = useState(2)
  const [frequency, setFrequency] = useState(0.8)
  const [phase, setPhase] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const markIndex = useRef<number | null>(null)
  const markedWavelength = useRef(wavelength)

  const speed = waveSpeed(frequency, wavelength)
  const period = 1 / frequency

  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setPhase((value) => value + dt * frequency * Math.PI * 2)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, frequency])

  const usableW = VIEW_W - PAD.left - PAD.right
  const usableH = VIEW_H - PAD.top - PAD.bottom
  const toX = (metres: number) => PAD.left + (metres / LENGTH_M) * usableW
  const toY = (metres: number) => PAD.top + ((HEIGHT_M - metres) / (HEIGHT_M * 2)) * usableH
  const axisY = toY(0)

  const samples = 160
  let path = ''
  for (let i = 0; i <= samples; i++) {
    const x = (LENGTH_M * i) / samples
    const y = amplitude * Math.sin((2 * Math.PI * x) / wavelength - phase)
    const px = toX(x)
    const py = toY(y)
    path += `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)} `
  }

  const xTicks = [0, 1, 2, 3, 4, 5, 6, 7, 8]
  const yTicks = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]
  // Follow one crest. When that wavelength leaves the 8 m screen, jump to a new one that fits.
  if (markedWavelength.current !== wavelength) {
    markedWavelength.current = wavelength
    markIndex.current = null
  }
  const mark = trackWavelengthMark(markIndex.current, wavelength, phase / (2 * Math.PI), LENGTH_M)
  markIndex.current = mark.index
  const crest = mark.x

  return (
    <div className="sim">
      <div className="sim-stage">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="sim-svg" role="img" aria-label="Transverse wave on an 8 metre grid">
          {yTicks.map((y) => (
            <line key={`y-${y}`} x1={PAD.left} y1={toY(y)} x2={VIEW_W - PAD.right} y2={toY(y)} className={y === 0 ? 'sim-ground' : 'sim-grid'} />
          ))}
          {xTicks.map((x) => (
            <g key={`x-${x}`}>
              <line x1={toX(x)} y1={PAD.top} x2={toX(x)} y2={VIEW_H - PAD.bottom} className="sim-grid" />
              <text x={toX(x)} y={VIEW_H - PAD.bottom + 16} textAnchor="middle" className="sim-axis-label">
                {x}
              </text>
            </g>
          ))}
          {yTicks.filter((y) => y !== 0).map((y) => (
            <text key={`yl-${y}`} x={PAD.left - 8} y={toY(y) + 4} textAnchor="end" className="sim-axis-label">
              {y}
            </text>
          ))}
          <text x={(PAD.left + VIEW_W - PAD.right) / 2} y={VIEW_H - 6} textAnchor="middle" className="sim-axis-title">
            {p.distanceM}
          </text>
          <path d={path} className="sim-path wave-path" />
          <line x1={toX(crest)} y1={toY(amplitude) - 10} x2={toX(crest + wavelength)} y2={toY(amplitude) - 10} className="wave-mark" />
          <text x={toX(crest + wavelength / 2)} y={toY(amplitude) - 16} textAnchor="middle" className="sim-live-label">
            {`λ ${wavelength.toFixed(1)} m`}
          </text>
          <line x1={toX(crest)} y1={axisY} x2={toX(crest)} y2={toY(amplitude)} className="wave-mark" />
          <text x={toX(crest) + 6} y={(axisY + toY(amplitude)) / 2} className="sim-live-label">
            {`A ${amplitude.toFixed(1)} m`}
          </text>
        </svg>
      </div>

      <div className="sim-controls">
        <div className="sim-sliders">
          <label>
            <span>{p.amplitude}</span>
            <input type="range" min={0.2} max={1.5} step={0.1} value={amplitude} onChange={(e) => setAmplitude(+e.target.value)} />
            <output>{amplitude.toFixed(1)} m</output>
          </label>
          <label>
            <span>{p.wavelength}</span>
            <input type="range" min={0.5} max={4} step={0.1} value={wavelength} onChange={(e) => setWavelength(+e.target.value)} />
            <output>{wavelength.toFixed(1)} m</output>
          </label>
          <label>
            <span>{p.frequency}</span>
            <input type="range" min={0.2} max={3} step={0.1} value={frequency} onChange={(e) => setFrequency(+e.target.value)} />
            <output>{frequency.toFixed(1)} Hz</output>
          </label>
        </div>
        <div className="sim-buttons">
          <button type="button" className="sim-launch" onClick={() => setPlaying((value) => !value)}>
            {playing ? p.pause : p.play}
          </button>
        </div>
        <div className="sim-readout">
          <div>
            <span className="sim-stat-label">{p.period}</span>
            <span className="sim-stat-value">{period.toFixed(2)} s</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.waveSpeed}</span>
            <span className="sim-stat-value">{speed.toFixed(2)} m/s</span>
          </div>
          <div>
            <span className="sim-stat-label">{p.wavelength}</span>
            <span className="sim-stat-value">{wavelength.toFixed(1)} m</span>
          </div>
        </div>
      </div>
    </div>
  )
}
