import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { LanguageProvider } from './i18n/LanguageContext'
import { flushEvents } from './study/logEvent'
import { syncPendingSubmissions } from './study/submissionQueue'
import './index.css'

function startOfflineSync(): void {
  const sync = () => {
    void syncPendingSubmissions()
    void flushEvents()
  }
  window.addEventListener('online', sync)
  if (document.readyState === 'complete') sync()
  else window.addEventListener('load', sync)
}

startOfflineSync()

const prodBuild = (import.meta as ImportMeta & { env?: { PROD?: boolean } }).env?.PROD === true
if (prodBuild && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js')
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
