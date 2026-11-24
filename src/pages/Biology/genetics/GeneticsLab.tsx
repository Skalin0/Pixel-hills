import { useState } from 'react'
import { TRAITS, genotypesFor, phenotypeTally, punnett, traitById } from '../../../data/biology/genetics'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import TryThis from '../../Chemistry/shared/TryThis'
import '../labs.css'

const en = {
  title: 'One gene, two parents',
  lead: 'Each parent gives one allele. A capital letter wins when both letters are present, so Yy looks the same as YY. This is complete dominance, the school model for these pea traits.',
  trait: 'Trait',
  mother: 'Mother',
  father: 'Father',
  offspring: 'The four equally likely outcomes',
  ratio: 'Phenotypes',
  q: 'Both parents are Yy, yellow peas that hide a green allele. What fraction of the offspring are green?',
  a: 'One in four. The square is YY, Yy, Yy and yy. Only yy has no capital Y, so only those seeds are green. The other three are yellow.',
  setup: 'Set both parents to Yy',
}
const rw: typeof en = {
  title: 'Igeni rimwe, ababyeyi babiri',
  lead: 'Buri mubyeyi atanga allele imwe. Inyuguti nkuru itsinda iyo zombi zihari, bityo Yy isa na YY. Iyi ni dominance yuzuye, ishushanyo ry’ishuri ry’izi ngero z’amashaza.',
  trait: 'Ikiranga',
  mother: 'Nyina',
  father: 'Se',
  offspring: 'Ibisubizo bine bifite amahirwe angana',
  ratio: 'Imigaragarire',
  q: 'Ababyeyi bombi ni Yy, amashaza y’umuhondo ahishe allele y’icyatsi. Ni ikihe kigabane cy’imbuto z’icyatsi?',
  a: 'Kimwe cya kane. Urukuta ni YY, Yy, Yy na yy. Ni yy gusa idafite Y nkuru, bityo izo mbuto ni zo z’icyatsi. Izindi eshatu ni umuhondo.',
  setup: 'Shyira ababyeyi bombi kuri Yy',
}

export default function GeneticsLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [traitId, setTraitId] = useState(TRAITS[0].id)
  const trait = traitById(traitId)
  const options = genotypesFor(trait)
  const [mother, setMother] = useState(options[1])
  const [father, setFather] = useState(options[1])
  const square = punnett(mother, father)
  const tally = phenotypeTally(square, trait)
  const dom = lang === 'rw' ? trait.dominantNameRw : trait.dominantName
  const rec = lang === 'rw' ? trait.recessiveNameRw : trait.recessiveName

  const pickTrait = (id: string) => {
    const next = traitById(id)
    const nextOptions = genotypesFor(next)
    setTraitId(id)
    setMother(nextOptions[1])
    setFather(nextOptions[1])
  }

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <div className="seg" role="group" aria-label={c.trait}>
            {TRAITS.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === trait.id} onClick={() => pickTrait(item.id)}>
                {lang === 'rw' ? item.titleRw : item.title}
              </button>
            ))}
          </div>
          <label className="field">
            {c.mother}
            <select value={mother} onChange={(event) => setMother(event.target.value)}>
              {options.map((genotype) => (
                <option key={genotype} value={genotype}>
                  {genotype}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {c.father}
            <select value={father} onChange={(event) => setFather(event.target.value)}>
              {options.map((genotype) => (
                <option key={genotype} value={genotype}>
                  {genotype}
                </option>
              ))}
            </select>
          </label>
          <table className="punnett">
            <caption className="quiet">{c.offspring}</caption>
            <thead>
              <tr>
                <th />
                <th>{father[0]}</th>
                <th>{father[1]}</th>
              </tr>
            </thead>
            <tbody>
              {square.map((row, index) => (
                <tr key={mother[index]}>
                  <th>{mother[index]}</th>
                  {row.map((cell, cellIndex) => (
                    <td key={`${index}-${cellIndex}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <aside className="bench-side">
          <h2>{c.ratio}</h2>
          <ul className="stats">
            <li>
              <span>{dom}</span>
              <strong>{tally.dominant} / 4</strong>
            </li>
            <li>
              <span>{rec}</span>
              <strong>{tally.recessive} / 4</strong>
            </li>
          </ul>
        </aside>
      </div>
      <TryThis
        items={[
          {
            question: c.q,
            answer: c.a,
            action: {
              label: c.setup,
              run: () => {
                pickTrait('colour')
                setMother('Yy')
                setFather('Yy')
              },
            },
          },
        ]}
      />
    </div>
  )
}
