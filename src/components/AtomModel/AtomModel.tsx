import { CSSProperties } from 'react'
import './AtomModel.css'

interface AtomModelProps {
  /** Electron shells, innermost first. */
  shells: number[]
  /** Overall diameter in pixels. */
  size?: number
  /** Whether the orbitals should spin. */
  animate?: boolean
  /** Optional nucleus label, e.g. the element symbol. */
  nucleusLabel?: string
  className?: string
}

/**
 * A Bohr-style atom: concentric orbitals with evenly spaced, rotating electrons.
 * Faithful to the original CSS art, but electron angles/orbital sizing are
 * computed inline instead of via large Sass loops.
 */
export default function AtomModel({
  shells,
  size = 220,
  animate = true,
  nucleusLabel,
  className,
}: AtomModelProps) {
  const shellCount = shells.length

  return (
    <div
      className={`atom-model${className ? ` ${className}` : ''}`}
      style={{ width: size, height: size }}
    >
      <div className="atom-nucleus">{nucleusLabel}</div>

      {shells.map((electronCount, shellIndex) => {
        // Innermost orbital is smallest; each outer shell grows toward the edge.
        const inset = ((shellIndex + 1) / (shellCount + 1)) * 50
        const duration = 22 - shellIndex * 2.4
        const orbitalStyle: CSSProperties = {
          inset: `${inset}%`,
          animationDuration: `${Math.max(duration, 6)}s`,
          animationDirection: shellIndex % 2 === 0 ? 'normal' : 'reverse',
          animationPlayState: animate ? 'running' : 'paused',
        }

        return (
          <div className="orbital" style={orbitalStyle} key={shellIndex}>
            {Array.from({ length: electronCount }).map((_, i) => {
              const angle = (360 / electronCount) * i
              return (
                <div
                  className="electron"
                  key={i}
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <span className="electron-dot" />
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
