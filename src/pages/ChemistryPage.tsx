import { useState } from "react"
import { AtomModel } from "@/components/AtomModel/AtomModel.tsx"
import { PageIntro, PageWrap } from "@/components/PageIntro.tsx"
import { Badge } from "@/components/ui/badge.tsx"
import { Button } from "@/components/ui/button.tsx"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog.tsx"
import { Input } from "@/components/ui/input.tsx"
import { CATEGORY_META, COLUMNS, F_BLOCK_ROWS, MAIN_ROWS, cellAt, type Category, type ElementRecord, type TableCell } from "@/data/elements.ts"
import { findReaction, type Reaction } from "@/data/reactions.ts"
import { cn } from "@/lib/utils.ts"
import { usePageTitle } from "@/lib/title.ts"

type Mode = "table" | "lab"

export function ChemistryPage() {
  usePageTitle("Chemistry")
  const [mode, setMode] = useState<Mode>("table")
  const [category, setCategory] = useState<Category | null>(null)
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState<ElementRecord | null>(null)
  const [pair, setPair] = useState<[ElementRecord | null, ElementRecord | null]>([null, null])
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0)
  const [shown, setShown] = useState<Reaction | null | "none">(null)

  const needle = query.trim().toLowerCase()

  function matches(element: ElementRecord) {
    const categoryOk = !category || element.category === category
    const textOk =
      needle.length === 0 ||
      element.symbol.toLowerCase().includes(needle) ||
      element.name.toLowerCase().includes(needle) ||
      String(element.z) === needle
    return categoryOk && textOk
  }

  function choose(element: ElementRecord) {
    if (mode === "table") {
      setOpen(element)
      return
    }
    setShown(null)
    setPair((current) => {
      const next: [ElementRecord | null, ElementRecord | null] = [...current]
      if (next[0]?.z === element.z) {
        next[0] = null
        setActiveSlot(0)
        return next
      }
      if (next[1]?.z === element.z) {
        next[1] = null
        setActiveSlot(1)
        return next
      }
      next[activeSlot] = element
      setActiveSlot(activeSlot === 0 ? 1 : 0)
      return next
    })
  }

  function combine() {
    const [a, b] = pair
    if (!a || !b) return
    if (a.z === b.z) {
      setShown("none")
      return
    }
    setShown(findReaction(a.symbol, b.symbol) ?? "none")
  }

  return (
    <PageWrap>
      <PageIntro kicker="Chemistry bench" title="The table, then the combination.">
        All 118 elements sit on the 18-column grid, with the lanthanides and actinides in their own rows. Filter a
        category, open an atom, or switch to the reaction lab and pick two elements.
      </PageIntro>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button variant={mode === "table" ? "default" : "outline"} onClick={() => setMode("table")}>
          Periodic table
        </Button>
        <Button variant={mode === "lab" ? "default" : "outline"} onClick={() => setMode("lab")}>
          Reaction lab
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full max-w-xs">
          <label htmlFor="element-find" className="mb-1.5 block text-sm font-medium">
            Find an element
          </label>
          <Input
            id="element-find"
            value={query}
            placeholder="Symbol, name, or number"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Categories">
          <Button size="sm" variant={category === null ? "default" : "outline"} onClick={() => setCategory(null)}>
            All
          </Button>
          {(Object.keys(CATEGORY_META) as Category[]).map((id) => (
            <Button
              key={id}
              size="sm"
              variant={category === id ? "default" : "outline"}
              aria-pressed={category === id}
              onClick={() => setCategory((current) => (current === id ? null : id))}
            >
              <span className="size-2.5 rounded-full" style={{ background: CATEGORY_META[id].swatch }} />
              {CATEGORY_META[id].label}
            </Button>
          ))}
        </div>
      </div>

      {mode === "lab" ? (
        <LabBanner
          pair={pair}
          activeSlot={activeSlot}
          onSlot={setActiveSlot}
          onCombine={combine}
          onClear={() => {
            setPair([null, null])
            setActiveSlot(0)
            setShown(null)
          }}
          shown={shown}
        />
      ) : null}

      <div className="mt-6 overflow-x-auto pb-2">
        <p className="mb-2 font-mono text-[11px] text-muted sm:hidden">Scroll sideways for all 18 columns.</p>
        <div className="min-w-[52rem]">
          <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}>
            {COLUMNS.map((col) => (
              <div key={col} className="pb-1 text-center font-mono text-[10px] text-muted">
                {col}
              </div>
            ))}
            {MAIN_ROWS.map((row) =>
              COLUMNS.map((col) => (
                <Cell
                  key={`${row}-${col}`}
                  cell={cellAt(row, col)}
                  dimmed={(value) => !matches(value)}
                  selected={isChosen(cellAt(row, col), pair)}
                  onChoose={choose}
                  onPlaceholder={() => document.getElementById("f-block")?.scrollIntoView({ behavior: "smooth", block: "center" })}
                />
              )),
            )}
            <div className="col-span-full py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted" id="f-block">
              Lanthanides and actinides
            </div>
            {F_BLOCK_ROWS.map((row) =>
              COLUMNS.map((col) => (
                <Cell
                  key={`${row}-${col}`}
                  cell={cellAt(row, col)}
                  dimmed={(value) => !matches(value)}
                  selected={isChosen(cellAt(row, col), pair)}
                  onChoose={choose}
                  onPlaceholder={() => undefined}
                />
              )),
            )}
          </div>
        </div>
      </div>
      <p className="mt-3 max-w-3xl text-sm text-muted">
        Bracketed masses are the mass number of a long-lived isotope, not a standard atomic weight. Shell counts follow
        the usual ground state. From rutherfordium on, they are predicted.
      </p>

      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        {open ? (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {open.name} <span className="text-muted">({open.symbol})</span>
              </DialogTitle>
              <DialogDescription>{CATEGORY_META[open.category].label}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 sm:grid-cols-[220px_1fr] sm:items-center">
              <AtomModel symbol={open.symbol} shells={open.shells} category={open.category} size={220} />
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Atomic number</dt>
                  <dd className="text-lg">{open.z}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Mass</dt>
                  <dd className="font-mono text-lg">{open.mass}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Electron shells</dt>
                  <dd className="font-mono text-lg">{open.shells.join(", ")}</dd>
                </div>
                <p className="leading-relaxed">{open.summary}</p>
              </dl>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </PageWrap>
  )
}

