import { LabEntry, LabTabs, useLabHash } from '../../components/LabTabs/LabTabs'
import { useI18n } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import { useModuleActivity } from '../../study/useModuleActivity'
import CircuitSim from './CircuitSim'
import OpticsSim from './OpticsSim'
import ProjectileSim from './ProjectileSim'
import WaveSim from './WaveSim'
import './physics.css'

export default function Physics() {
  useModuleActivity('physics')
  const { t } = useI18n()
  const { phys: p } = useSurface()

  const labs: LabEntry[] = [
    { id: 'projectile-motion', label: t('phys.projectile'), blurb: p.projectile, render: () => <ProjectileSim /> },
    { id: 'simple-circuits', label: t('phys.circuits'), blurb: p.circuits, render: () => <CircuitSim /> },
    { id: 'waves', label: t('phys.waves'), blurb: p.waves, render: () => <WaveSim /> },
    { id: 'optics', label: t('phys.optics'), blurb: p.optics, render: () => <OpticsSim /> },
  ]
  const [active, select] = useLabHash(
    labs.map((lab) => lab.id),
    'projectile-motion',
  )

  return (
    <div className="physics-page">
      <div className="physics-intro">
        <h1>{t('phys.title')}</h1>
        <p>{t('phys.intro')}</p>
      </div>
      <LabTabs labs={labs} active={active} onSelect={select} label={t('phys.nav')} accent="var(--noble-gas)" />
    </div>
  )
}
