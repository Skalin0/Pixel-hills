import { Component, ReactNode, Suspense } from 'react'
import { useCopy } from '../i18n/copy'
import './motion/motion.css'

const en = {
  loading: 'Opening the lab…',
  failed: 'This lab could not be opened. Check your connection, then try again.',
  retry: 'Try again',
}

const rw: typeof en = {
  loading: 'Turimo gufungura laboratwari…',
  failed: 'Iyi laboratwari ntiyashoboye gufunguka. Reba ko ufite interineti, hanyuma wongere ugerageze.',
  retry: 'Ongera ugerageze',
}

export function LabSkeleton({ label }: { label: string }) {
  return (
    <div className="page-skeleton" role="status">
      <span className="sr-only">{label}</span>
      <div className="skel skel-title" />
      <div className="skel skel-line" />
      <div className="skel-row">
        <div className="skel skel-card" />
        <div className="skel skel-card" />
      </div>
    </div>
  )
}

function Loading() {
  const c = useCopy({ en, rw })
  return <LabSkeleton label={c.loading} />
}

function Failed() {
  const c = useCopy({ en, rw })
  return (
    <div className="page-status" role="alert">
      <p>{c.failed}</p>
      <button type="button" onClick={() => window.location.reload()}>
        {c.retry}
      </button>
    </div>
  )
}

class ChunkBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <Failed /> : this.props.children
  }
}

/** Wraps a page loaded with React.lazy. A failed download, such as when offline, shows a retry. */
export function LazyPage({ children }: { children: ReactNode }) {
  return (
    <ChunkBoundary>
      <Suspense fallback={<Loading />}>
        <div className="page-handoff">{children}</div>
      </Suspense>
    </ChunkBoundary>
  )
}
