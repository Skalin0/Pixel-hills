import { useEffect, useMemo, useState } from "react"
import { PageIntro, PageWrap } from "@/components/PageIntro.tsx"
import { Button } from "@/components/ui/button.tsx"
import { Label } from "@/components/ui/label.tsx"
import { Slider } from "@/components/ui/slider.tsx"
import { usePageTitle } from "@/lib/title.ts"

const PRESETS = [
  { label: "Moon", g: 1.62 },
  { label: "Mars", g: 3.71 },
  { label: "Earth", g: 9.81 },
  { label: "High g", g: 24.8 },
]

const WIDTH = 680
const HEIGHT = 360
const PAD = 36

export function PhysicsPage() {
  usePageTitle("Physics")
  const [angle, setAngle] = useState(45)
  const [speed, setSpeed] = useState(28)
  const [gravity, setGravity] = useState(9.81)
  const [replay, setReplay] = useState(0)
  const [progress, setProgress] = useState(0)
  const signature = `${angle}-${speed}-${gravity}-${replay}`
  const [seen, setSeen] = useState(signature)
  if (seen !== signature) {
    setSeen(signature)
    setProgress(0)
  }

  const flight = useMemo(() => {
    const radians = (angle * Math.PI) / 180
    const vy = speed * Math.sin(radians)
    const vx = speed * Math.cos(radians)
    const time = (2 * vy) / gravity
    const range = vx * time
    const height = (vy * vy) / (2 * gravity)
    return { radians, vx, vy, time, range, height }
  }, [angle, speed, gravity])

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let frame = 0
    if (reduce) {
      frame = requestAnimationFrame(() => setProgress(1))
      return () => cancelAnimationFrame(frame)
    }
    const start = performance.now()
    const duration = Math.min(2600, Math.max(700, flight.time * 220))
    const step = (now: number) => {
      const next = Math.min(1, (now - start) / duration)
      setProgress(next)
      if (next < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [seen, flight.time])

  const plot = useMemo(() => {
    const samples = 60
    const points: { x: number; y: number }[] = []
    for (let i = 0; i <= samples; i += 1) {
      const t = (flight.time * i) / samples
      const x = flight.vx * t
      const y = flight.vy * t - 0.5 * gravity * t * t
      points.push({ x, y })
    }
    const spanX = Math.max(flight.range, 0.5)
    const spanY = Math.max(flight.height, 0.5)
    const scale = Math.min((WIDTH - PAD * 2) / spanX, (HEIGHT - PAD * 2) / spanY)
    const toScreen = (x: number, y: number) => ({
      sx: PAD + x * scale,
      sy: HEIGHT - PAD - y * scale,
    })
    const line = points
      .map((point, index) => {
        const screen = toScreen(point.x, point.y)
        return `${index === 0 ? "M" : "L"}${screen.sx.toFixed(1)} ${screen.sy.toFixed(1)}`
      })
      .join(" ")
    const t = flight.time * progress
    const ball = toScreen(flight.vx * t, Math.max(0, flight.vy * t - 0.5 * gravity * t * t))
    const ground = toScreen(0, 0)
    return { line, ball, groundY: ground.sy }
  }, [flight, gravity, progress])

  return (
    <PageWrap>
      <PageIntro kicker="Physics bench" title="A projectile, with the drag left out.">
        Flat ground, no air. Change the angle, the speed, or the gravity and the arc updates. The three numbers are the
        closed-form range, height, and flight time, so you can recompute them by hand.
      </PageIntro>

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="space-y-6 rounded-2xl border border-line bg-card p-5">
          <Control label="Angle" value={`${angle.toFixed(0)}°`} min={5} max={90} step={1} current={angle} onChange={setAngle} />
          <Control label="Speed" value={`${speed.toFixed(0)} m/s`} min={8} max={60} step={1} current={speed} onChange={setSpeed} />
          <Control
            label="Gravity"
            value={`${gravity.toFixed(2)} m/s²`}
            min={1}
            max={25}
            step={0.01}
            current={gravity}
            onChange={setGravity}
          />
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button key={preset.label} size="sm" variant={Math.abs(gravity - preset.g) < 0.02 ? "default" : "outline"} onClick={() => setGravity(preset.g)}>
                {preset.label}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            onClick={() => setReplay((count) => count + 1)}
          >
            Launch again
          </Button>
        </div>

        <div>
          <div className="overflow-hidden rounded-2xl border border-line bg-card">
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label="Projectile trajectory">
              <line x1={PAD} x2={WIDTH - 16} y1={plot.groundY} y2={plot.groundY} stroke="#1c1915" strokeWidth={2} />
              <path d={plot.line} fill="none" stroke="#1f6b4a" strokeWidth={2.5} strokeDasharray="6 5" />
              <circle cx={plot.ball.sx} cy={plot.ball.sy} r={8} fill="#c4622d" />
            </svg>
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <Stat label="Range" value={`${flight.range.toFixed(2)} m`} formula="v² sin 2θ / g" />
            <Stat label="Max height" value={`${flight.height.toFixed(2)} m`} formula="(v sin θ)² / 2g" />
            <Stat label="Flight time" value={`${flight.time.toFixed(2)} s`} formula="2 v sin θ / g" />
          </dl>
          <article className="mt-4 rounded-2xl border border-dashed border-line bg-card p-4">
            <h2 className="font-display text-lg font-semibold">Not on this bench yet</h2>
            <p className="mt-1 text-sm text-muted">Circuits, waves, and optics are the next simulations. This preview stops at projectile motion.</p>
          </article>
        </div>
      </div>
    </PageWrap>
  )
}

function Control({
  label,
  value,
  min,
  max,
  step,
  current,
  onChange,
}: {
  label: string
  value: string
  min: number
  max: number
  step: number
  current: number
  onChange: (value: number) => void
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <Label>{label}</Label>
        <span className="font-mono text-xs">{value}</span>
      </div>
      <Slider aria-label={label} min={min} max={max} step={step} value={[current]} onValueChange={(next) => onChange(next[0] ?? min)} />
    </div>
  )
}

function Stat({ label, value, formula }: { label: string; value: string; formula: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-4 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-display text-2xl font-semibold">{value}</dd>
      <p className="font-mono text-[11px] text-muted">{formula}</p>
    </div>
  )
}
