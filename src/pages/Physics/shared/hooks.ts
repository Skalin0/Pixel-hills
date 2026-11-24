import { RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Width of an element in CSS pixels. Diagrams use it as their viewBox width,
 * so SVG text is drawn at its real size on a phone and on a desktop.
 */
export function useElementWidth(ref: RefObject<HTMLElement>, fallback: number): number {
  const [width, setWidth] = useState(fallback)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const update = (next: number) => setWidth(Math.max(240, Math.round(next)))
    update(element.getBoundingClientRect().width)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => update(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

/**
 * Calls onFrame(dt) on every animation frame while `running` is true, the element is on screen
 * and the browser tab is visible. dt is in seconds and capped, so a pause never makes the model jump.
 */
export function useFrameLoop(ref: RefObject<Element>, running: boolean, onFrame: (dt: number) => void): void {
  const callback = useRef(onFrame)
  useEffect(() => {
    callback.current = onFrame
  })

  useEffect(() => {
    if (!running) return
    let frame = 0
    let last: number | null = null
    let onScreen = true
    const tick = (now: number) => {
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05)
      last = now
      frame = requestAnimationFrame(tick)
      callback.current(dt)
    }
    const update = () => {
      const active = onScreen && document.visibilityState === 'visible'
      if (active && frame === 0) {
        last = null
        frame = requestAnimationFrame(tick)
      } else if (!active && frame !== 0) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }
    const element = ref.current
    const observer =
      element && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting
            update()
          })
        : null
    if (observer && element) observer.observe(element)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      cancelAnimationFrame(frame)
      frame = 0
      observer?.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [running, ref])
}
