import { Component, ReactNode, Suspense } from 'react'
import { useCopy } from '../i18n/copy'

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

function Loading() {
  const c = useCopy({ en, rw })
  return (
    <p className="page-status" role="status">
      {c.loading}
    </p>
  )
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
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </ChunkBoundary>
  )
}
