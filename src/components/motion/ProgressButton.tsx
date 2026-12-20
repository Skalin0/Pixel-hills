import { ButtonHTMLAttributes } from 'react'
import './motion.css'

/** Keeps the button's size while a request is in flight, and shows progress in place of the label. */
export function ProgressButton({
  busy,
  children,
  className,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { busy: boolean }) {
  return (
    <button
      {...rest}
      className={`progress-btn${busy ? ' is-busy' : ''}${className ? ` ${className}` : ''}`}
      disabled={disabled || busy}
      aria-busy={busy}
    >
      <span className="progress-label">{children}</span>
      {busy && <span className="progress-spin" aria-hidden />}
    </button>
  )
}
