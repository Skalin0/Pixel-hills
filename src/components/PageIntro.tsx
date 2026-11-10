import type { ReactNode } from "react"

export function PageIntro({
  kicker,
  title,
  children,
}: {
  kicker: string
  title: string
  children: ReactNode
}) {
  return (
    <header className="max-w-3xl">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-moss">{kicker}</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <div className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{children}</div>
    </header>
  )
}

export function PageWrap({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">{children}</div>
}
