import { ReactNode, useLayoutEffect, useRef, useState } from 'react'
import './motion.css'

/** Slides one pill under whichever child button is marked on, active, or aria-pressed. */
export function GlidePills({
  className,
  children,
  role,
  'aria-label': ariaLabel,
}: {
  className?: string
  children: ReactNode
  role?: string
  'aria-label'?: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0, ready: false })

  useLayoutEffect(() => {
    const root = track.current
    if (!root) return
    const place = () => {
      const active = root.querySelector<HTMLElement>('button.on, button.active, button[aria-pressed="true"]')
      if (!active) return
      setPill({
        x: active.offsetLeft,
        y: active.offsetTop,
        w: active.offsetWidth,
        h: active.offsetHeight,
        ready: true,
      })
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(root)
    return () => observer.disconnect()
  }, [children])

  return (
    <div className={`glide-track${className ? ` ${className}` : ''}`} ref={track} role={role} aria-label={ariaLabel}>
      <span
        className={`glide-pill${pill.ready ? ' ready' : ''}`}
        aria-hidden
        style={{ width: pill.w, height: pill.h, transform: `translate(${pill.x}px, ${pill.y}px)` }}
      />
      {children}
    </div>
  )
}
