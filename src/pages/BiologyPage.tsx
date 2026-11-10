import { useState } from "react"
import { BodyMap } from "@/components/BodyMap.tsx"
import { PageIntro, PageWrap } from "@/components/PageIntro.tsx"
import { Button } from "@/components/ui/button.tsx"
import { ORGANS, SYSTEMS, organById, organsInSystem, type SystemId } from "@/data/anatomy.ts"
import { cn } from "@/lib/utils.ts"
import { usePageTitle } from "@/lib/title.ts"

export function BiologyPage() {
  usePageTitle("Biology")
  const [system, setSystem] = useState<SystemId | null>(null)
  const [organId, setOrganId] = useState<string | null>(null)
  const [warning, setWarning] = useState(false)
  const [impact, setImpact] = useState(false)
  const organ = organId ? organById(organId) : undefined

  function selectSystem(next: SystemId) {
    setSystem((current) => (current === next ? null : next))
    setOrganId(null)
  }

  function selectOrgan(id: string) {
    if (!id) {
      setOrganId(null)
      return
    }
    const found = organById(id)
    setOrganId(id)
    if (found) setSystem(found.system)
  }

  return (
    <PageWrap>
      <PageIntro kicker="Biology bench" title="Five systems, one figure.">
        The drawing is a front view, so the heart sits on the right side of the picture — the person's left. Choose a
        system, then an organ, for its job, a three-step cycle, and what it borrows from the others.
      </PageIntro>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Body systems">
        {SYSTEMS.map((item) => (
          <Button
            key={item.id}
            variant={system === item.id ? "default" : "outline"}
            aria-pressed={system === item.id}
            onClick={() => selectSystem(item.id)}
          >
            <span className="size-2.5 rounded-full" style={{ background: item.tint }} />
            {item.label}
          </Button>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="rounded-3xl border border-line bg-card p-4">
          {warning ? (
            <div className="mb-3 rounded-xl border border-clay/40 bg-[#f8e7da] px-3 py-3 text-sm" role="alert">
              <p className="font-medium">Carbon monoxide alert</p>
              <p className="mt-1 text-muted">
                CO binds hemoglobin far more tightly than oxygen. Blood can look red while tissues are starved.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="clay" onClick={() => setImpact(true)}>
                  Simulate impact
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setWarning(false)
                    setImpact(false)
                  }}
                >
                  Clear
                </Button>
              </div>
              {impact ? (
                <p className="mt-2">
                  Heart and lungs are marked. Those are the systems the warning is about: gas exchange and delivery.
                </p>
              ) : null}
            </div>
          ) : (
            <Button variant="outline" onClick={() => setWarning(true)}>
              Demo: CO warning
            </Button>
          )}
          <BodyMap active={system} selectedId={organId} coImpact={impact} onSelect={selectOrgan} />
        </div>

        <aside className="rounded-3xl border border-line bg-card p-5">
          {!system && !organ ? (
            <div>
              <h2 className="font-display text-2xl font-semibold">Choose a system</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Cardiovascular, respiratory, digestive, nervous, or skeletal. The rest of the figure dims so the one you
                picked stays readable.
              </p>
            </div>
          ) : null}
          {system && !organ ? (
            <div>
              <h2 className="font-display text-2xl font-semibold">{SYSTEMS.find((item) => item.id === system)?.label}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {SYSTEMS.find((item) => item.id === system)?.summary}
              </p>
              <p className="mt-4 text-sm font-medium">Organs in this system</p>
              <ul className="mt-2 space-y-2">
                {organsInSystem(system).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="w-full rounded-xl border border-line px-3 py-2 text-left text-sm hover:border-moss"
                      onClick={() => selectOrgan(item.id)}
                    >
                      {item.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {organ ? (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-moss">
                {SYSTEMS.find((item) => item.id === organ.system)?.label}
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold">{organ.name}</h2>
              <p className="mt-3 leading-relaxed">{organ.purpose}</p>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
                {organ.cycle.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mt-4 rounded-xl bg-sand px-3 py-3 text-sm leading-relaxed">
                <span className="font-medium">Depends on. </span>
                {organ.dependsOn}
              </p>
              <button type="button" className="mt-4 text-sm text-moss underline-offset-2 hover:underline" onClick={() => setOrganId(null)}>
                Back to the system
              </button>
            </div>
          ) : null}
          <div className="mt-6 border-t border-line pt-4">
            <p className="text-xs text-muted">Or pick from the full list. The cord is drawn beside the vertebrae so both can be selected.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ORGANS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectOrgan(item.id)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs",
                    organId === item.id ? "border-moss bg-moss text-paper" : "border-line hover:border-moss",
                  )}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </PageWrap>
  )
}
