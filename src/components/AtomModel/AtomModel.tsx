import { CATEGORY_META, type ElementRecord } from "@/data/elements.ts"

type AtomModelProps = {
  symbol: string
  shells: number[]
  size?: number
  category?: ElementRecord["category"]
  label?: string
}

export function AtomModel({ symbol, shells, size = 220, category, label }: AtomModelProps) {
  const cx = size / 2
  const cy = size / 2
  const maxRadius = size / 2 - 10
  const nucleus = Math.max(16, size * 0.11)
  const accent = category ? CATEGORY_META[category].swatch : "#1f6b4a"

  return (
    <figure className="flex flex-col items-center" aria-label={label ?? `${symbol} Bohr model`}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img">
        <circle cx={cx} cy={cy} r={nucleus + 8} fill={accent} opacity={0.12} />
        {shells.map((count, index) => {
          const radius = nucleus + 14 + ((maxRadius - nucleus - 14) * (index + 1)) / shells.length
          const dot = count > 18 ? 2.1 : count > 8 ? 3 : 3.6
          return (
            <g
              key={`${index}-${count}`}
              className={index % 2 === 0 ? "shell-spin" : "shell-spin reverse"}
              style={{ ["--spin" as string]: `${11 + index * 3.5}s` }}
            >
              <circle cx={cx} cy={cy} r={radius} fill="none" stroke={accent} strokeOpacity={0.45} strokeWidth={1} />
              {Array.from({ length: count }, (_, electron) => {
                const angle = (electron / count) * Math.PI * 2 - Math.PI / 2
                return (
                  <circle
                    key={electron}
                    cx={cx + Math.cos(angle) * radius}
                    cy={cy + Math.sin(angle) * radius}
                    r={dot}
                    fill={accent}
                  />
                )
              })}
            </g>
          )
        })}
        <circle cx={cx} cy={cy} r={nucleus} fill="#1c1915" />
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#f3efe6"
          fontFamily="Space Grotesk, sans-serif"
          fontSize={nucleus * 0.72}
          fontWeight={600}
        >
          {symbol}
        </text>
      </svg>
      {label ? <figcaption className="mt-1 text-center font-mono text-[11px] text-muted">{label}</figcaption> : null}
    </figure>
  )
}
