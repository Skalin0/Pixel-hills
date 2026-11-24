import { useState } from 'react'
import Viewer3D, { type Atom3D, type Bond3D } from '../../../components/Viewer3D/Viewer3D'
import { elementProperties } from '../../../data/chemistry/elementProperties'
import { MOLECULES, moleculeById, type MoleculeModel } from '../../../data/chemistry/molecules'
import { elements } from '../../../data/elements'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import Formula from '../shared/Formula'
import TryThis from '../shared/TryThis'
import '../labs.css'

const en = {
  title: 'How the atoms connect',
  lead: 'Drag the model. Single, double and triple bonds are drawn with one, two or three lines.',
  shape: 'Shape',
  bonds: 'Bonds',
  picked: 'Selected atom',
  none: 'Click an atom to name it.',
  single: 'single bond',
  double: 'double bond',
  triple: 'triple bond',
  ionic: 'ionic attraction',
  q1: 'Water and carbon dioxide both contain oxygen. Why do they look so different?',
  a1: 'Water is bent, so the two O–H bonds do not pull in opposite directions. Carbon dioxide is straight, with a double bond on each side of the carbon.',
  q2: 'How is the salt picture different from the others?',
  a2: 'Sodium chloride is a pair of ions. The dashed line is the attraction between Na⁺ and Cl⁻, not a shared pair of electrons.',
}
const rw: typeof en = {
  title: 'Uko atomi zihuza',
  lead: 'Kurura modele. Akosa kamwe, kabiri n’agatatu bigaragara n’umurongo umwe, ibiri cyangwa bitatu.',
  shape: 'Ishusho',
  bonds: 'Amakosa',
  picked: 'Atomi yatoranyijwe',
  none: 'Kanda kuri atomi kugira ngo umenye izina ryayo.',
  single: 'akosa kamwe',
  double: 'akosa kabiri',
  triple: 'akosa gatatu',
  ionic: 'ukwikunda kw’ioni',
  q1: 'Amazi na dioxiside y’ikabone byombi bifite okisijeni. Kuki isa ukuntu bitandukanye?',
  a1: 'Amazi yaguye, bityo amakosa abiri ya O–H ntiyikurura mu nzira zitandukanye. Dioxiside y’ikabone irambuye, ikagira akosa kabiri kuri buri ruhande rw’ikabone.',
  q2: 'Ishusho y’umunyu itandukanye n’izindi gute?',
  a2: 'Kilorure ya sodiyumu ni ioni zibiri. Umurongo w’utudomo ni ukwikunda hagati ya Na⁺ na Cl⁻, si elektroni zisangiwe.',
}

function atomColor(symbol: string): string {
  const element = elements.find((item) => item.symbol === symbol)
  const color = element ? elementProperties.find((item) => item.number === element.number)?.color : null
  if (!color || color.toLowerCase() === '#ffffff') return '#d5deea'
  return color
}

function bondName(model: MoleculeModel, index: number, labels: typeof en): string {
  const bond = model.bonds[index]
  if (bond.dashed) return labels.ionic
  if (bond.order === 3) return labels.triple
  if (bond.order === 2) return labels.double
  return labels.single
}

export default function MoleculeLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [id, setId] = useState(MOLECULES[0].id)
  const [selected, setSelected] = useState<number | null>(null)
  const model = moleculeById(id)
  const atoms: Atom3D[] = model.atoms.map((atom) => ({
    x: atom.x,
    y: atom.y,
    z: atom.z,
    r: atom.symbol === 'H' ? 0.3 : 0.46,
    color: atomColor(atom.symbol),
    label: atom.symbol,
  }))
  const bonds: Bond3D[] = model.bonds.map((bond) => ({
    a: bond.a,
    b: bond.b,
    order: bond.order,
    dashed: bond.dashed,
    width: 0.12,
  }))
  const picked = selected !== null ? model.atoms[selected] : null
  const pickedName = picked ? elements.find((item) => item.symbol === picked.symbol)?.name ?? picked.symbol : null

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <div className="seg" role="group" aria-label={c.title}>
            {MOLECULES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === id}
                onClick={() => {
                  setId(item.id)
                  setSelected(null)
                }}
              >
                {lang === 'rw' ? item.nameRw : item.name}
              </button>
            ))}
          </div>
          <Viewer3D
            atoms={atoms}
            bonds={bonds}
            ariaLabel={lang === 'rw' ? model.nameRw : model.name}
            modelKey={model.id}
            height={360}
            selected={selected}
            onPick={setSelected}
            autoRotate
          />
        </section>
        <aside className="bench-side">
          <h2>
            <Formula text={model.formula} /> · {lang === 'rw' ? model.nameRw : model.name}
          </h2>
          <p className="quiet">{lang === 'rw' ? model.factRw : model.fact}</p>
          <ul className="stats">
            <li>
              <span>{c.shape}</span>
              <strong>{lang === 'rw' ? model.shapeRw : model.shape}</strong>
            </li>
            <li>
              <span>{c.picked}</span>
              <strong>{pickedName ?? c.none}</strong>
            </li>
          </ul>
          <h3 style={{ marginTop: 16 }}>{c.bonds}</h3>
          <ul className="stats">
            {model.bonds.map((bond, index) => (
              <li key={`${bond.a}-${bond.b}`}>
                <span>
                  {model.atoms[bond.a].symbol}–{model.atoms[bond.b].symbol}
                </span>
                <strong>{bondName(model, index, c)}</strong>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <TryThis
        items={[
          { question: c.q1, answer: c.a1 },
          { question: c.q2, answer: c.a2 },
        ]}
      />
    </div>
  )
}
