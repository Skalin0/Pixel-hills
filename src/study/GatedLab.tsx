import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageContext'
import type { ModuleGateState } from './api'

/** Shows a lab only when the study allows it. The textbook group sees a link to its materials instead. */
export function GatedLab({ gate, children }: { gate: ModuleGateState; children: ReactNode }) {
  const { t } = useI18n()
  if (gate === 'allowed') return <>{children}</>
  if (gate === 'loading') return <p className="gated-lab">{t('gate.checking')}</p>
  if (gate === 'error') return <p className="gated-lab form-error">{t('gate.error')}</p>
  return (
    <p className="gated-lab">
      {t('gate.blocked')}{' '}
      {gate === 'consent' ? (
        <Link to="/consent">{t('gate.consent')}</Link>
      ) : (
        <Link to="/study-materials">{t('chem.materials')}</Link>
      )}
    </p>
  )
}
