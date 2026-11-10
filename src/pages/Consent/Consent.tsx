import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { acceptConsent, fetchConsentForm, type ConsentForm } from '../../study/api'
import './consent.css'

export default function Consent() {
  const { study, reloadStudy, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<ConsentForm | null>(null)
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState<string | null>(study.error)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    fetchConsentForm()
      .then((next) => {
        if (active) setForm(next)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'The consent form could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [])

  const accept = (event: FormEvent) => {
    event.preventDefault()
    if (!form || !agreed || busy) return
    setBusy(true)
    setError(null)
    void (async () => {
      try {
        await acceptConsent(form.version)
        await reloadStudy()
        navigate('/dashboard')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not save your consent.')
        setBusy(false)
      }
    })()
  }

  const decline = () => {
    void logout().then(() => navigate('/'))
  }

  return (
    <div className="consent-page">
      <form className="consent-card" onSubmit={accept}>
        <h1>{form?.title ?? 'Informed consent'}</h1>
        {form ? (
          form.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
        ) : (
          <p className="consent-muted">Loading the consent form…</p>
        )}
        <label className="consent-check">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <span>I have read this form and I agree to take part.</span>
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="consent-actions">
          <button type="submit" className="auth-submit" disabled={!form || !agreed || busy}>
            I agree
          </button>
          <button type="button" className="consent-decline" onClick={decline} disabled={busy}>
            Decline
          </button>
        </div>
        <p className="consent-muted">You cannot continue in the study without agreeing. Decline logs you out.</p>
      </form>
    </div>
  )
}
