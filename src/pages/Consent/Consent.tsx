import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { useI18n } from '../../i18n/LanguageContext'
import { acceptConsent, fetchConsentForm, type ConsentForm } from '../../study/api'
import { ProgressButton } from '../../components/motion/ProgressButton'
import './consent.css'

export default function Consent() {
  const { study, reloadStudy, logout } = useAuth()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [form, setForm] = useState<ConsentForm | null>(null)
  const [agreed, setAgreed] = useState(false)
  const [joinCode, setJoinCode] = useState('')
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

  const closed = form?.joinCode === 'closed'
  const needsCode = form?.joinCode === 'required'
  const ready = Boolean(form) && agreed && !closed && (!needsCode || joinCode.trim().length > 0)

  const accept = (event: FormEvent) => {
    event.preventDefault()
    if (!form || !ready || busy) return
    setBusy(true)
    setError(null)
    void (async () => {
      try {
        await acceptConsent(form.version, needsCode ? joinCode.trim() : undefined)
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
        <h1>{form?.title ?? t('consent.fallback')}</h1>
        {form ? (
          form.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
        ) : (
          <p className="consent-muted">{t('consent.loading')}</p>
        )}
        <label className="consent-check">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <span>{t('consent.agreeCheck')}</span>
        </label>
        {needsCode && (
          <label className="consent-code">
            <span>{t('consent.code')}</span>
            <input
              value={joinCode}
              onChange={(event) => setJoinCode(event.target.value)}
              autoComplete="off"
              maxLength={64}
              placeholder={t('consent.codeHint')}
            />
          </label>
        )}
        {closed && <p className="form-error">{t('consent.closed')}</p>}
        {error && <p className="form-error">{error}</p>}
        <div className="consent-actions">
          <ProgressButton type="submit" className="auth-submit" busy={busy} disabled={!ready}>
            {t('consent.agree')}
          </ProgressButton>
          <button type="button" className="consent-decline" onClick={decline} disabled={busy}>
            {t('consent.decline')}
          </button>
        </div>
        <p className="consent-muted">{t('consent.note')}</p>
      </form>
    </div>
  )
}
