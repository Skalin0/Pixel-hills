import { LabEntry, LabTabs, useLabHash } from '../../components/LabTabs/LabTabs'
import { useCopy } from '../../i18n/copy'
import { useI18n } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import { useModuleActivity } from '../../study/useModuleActivity'
import CircuitSim from './CircuitSim'
import ElectricityLab from './electricity/ElectricityLab'
import EnergyLab from './energy/EnergyLab'
import GravityLab from './gravity/GravityLab'
import MachinesLab from './machines/MachinesLab'
import MagnetLab from './magnet/MagnetLab'
import OpticsSim from './OpticsSim'
import ProjectileSim from './ProjectileSim'
import SoundLab from './sound/SoundLab'
import WaveSim from './WaveSim'
import './physics.css'

const en = {
  gravityTab: 'Gravity',
  gravityBlurb: 'Drop the same mass on Earth, the Moon and Mars. Only g changes.',
  machinesTab: 'Simple machines',
  machinesBlurb: 'A lever, a ramp and a pulley. Ideal machines trade force for distance.',
  energyTab: 'Energy changes',
  energyBlurb: 'Watch potential energy become kinetic energy, then price the heat in a kettle.',
  electricityTab: 'Electricity bill',
  electricityBlurb: 'Add up a month of household use and price it with the RURA residential bands.',
  magnetTab: 'Magnetism',
  magnetBlurb: 'See a bar magnet, then change the turns, current and core of an electromagnet.',
  soundTab: 'Sound',
  soundBlurb: 'Time how long a sound takes to arrive, and what happens in a vacuum.',
}
const rw: typeof en = {
  gravityTab: 'Gravite',
  gravityBlurb: 'Gusha masa imwe ku Isi, ku Kwezi no kuri Mars. Ni g gusa ihinduka.',
  machinesTab: 'Imashini zoroshye',
  machinesBlurb: 'Umuhini, uruzitiro na pule. Imashini idafite kwihuta ihanura ingufu n’intera.',
  energyTab: 'Impinduka z’ingufu',
  energyBlurb: 'Reba ingufu z’uburebure ziba ingufu z’umuvuduko, ukabona ubushyuhe bw’iketili.',
  electricityTab: 'Inyemezabuguzi y’amashanyarazi',
  electricityBlurb: 'Gereranya ukwezi kw’urugo ukabisuzume ibiciro by’ingo bya RURA.',
  magnetTab: 'Umuyagankuba',
  magnetBlurb: 'Reba umuyagankuba, uhinde ibipfuko, amashanyarazi n’umugogo w’elektromagineti.',
  soundTab: 'Ijwi',
  soundBlurb: 'Pima igihe ijwi rifata kugera, n’ibiba mu busa.',
}

export default function Physics() {
  useModuleActivity('physics')
  const { t } = useI18n()
  const { phys: p } = useSurface()
  const c = useCopy({ en, rw })

  const labs: LabEntry[] = [
    { id: 'projectile-motion', label: t('phys.projectile'), blurb: p.projectile, render: () => <ProjectileSim /> },
    { id: 'gravity', label: c.gravityTab, blurb: c.gravityBlurb, render: () => <GravityLab /> },
    { id: 'simple-machines', label: c.machinesTab, blurb: c.machinesBlurb, render: () => <MachinesLab /> },
    { id: 'energy', label: c.energyTab, blurb: c.energyBlurb, render: () => <EnergyLab /> },
    { id: 'simple-circuits', label: t('phys.circuits'), blurb: p.circuits, render: () => <CircuitSim /> },
    { id: 'electricity', label: c.electricityTab, blurb: c.electricityBlurb, render: () => <ElectricityLab /> },
    { id: 'magnetism', label: c.magnetTab, blurb: c.magnetBlurb, render: () => <MagnetLab /> },
    { id: 'waves', label: t('phys.waves'), blurb: p.waves, render: () => <WaveSim /> },
    { id: 'sound', label: c.soundTab, blurb: c.soundBlurb, render: () => <SoundLab /> },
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
