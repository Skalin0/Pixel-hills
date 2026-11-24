import { LabEntry, LabTabs, useLabHash } from '../../components/LabTabs/LabTabs'
import { useCopy } from '../../i18n/copy'
import { useI18n } from '../../i18n/LanguageContext'
import { useModuleActivity } from '../../study/useModuleActivity'
import BodyExplorer from './BodyExplorer'
import CellLab from './cells/CellLab'
import DigestionLab from './digestion/DigestionLab'
import DnaLab from './dna/DnaLab'
import GeneticsLab from './genetics/GeneticsLab'
import HealthLab from './health/HealthLab'
import HeartLab from './heart/HeartLab'
import MicroscopeLab from './microscope/MicroscopeLab'
import './biology.css'
import './labs.css'

const en = {
  cellsTab: 'Cells',
  cellsBlurb: 'Tap the parts of an animal, plant or bacterial cell to see what each one does, then play “Find it” to test yourself.',
  scopeTab: 'Microscope',
  scopeBlurb: 'Change the objective and the focus. See which cells are large enough to show up.',
  dnaTab: 'DNA',
  dnaBlurb: 'Pair a strand of A, T, G and C, and count the hydrogen bonds.',
  geneTab: 'Genetics',
  geneBlurb: 'Cross two pea plants and read the Punnett square.',
  heartTab: 'Heart',
  heartBlurb: 'Watch both sides of the heart beat, and turn the rate up or down.',
  digestTab: 'Digestion',
  digestBlurb: 'Follow starch, protein or fat from the mouth to the large intestine.',
  healthTab: 'Staying well',
  healthBlurb: 'Hands, malaria, vaccines, water, HIV and coughs. Classroom facts, not a diagnosis.',
}

const rw: typeof en = {
  cellsTab: 'Selile',
  cellsBlurb: 'Kanda ibice bya selile y’inyamaswa, iy’ikimera cyangwa bagiteri urebe icyo buri gice gikora, hanyuma ukine “Shakisha” wigerageze.',
  scopeTab: 'Mikiroskopi',
  scopeBlurb: 'Hindura objektive na focus. Reba selile zinini bihagije kugira ngo ziboneke.',
  dnaTab: 'DNA',
  dnaBlurb: 'Huza umurongo wa A, T, G na C, ubare amakosa ya hidrojeni.',
  geneTab: 'Imyororokere',
  geneBlurb: 'Vanga ibimera bibiri by’amashaza usome urukuta rwa Punnett.',
  heartTab: 'Umutima',
  heartBlurb: 'Reba impande zombi z’umutima zigenda, wongere cyangwa ugabanye umuvuduko.',
  digestTab: 'Gusya',
  digestBlurb: 'Kurikira sitashi, poroteyine cyangwa amavuta kuva mu munwa kugeza mu mara manini.',
  healthTab: 'Kuguma uri muzima',
  healthBlurb: 'Intoki, malariya, inkingo, amazi, HIV n’inkorora. Iby’ishuri, si isuzuma.',
}

export default function Biology() {
  useModuleActivity('biology')
  const { t } = useI18n()
  const c = useCopy({ en, rw })

  const labs: LabEntry[] = [
    { id: 'body-systems', label: t('bio.tabBody'), blurb: t('bio.bodyBlurb'), render: () => <BodyExplorer /> },
    { id: 'cells', label: c.cellsTab, blurb: c.cellsBlurb, render: () => <CellLab /> },
    { id: 'microscope', label: c.scopeTab, blurb: c.scopeBlurb, render: () => <MicroscopeLab /> },
    { id: 'dna', label: c.dnaTab, blurb: c.dnaBlurb, render: () => <DnaLab /> },
    { id: 'genetics', label: c.geneTab, blurb: c.geneBlurb, render: () => <GeneticsLab /> },
    { id: 'heart', label: c.heartTab, blurb: c.heartBlurb, render: () => <HeartLab /> },
    { id: 'digestion', label: c.digestTab, blurb: c.digestBlurb, render: () => <DigestionLab /> },
    { id: 'health', label: c.healthTab, blurb: c.healthBlurb, render: () => <HealthLab /> },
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
