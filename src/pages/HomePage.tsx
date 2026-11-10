import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { AtomModel } from "@/components/AtomModel/AtomModel.tsx"
import { PageWrap } from "@/components/PageIntro.tsx"
import { Badge } from "@/components/ui/badge.tsx"
import { Button } from "@/components/ui/button.tsx"
import { usePageTitle } from "@/lib/title.ts"

const BENCHES = [
  {
    href: "/chemistry",
    kicker: "118 elements",
    title: "Chemistry",
    text: "An 18-column table, a Bohr model, and about twenty combinations with a balanced equation.",
  },
  {
    href: "/biology",
    kicker: "Five systems",
    title: "Biology",
    text: "A front-view figure. Pick a system, open an organ, then run the carbon-monoxide warning.",
  },
  {
    href: "/physics",
    kicker: "No drag",
    title: "Physics",
    text: "Angle, speed, and gravity. The arc, the range, the height, and the flight time update together.",
  },
  {
    href: "/geography",
    kicker: "Five provinces",
    title: "Geography",
    text: "Rwanda's ADM1 boundaries, fetched when you open the page, with a schematic if that file does not load.",
  },
]

const OFFERS = [
  {
    name: "Classroom",
    who: "One teacher, up to 49 seats",
    price: "$12",
    unit: "per seat / term",
    points: ["Teacher dashboard on this browser", "Shared course list", "Foundations tracks included"],
  },
  {
    name: "School group",
    who: "50 seats and up",
    price: "15–28% off",
    unit: "the classroom rate",
    points: ["One training hour for the science leads", "Volume rate on the table below", "Same four benches"],
  },
  {
    name: "Public system",
    who: "A province or a ministry",
    price: "40% off",
    unit: "from 1,000 seats",
    points: ["A named coordinator", "Offline map fallback", "Invoices planned in USD or RWF"],
  },
]

const VOLUME = [
  { band: "1–49", rate: "$12.00", off: "List" },
  { band: "50–199", rate: "$10.20", off: "15%" },
  { band: "200–999", rate: "$8.64", off: "28%" },
  { band: "1,000+", rate: "$7.20", off: "40%" },
]

export function HomePage() {
  usePageTitle("Pixel Hills")

  return (
    <PageWrap>
      <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-moss">Virtual learning lab</p>
          <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Pixel Hills</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
            Four benches in the browser. Build an oxygen atom, follow a breath through the chest, loft a projectile, and
            read Rwanda's provinces from the boundary file.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/chemistry">
                Open the chemistry bench
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/plans">Study plans</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-card px-6 py-8 shadow-sm">
          <AtomModel symbol="O" shells={[2, 6]} size={240} category="nonmetal" />
          <p className="text-center font-mono text-xs text-muted">Oxygen · 8 · shells 2, 6</p>
        </div>
      </section>

      <section className="mt-14 grid gap-4 sm:grid-cols-2">
        {BENCHES.map((bench) => (
          <Link
            key={bench.href}
            to={bench.href}
            className="rounded-2xl border border-line bg-card p-5 transition-colors hover:border-moss"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-clay">{bench.kicker}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">{bench.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{bench.text}</p>
          </Link>
        ))}
      </section>

      <section className="mt-14 rounded-3xl border border-clay/30 bg-[#f8e7da] p-6 sm:p-8">
        <Badge className="border-clay/30 bg-card text-clay">Open term</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold">Foundations tracks are free on this demo.</h2>
        <p className="mt-2 max-w-2xl text-muted">
          The teacher account and the seeded courses are already on the dashboard. Nothing here takes a card. The rates
          below are planning figures for a school conversation, not a checkout.
        </p>
      </section>

      <section className="mt-14" id="offers">
        <h2 className="font-display text-3xl font-semibold">Seats and offers</h2>
        <p className="mt-2 max-w-2xl text-muted">
          Classroom list price is $12 per seat per term. Larger groups step down. A public-system rollout is the 1,000-seat
          row, with someone whose name you can call.
        </p>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {OFFERS.map((offer) => (
            <article key={offer.name} className="flex flex-col rounded-2xl border border-line bg-card p-5">
              <h3 className="font-display text-xl font-semibold">{offer.name}</h3>
              <p className="mt-1 text-sm text-muted">{offer.who}</p>
              <p className="mt-4 font-display text-3xl font-semibold text-moss">{offer.price}</p>
              <p className="font-mono text-xs text-muted">{offer.unit}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {offer.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <caption className="sr-only">Volume rates from the $12 classroom price</caption>
            <thead className="bg-sand text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Seats</th>
                <th className="px-4 py-3 font-medium">Rate</th>
                <th className="px-4 py-3 font-medium">Off list</th>
              </tr>
            </thead>
            <tbody>
              {VOLUME.map((row) => (
                <tr key={row.band} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">{row.band}</td>
                  <td className="px-4 py-3 font-mono">{row.rate}</td>
                  <td className="px-4 py-3">{row.off}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6">
          <Button asChild>
            <Link to="/dashboard">Create a teacher account</Link>
          </Button>
        </div>
      </section>
    </PageWrap>
  )
}
