import { KeyboardEvent, PointerEvent, ReactNode, useEffect, useRef, useState } from 'react'
import './motion.css'

const HOLD_MS = 800

/** A destructive action runs only after the button is held. Releasing early cancels it. */
export function HoldButton({
  onConfirm,
  children,
  holdLabel,
  className,
  disabled,
}: {
  onConfirm: () => void
  children: ReactNode
  holdLabel: string
  className?: string
  disabled?: boolean
}) {
  const [progress, setProgress] = useState(0)
  const frame = useRef(0)
  const started = useRef(0)
  const done = useRef(false)

  const stop = () => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    started.current = 0
    if (!done.current) setProgress(0)
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  useEffect(() => {
    if (disabled) return
    done.current = false
    setProgress(0)
  }, [disabled])

  const tick = (now: number) => {
    if (!started.current) return
    const next = Math.min(1, (now - started.current) / HOLD_MS)
    setProgress(next)
    if (next >= 1) {
      done.current = true
      started.current = 0
      onConfirm()
      return
    }
    frame.current = requestAnimationFrame(tick)
  }

  const start = () => {
    if (disabled || started.current || done.current) return
    done.current = false
    started.current = performance.now()
    frame.current = requestAnimationFrame(tick)
  }

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    start()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== ' ' && event.key !== 'Enter') return
    event.preventDefault()
    if (!event.repeat) start()
  }

  const onKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== ' ' && event.key !== 'Enter') return
    stop()
  }

  return (
    <button
      type="button"
      className={`hold-btn${className ? ` ${className}` : ''}`}
      disabled={disabled}
      onPointerDown={onPointerDown}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={stop}
    >
      <span className="hold-fill" style={{ transform: `scaleX(${progress})` }} aria-hidden />
      <span className="hold-label">{progress > 0 ? holdLabel : children}</span>
    </button>
  )
}
