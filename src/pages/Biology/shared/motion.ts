import { RefObject, useEffect, useRef, useState } from 'react'

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

/** Read once when the lab opens, so a lab that starts paused stays paused until the student presses play. */
export function useReducedMotion(): boolean {
  const [reduced] = useState(prefersReducedMotion)
  return reduced
}

/**
 * Runs onFrame on each animation frame while `running` is true, the element is on screen and the browser tab
 * is visible. dt is in milliseconds and capped, so coming back to the tab does not make the scene jump.
 */
export function useFrameLoop(
  target: RefObject<Element>,
  running: boolean,
  onFrame: (dt: number, now: number) => void,
): void {
  const callback = useRef(onFrame)
  useEffect(() => {
    callback.current = onFrame
  })

  useEffect(() => {
    if (!running) return
    let frame = 0
    let last = 0
    let onScreen = true
    let shown = document.visibilityState !== 'hidden'

    const stop = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      last = 0
    }
    const tick = (now: number) => {
      frame = 0
      const dt = last ? Math.min(now - last, 64) : 16
      last = now
      callback.current(dt, now)
      schedule()
    }
    const schedule = () => {
      if (frame || !onScreen || !shown) return
      frame = requestAnimationFrame(tick)
    }

    const element = target.current
    const observer =
      element && typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting
            if (onScreen) schedule()
            else stop()
          })
        : null
    if (observer && element) observer.observe(element)
    const onVisibility = () => {
      shown = document.visibilityState !== 'hidden'
      if (shown) schedule()
      else stop()
    }
    document.addEventListener('visibilitychange', onVisibility)
    schedule()
    return () => {
      stop()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [running, target])
}

/** Smooth closed outline through the points (Catmull-Rom turned into cubic Bézier curves), for SVG paths. */
export function smoothClosedPath(points: Array<[number, number]>, tension = 1): string {
  const n = points.length
  if (n < 3) return ''
  const f = (value: number) => value.toFixed(1)
  let d = `M${f(points[0][0])} ${f(points[0][1])}`
  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i - 1 + n) % n]
    const p1 = points[i]
    const p2 = points[(i + 1) % n]
    const p3 = points[(i + 2) % n]
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`
  }
  return `${d} Z`
}

/** Smooth open curve through the points. */
export function smoothOpenPath(points: Array<[number, number]>): string {
  const n = points.length
  if (n < 2) return ''
  const f = (value: number) => value.toFixed(1)
  let d = `M${f(points[0][0])} ${f(points[0][1])}`
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(n - 1, i + 2)]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`
  }
  return d
}
