import { LabEntry, LabTabs, useLabHash } from '../../components/LabTabs/LabTabs'
import { useI18n } from '../../i18n/LanguageContext'
import { useModuleActivity } from '../../study/useModuleActivity'
import BodyExplorer from './BodyExplorer'
import './biology.css'

export default function Biology() {
  useModuleActivity('biology')
  const { t } = useI18n()

  const labs: LabEntry[] = [
    { id: 'body-systems', label: t('bio.tabBody'), blurb: t('bio.bodyBlurb'), render: () => <BodyExplorer /> },
  ]
  const [active, select] = useLabHash(
    labs.map((lab) => lab.id),
    'body-systems',
  )

  return (
    <div className="biology-page">
      <div className="biology-intro">
        <h1>{t('bio.pageTitle')}</h1>
        <p>{t('bio.intro')}</p>
      </div>
      <LabTabs labs={labs} active={active} onSelect={select} label={t('bio.nav')} accent="#f87171" />
    </div>
  )
}
