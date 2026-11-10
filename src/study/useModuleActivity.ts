import { useEffect } from 'react'
import type { ActivityModule } from '../../shared/domain'
import { useAuth } from '../auth/AuthContext'
import { flushEvents, logEvent } from './logEvent'

const IDLE_MS = 60_000
const FLUSH_EVERY_MS = 15_000
const MIN_SLICE_MS = 250

// Counts time only while this tab is visible and the student has used the page
// recently. A hidden tab, or 60 seconds without a key, pointer, or scroll, does not count.
export function useModuleActivity(moduleName: ActivityModule): void {
  const { study } = useAuth()
  const participantId = study.participant?.id ?? null

  useEffect(() => {
    if (!participantId) return
    let stopped = false
    let opened = false
    let running = document.visibilityState === 'visible'
    let last = performance.now()
    let lastActivity = last
    let unsent = 0

    const flushSlice = () => {
      const slice = Math.round(unsent)
      unsent = 0
      if (slice < MIN_SLICE_MS) return
      logEvent('module_time', { module: moduleName, activeMs: Math.min(slice, 120_000) })
    }

    const tick = () => {
      const now = performance.now()
      const delta = Math.min(now - last, 2000)
      last = now
      const idle = now - lastActivity > IDLE_MS
      if (running && !idle && delta > 0) unsent += delta
      if (unsent >= FLUSH_EVERY_MS) flushSlice()
    }

    const stop = () => {
      if (stopped) return
      stopped = true
      window.clearTimeout(openTimer)
      tick()
      // Development mode mounts each page twice. The extra pass ends immediately,
      // so waiting briefly avoids storing a second open/close with no time.
      if (!opened) return
      flushSlice()
      logEvent('module_closed', { module: moduleName })
      void flushEvents()
    }

    const onVisibility = () => {
      tick()
      const visible = document.visibilityState === 'visible'
      if (!visible) flushSlice()
      running = visible
      last = performance.now()
      if (visible) lastActivity = last
    }

    const onActivity = () => {
      lastActivity = performance.now()
    }

    const openTimer = window.setTimeout(() => {
      opened = true
      logEvent('module_opened', { module: moduleName })
    }, 300)
    const interval = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', stop)
    window.addEventListener('pointerdown', onActivity)
    window.addEventListener('keydown', onActivity)
    window.addEventListener('pointermove', onActivity)
    window.addEventListener('scroll', onActivity, true)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', stop)
      window.removeEventListener('pointerdown', onActivity)
      window.removeEventListener('keydown', onActivity)
      window.removeEventListener('pointermove', onActivity)
      window.removeEventListener('scroll', onActivity, true)
      stop()
    }
  }, [moduleName, participantId])
}
