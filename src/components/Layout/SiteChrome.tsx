import { Menu, X } from "lucide-react"
import { useState } from "react"
import { NavLink, Outlet, Link } from "react-router-dom"
import { Button } from "@/components/ui/button.tsx"
import { cn } from "@/lib/utils.ts"

const LINKS = [
  { to: "/chemistry", label: "Chemistry" },
  { to: "/biology", label: "Biology" },
  { to: "/physics", label: "Physics" },
  { to: "/geography", label: "Geography" },
  { to: "/plans", label: "Plans" },
  { to: "/dashboard", label: "Dashboard" },
]

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-sand hover:text-ink",
              isActive && "bg-card text-ink shadow-sm",
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </>
  )
}

export function SiteChrome() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
            <img src="/atom.svg" alt="" width={28} height={28} />
            Pixel Hills
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <NavItems />
          </nav>
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X /> : <Menu />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </Button>
        </div>
        {open ? (
          <nav id="mobile-nav" className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden" aria-label="Mobile">
            <NavItems onNavigate={() => setOpen(false)} />
          </nav>
        ) : null}
      </header>
      <main id="content" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-muted sm:px-6 sm:flex-row sm:items-center sm:justify-between">
          <p>Pixel Hills lab. Accounts and courses stay in this browser.</p>
          <p className="font-mono text-xs">Demo only · no checkout</p>
        </div>
      </footer>
    </div>
  )
}
