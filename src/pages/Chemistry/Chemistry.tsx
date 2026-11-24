import { ReactNode } from 'react'
import { LabEntry, LabTabs, useLabHash } from '../../components/LabTabs/LabTabs'
import { useI18n } from '../../i18n/LanguageContext'
import { GatedLab } from '../../study/GatedLab'
import { useModuleGate } from '../../study/ModuleGate'
import LabTools from './LabTools'
import PeriodicExplorer from './PeriodicExplorer'
import ReactionLabPanel from './ReactionLabPanel'
import './chemistry.css'

export default function Chemistry() {
  const { t } = useI18n()
  // Experiments are part of the study's virtual lab, so the textbook group cannot open them.
  // The periodic table and the bench of tools stay open to everyone, as reference material.
  const gate = useModuleGate('reaction-lab')
  const gated = (lab: ReactNode) => <GatedLab gate={gate}>{lab}</GatedLab>

  const labs: LabEntry[] = [
    { id: 'periodic-table', label: t('chem.tabTable'), blurb: t('chem.exploreHelp'), render: () => <PeriodicExplorer /> },
    { id: 'reaction-lab', label: t('chem.lab'), blurb: t('chem.reactionHelp'), render: () => gated(<ReactionLabPanel />) },
    { id: 'lab-tools', label: t('chem.tools'), blurb: t('chem.toolsHelp'), render: () => <LabTools /> },
  ]
  const [active, select] = useLabHash(
    labs.map((lab) => lab.id),
    'periodic-table',
  )

  return (
    <div className="chemistry-page">
      <div className="chemistry-intro">
        <h1>{t('chem.title')}</h1>
        <p>{t('chem.intro')}</p>
      </div>
      <LabTabs labs={labs} active={active} onSelect={select} label={t('chem.nav')} accent="var(--post-transition-metal)" />
    </div>
  )
}