function Cell({
  cell,
  dimmed,
  selected,
  onChoose,
  onPlaceholder,
}: {
  cell: TableCell
  dimmed: (element: ElementRecord) => boolean
  selected: boolean
  onChoose: (element: ElementRecord) => void
  onPlaceholder: () => void
}) {
  if (!cell) return <div />
  if (cell === "lanthanide" || cell === "actinide") {
    return (
      <button
        type="button"
        onClick={onPlaceholder}
        className="flex h-12 items-center justify-center rounded-md border border-dashed border-line bg-sand text-[10px] font-medium text-muted hover:border-moss"
      >
        {cell === "lanthanide" ? "57–71" : "89–103"}
      </button>
    )
  }
  const faded = dimmed(cell)
  return (
    <button
      type="button"
      onClick={() => onChoose(cell)}
      aria-label={`${cell.name}, atomic number ${cell.z}`}
      className={cn(
        "flex h-12 flex-col items-center justify-center rounded-md text-white transition-opacity",
        faded && "opacity-25",
        selected && "ring-2 ring-ink ring-offset-1 ring-offset-paper",
      )}
      style={{ background: CATEGORY_META[cell.category].swatch }}
    >
      <span className="font-mono text-[9px] leading-none opacity-80">{cell.z}</span>
      <span className="font-display text-sm font-semibold leading-none">{cell.symbol}</span>
    </button>
  )
}

function LabBanner({
  pair,
  activeSlot,
  onSlot,
  onCombine,
  onClear,
  shown,
}: {
  pair: [ElementRecord | null, ElementRecord | null]
  activeSlot: 0 | 1
  onSlot: (slot: 0 | 1) => void
  onCombine: () => void
  onClear: () => void
  shown: Reaction | null | "none"
}) {
  const [a, b] = pair
  const ready = Boolean(a && b && a.z !== b.z)
  const reaction = shown && shown !== "none" ? shown : null

  return (
    <section className="mt-6 rounded-2xl border border-line bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {activeSlot === 0 ? "Select the first element on the table." : "Select the second element."} Click a chosen
          tile again to clear it.
        </p>
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear pair
        </Button>
      </div>
      <div className="mt-4 grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <SlotCard element={a} active={activeSlot === 0} onClick={() => onSlot(0)} label="Element A" />
        <div className="flex flex-col items-center gap-3">
          <Button onClick={onCombine} disabled={!ready}>
            Combine
          </Button>
          {reaction ? <Badge className={reaction.energy === "exothermic" ? "bg-[#f8e7da] text-clay" : "bg-[#e5f0f6] text-lake"}>{reaction.energy}</Badge> : null}
        </div>
        <SlotCard element={b} active={activeSlot === 1} onClick={() => onSlot(1)} label="Element B" />
      </div>
      {shown === "none" ? (
        <p className="mt-4 rounded-xl bg-sand px-4 py-3 text-sm" role="status">
          {a && b && a.z === b.z
            ? "Pick two different elements."
            : "That pair is not in the curated set. Try sodium and chlorine, or nitrogen and oxygen for an endothermic case."}
        </p>
      ) : null}
      {reaction && a && b ? (
        <div className="mt-6">
          <div key={reaction.id} className="relative flex min-h-52 items-center justify-center overflow-hidden rounded-2xl bg-paper">
            <div className="atoms-meet flex items-center">
              <AtomModel symbol={a.symbol} shells={a.shells} category={a.category} size={140} />
              <AtomModel symbol={b.symbol} shells={b.shells} category={b.category} size={140} />
            </div>
            <div className="product-in absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-display text-4xl font-semibold">{reaction.product}</p>
              <p className="mt-2 font-mono text-sm">{reaction.equation}</p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{reaction.note}</p>
        </div>
      ) : null}
    </section>
  )
}

function SlotCard({
  element,
  active,
  label,
  onClick,
}: {
  element: ElementRecord | null
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-2xl border bg-paper px-4 py-3 text-left",
        active ? "border-moss" : "border-line",
      )}
    >
      <p className="font-mono text-[11px] uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold">{element ? element.symbol : "—"}</p>
      <p className="text-sm text-muted">{element ? element.name : "Waiting"}</p>
    </button>
  )
}

function isChosen(cell: TableCell, pair: [ElementRecord | null, ElementRecord | null]) {
  if (!cell || cell === "lanthanide" || cell === "actinide") return false
  return pair.some((item) => item?.z === cell.z)
}
