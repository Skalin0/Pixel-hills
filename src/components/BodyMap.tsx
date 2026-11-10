import type { KeyboardEvent, MouseEvent } from "react"
import { organById, SYSTEMS, type SystemId } from "@/data/anatomy.ts"

type BodyMapProps = {
  active: SystemId | null
  selectedId: string | null
  coImpact: boolean
  onSelect: (id: string) => void
}

const FILL: Record<SystemId, string> = {
  cardiovascular: "#9c2f2f",
  respiratory: "#1d6a8a",
  digestive: "#c4622d",
  nervous: "#6b4ea2",
  skeletal: "#8a7560",
}

function tone(system: SystemId, active: SystemId | null, selected: boolean, warn: boolean) {
  const on = !active || active === system
  return {
    fill: warn ? "#c2410c" : FILL[system],
    opacity: on ? 1 : 0.16,
    stroke: selected ? "#1c1915" : "rgba(28,25,21,0.35)",
    strokeWidth: selected ? 2.5 : 1,
  }
}

export function BodyMap({ active, selectedId, coImpact, onSelect }: BodyMapProps) {
  const hit = (id: string, system: SystemId) => {
    const warn = coImpact && (system === "cardiovascular" || system === "respiratory")
    return {
      ...tone(system, active, selectedId === id, warn),
      className: "cursor-pointer",
      onClick: (event: MouseEvent) => {
        event.stopPropagation()
        onSelect(id)
      },
      role: "button" as const,
      tabIndex: 0,
      "aria-pressed": selectedId === id,
      "aria-label": organById(id)?.name ?? id,
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onSelect(id)
        }
      },
    }
  }

  return (
    <svg viewBox="0 0 420 860" className="h-auto w-full max-w-[420px]" role="img" aria-label="Front-view body diagram">
      <title>Front view. The heart is drawn on the figure's left, which is the right side of the picture.</title>
      <g fill="#2a2622" onClick={() => onSelect("")}>
        <ellipse cx="210" cy="112" rx="52" ry="60" />
        <rect x="193" y="162" width="34" height="32" rx="12" />
        <path d="M148 198 C128 214 124 268 138 330 L156 400 C170 442 188 456 210 458 C232 456 250 442 264 400 L282 330 C296 268 292 214 272 198 C248 184 172 184 148 198 Z" />
        <path d="M146 208 C96 236 62 320 58 400 C56 424 78 432 90 410 L118 292 C128 246 136 220 164 206 Z" />
        <path d="M274 208 C324 236 358 320 362 400 C364 424 342 432 330 410 L302 292 C292 246 284 220 256 206 Z" />
        <path d="M156 446 L198 446 L192 640 L184 800 L150 800 L142 620 Z" />
        <path d="M222 446 L264 446 L278 620 L270 800 L236 800 L228 640 Z" />
      </g>

      <g {...hit("femur", "skeletal")}>
        <path d="M158 500 C168 500 176 530 174 600 C172 660 168 730 164 770 L152 770 C150 700 146 620 150 540 Z" />
        <path d="M246 500 C256 500 266 560 262 640 C258 710 254 760 250 770 L238 770 C240 700 236 620 240 540 Z" />
      </g>

      <g {...hit("vertebral-column", "skeletal")}>
        {Array.from({ length: 16 }, (_, index) => (
          <rect key={index} x="198" y={176 + index * 22} width="24" height="14" rx="3" />
        ))}
      </g>
      <g {...hit("spinal-cord", "nervous")}>
        <rect x="228" y="176" width="8" height="340" rx="4" />
        <path d="M232 230 C270 250 300 280 312 320" fill="none" stroke={FILL.nervous} strokeWidth="4" />
        <path d="M232 260 C150 280 120 310 108 350" fill="none" stroke={FILL.nervous} strokeWidth="4" />
      </g>

      <g {...hit("skull", "skeletal")} fill="none" strokeWidth={14} pointerEvents="stroke">
        <ellipse cx="210" cy="112" rx="52" ry="60" />
      </g>
      <ellipse {...hit("brain", "nervous")} cx="210" cy="114" rx="30" ry="34" />

      <g {...hit("ribcage", "skeletal")} fill="none" strokeWidth={5} strokeLinecap="round" pointerEvents="stroke">
        <path d="M168 250 Q210 268 252 250" />
        <path d="M162 275 Q210 296 258 275" />
        <path d="M160 300 Q210 322 260 300" />
        <path d="M164 325 Q210 344 256 325" />
      </g>

      <g {...hit("lungs", "respiratory")}>
        <ellipse cx="176" cy="286" rx="34" ry="50" />
        <ellipse cx="248" cy="280" rx="26" ry="42" />
      </g>
      <rect {...hit("trachea", "respiratory")} x="202" y="186" width="16" height="78" rx="8" />
      <path
        {...hit("diaphragm", "respiratory")}
        d="M152 348 Q210 392 274 342 Q210 368 152 348 Z"
      />
      <path
        {...hit("heart", "cardiovascular")}
        d="M236 268 C258 250 286 268 280 296 C274 324 236 346 228 328 C220 346 188 322 196 292 C202 268 220 258 236 268 Z"
      />
      <path
        {...hit("esophagus", "digestive")}
        d="M222 190 C226 240 234 300 238 352"
        fill="none"
        strokeWidth={8}
        strokeLinecap="round"
        pointerEvents="stroke"
      />
      <ellipse {...hit("liver", "digestive")} cx="172" cy="392" rx="40" ry="30" />
      <ellipse {...hit("stomach", "digestive")} cx="246" cy="378" rx="28" ry="22" transform="rotate(-18 246 378)" />
      <path
        {...hit("intestines", "digestive")}
        d="M160 430 C190 418 200 450 230 438 C260 426 250 460 220 470 C180 484 150 460 168 444"
      />

      <text x="210" y="840" textAnchor="middle" fill="#5c564c" fontSize="13" fontFamily="IBM Plex Mono, monospace">
        {SYSTEMS.find((system) => system.id === active)?.label ?? "All systems"}
      </text>
    </svg>
  )
}
