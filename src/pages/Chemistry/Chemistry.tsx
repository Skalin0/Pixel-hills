import { ReactNode } from 'react'
import { LabEntry, LabTabs, useLabHash } from '../../components/LabTabs/LabTabs'
import { useCopy } from '../../i18n/copy'
import { useI18n } from '../../i18n/LanguageContext'
import { GatedLab } from '../../study/GatedLab'
import { useModuleGate } from '../../study/ModuleGate'
import BalanceLab from './balance/BalanceLab'
import CompareElements from './compare/CompareElements'
import LabTools from './LabTools'
import MoleculeLab from './molecules/MoleculeLab'
import PeriodicExplorer from './PeriodicExplorer'
import PhLab from './ph/PhLab'
import PredictLab from './predict/PredictLab'
import ReactionLabPanel from './ReactionLabPanel'
import TitrationLab from './titration/TitrationLab'
import './chemistry.css'

const en = {
  compareTab: 'Compare elements',
  compareBlurb:
    'Pick two to four elements, or a quick group, and compare their properties side by side. Switch to the trend map to colour the whole table by one property.',
  moleculesTab: 'Molecules',
  moleculesBlurb: 'Turn a model and see which atoms share a single, double or triple bond.',
  balanceTab: 'Balance equations',
  balanceBlurb: 'Change the numbers in front of each formula until every element matches on both sides.',
  predictTab: 'Predict reactions',
  predictBlurb: 'Choose the products of a school reaction, then read why that one happens.',
  phTab: 'pH scale',
  phBlurb: 'Move along the scale, watch an indicator change colour, and compare household liquids.',
  titrationTab: 'Titration',
  titrationBlurb: 'Add strong base to strong acid and watch the pH jump at equal moles.',
}

const rw: typeof en = {
  compareTab: 'Gereranya ibinyabutabire',
  compareBlurb:
    'Hitamo ibinyabutabire bibiri kugeza kuri bine, cyangwa itsinda ryihuse, ugereranye ibibiranga iruhande rumwe. Jya ku ikarita y’uko bihinduka usige imbonerahamwe yose amabara ukurikije ikiranga kimwe.',
  moleculesTab: 'Molekile',
  moleculesBlurb: 'Zungurura modele urebe atomi zisangiye akosa kamwe, kabiri cyangwa gatatu.',
  balanceTab: 'Tunganya ingano',
  balanceBlurb: 'Hindura imibare iri imbere ya buri forimile kugeza ikinyabutabire cyose gihuye ku mpande zombi.',
  predictTab: 'Teganya ibinyurano',
  predictBlurb: 'Hitamo ibikozwe n’ukinyuranyo kw’ishuri, ukasome impamvu bibaye.',
  phTab: 'Igipimo cya pH',
  phBlurb: 'Genda ku gipimo, urebe ikimenyetso gihindura ibara, ugereranye ibintu byo mu rugo.',
  titrationTab: 'Titirasiyo',
  titrationBlurb: 'Ongeramo ibanze rikomeye ku aside ikomeye, urebe pH iturika iyo mole zihuye.',
}

export default function Chemistry() {
  const { t } = useI18n()
  const c = useCopy({ en, rw })
  // Experiments are part of the study's virtual lab, so the textbook group cannot open them.
  // The periodic table, the element comparison and the bench of tools stay open to everyone, as reference material.
  const gate = useModuleGate('reaction-lab')
  const gated = (lab: ReactNode) => <GatedLab gate={gate}>{lab}</GatedLab>

  const labs: LabEntry[] = [
    { id: 'periodic-table', label: t('chem.tabTable'), blurb: t('chem.exploreHelp'), render: () => <PeriodicExplorer /> },
    { id: 'compare-elements', label: c.compareTab, blurb: c.compareBlurb, render: () => <CompareElements /> },
    { id: 'molecules', label: c.moleculesTab, blurb: c.moleculesBlurb, render: () => <MoleculeLab /> },
    { id: 'balance', label: c.balanceTab, blurb: c.balanceBlurb, render: () => gated(<BalanceLab />) },
    { id: 'predict', label: c.predictTab, blurb: c.predictBlurb, render: () => gated(<PredictLab />) },
    { id: 'ph-scale', label: c.phTab, blurb: c.phBlurb, render: () => gated(<PhLab />) },
    { id: 'titration', label: c.titrationTab, blurb: c.titrationBlurb, render: () => gated(<TitrationLab />) },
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
