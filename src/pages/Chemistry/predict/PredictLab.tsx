import { useState } from 'react'
import { PREDICT_QUESTIONS, choiceIsCorrect } from '../../../data/chemistry/predict'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import '../labs.css'

const en = {
  title: 'What will the reaction make?',
  lead: 'Pick the products. The explanation uses the same reactions as the compound bench.',
  next: 'Next challenge',
  progress: 'Challenge {n} of {total}',
  correct: 'That matches the reaction.',
  again: 'Not this one. Read the note, then try the next challenge.',
}
const rw: typeof en = {
  title: 'Iki kinyuranyo kizakora iki?',
  lead: 'Hitamo ibikozwe. Ibisobanuro bikoresha inyandiko zisa n’izo ku meza y’ibinyabutabire.',
  next: 'Ikibazo gikurikira',
  progress: 'Ikibazo {n} cya {total}',
  correct: 'Ibi bihura n’ukinyuranyo.',
  again: 'Si iki. Soma inyandiko, ukagere ku kibazo gikurikira.',
}

export default function PredictLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const question = PREDICT_QUESTIONS[index]
  const correct = picked !== null && choiceIsCorrect(question, picked)

  const advance = () => {
    setIndex((current) => (current + 1) % PREDICT_QUESTIONS.length)
    setPicked(null)
  }

  return (
    <div className="bench">
      <section className="bench-card">
        <h2>{c.title}</h2>
        <p className="quiet">{c.lead}</p>
        <p className="quiet">{c.progress.replace('{n}', String(index + 1)).replace('{total}', String(PREDICT_QUESTIONS.length))}</p>
        <h3>{lang === 'rw' ? question.promptRw : question.prompt}</h3>
        <div className="choice-list" role="group" aria-label={c.title}>
          {question.choices.map((choice) => {
            const chosen = picked === choice.id
            const mark = picked === null ? '' : choice.id === question.answer ? 'right' : chosen ? 'wrong' : ''
            return (
              <button
                key={choice.id}
                type="button"
                className={mark}
                aria-pressed={chosen}
                onClick={() => setPicked(choice.id)}
              >
                {lang === 'rw' ? choice.rw : choice.en}
              </button>
            )
          })}
        </div>
        <div className="seg" style={{ marginTop: 12 }}>
          <button type="button" onClick={advance}>
            {c.next}
          </button>
        </div>
      </section>
      <aside className="bench-side">
        {picked === null ? (
          <p className="quiet">{c.lead}</p>
        ) : (
          <>
            <h2>{correct ? c.correct : c.again}</h2>
            <p>{lang === 'rw' ? question.whyRw : question.why}</p>
          </>
        )}
      </aside>
    </div>
  )
}
