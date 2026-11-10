import { Link, useSearchParams } from "react-router-dom"
import { PageIntro, PageWrap } from "@/components/PageIntro.tsx"
import { Button } from "@/components/ui/button.tsx"
import { LEVELS, TRACKS, type LevelId } from "@/data/plans.ts"
import { usePageTitle } from "@/lib/title.ts"

const LEVEL_IDS = new Set<LevelId>(LEVELS.map((level) => level.id))

export function PlansPage() {
  usePageTitle("Study plans")
  const [params, setParams] = useSearchParams()
  const requested = params.get("level")
  const level: LevelId = requested && LEVEL_IDS.has(requested as LevelId) ? (requested as LevelId) : "foundations"
  const meta = LEVELS.find((item) => item.id === level) ?? LEVELS[0]
  const tracks = TRACKS.filter((track) => track.level === level)

  return (
    <PageWrap>
      <PageIntro kicker="Study plans" title="Pick a level, then a subject.">
        Each track names the topics, how long it takes, and what you should be able to do at the end. The link opens the
        bench those topics use.
      </PageIntro>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Difficulty">
        {LEVELS.map((item) => (
          <Button
            key={item.id}
            variant={level === item.id ? "default" : "outline"}
            aria-pressed={level === item.id}
            onClick={() => setParams({ level: item.id })}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <p className="mt-4 max-w-2xl text-sm text-muted">{meta?.blurb}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {tracks.map((track) => (
          <article key={track.id} className="flex flex-col rounded-2xl border border-line bg-card p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-clay">{track.subject}</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">{track.duration}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {track.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-muted">{track.outcome}</p>
            <div className="mt-4">
              <Button asChild variant="outline">
                <Link to={track.href}>Open the bench</Link>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </PageWrap>
  )
}
