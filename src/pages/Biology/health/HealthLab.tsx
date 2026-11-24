import { useState } from 'react'
import { HEALTH_QUESTIONS, healthCorrect } from '../../../data/biology/health'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import '../labs.css'

const en = {
  title: 'Staying well',
  lead: 'These are classroom facts about preventing illness. They are not a diagnosis. Trouble breathing, a fever that will not settle, or blood in diarrhoea means a clinic, not this page.',
  handsTitle: 'Hands',
  hands: 'Soap before eating and after the toilet stops many of the germs that cause diarrhoea. Twenty seconds of rubbing matters more than a quick rinse.',
  malariaTitle: 'Malaria',
  malaria: 'Malaria parasites are carried by Anopheles mosquitoes, which mostly bite at night. Sleep under an insecticide-treated net. A fever needs a test at a clinic the same day. The net does not cure a fever that has already started.',
  vaccineTitle: 'Vaccines',
  vaccine: 'A vaccine trains the immune system to recognise one germ. It does not protect against every disease. Children in Rwanda are offered vaccines, including ones against measles, polio and tetanus. The clinic keeps the schedule.',
  waterTitle: 'Water and food',
  water: 'Clear water can still hold germs. Boil it, filter it properly, or treat it. Wash fruit and vegetables. Cook beans and meat all the way through. A meal that keeps you well has an energy food such as potato, rice or maize, a body-building food such as beans, eggs, milk or fish, and vegetables or fruit.',
  hivTitle: 'HIV',
  hiv: 'HIV is a virus that weakens the immune system over time. It is not spread by hugging, sharing cups, or mosquito bites. A test at a health centre is the way to know. Medicine lets people with HIV live long healthy lives and protects others.',
  coughTitle: 'Coughs',
  cough: 'Cover a cough with your elbow, not your palm. Stay home when you have a fever if you can. Do not share a toothbrush.',
  check: 'Check yourself',
  progress: 'Question {n} of {total}',
  next: 'Next',
  score: 'You chose the careful answer {score} times out of {total}.',
  again: 'Start again',
  right: 'That is the careful choice.',
  wrong: 'Not this one. The note says why.',
}
const rw: typeof en = {
  title: 'Kuguma uri muzima',
  lead: 'Ibi ni iby’ishuri bijyanye no kwirinda uburwayi. Si isuzuma. Kubura umwuka, umuriro utagabanuka, cyangwa amaraso mu mpiswi bisaba ikigo nderabuzima, si uru rupapuro.',
  handsTitle: 'Intoki',
  hands: 'Isabune mbere yo kurya no nyuma yo kujya mu rusaku irinda mikorobi nyinshi itera impiswi. Gukubuganya amasegonda makumyabiri biruta koza vuba.',
  malariaTitle: 'Malariya',
  malaria: 'Parasite ya malariya itwarwa n’umubu wa Anopheles, ukubya cyane nijoro. Ryama munsi y’agakingirizo gafite umuti. Umuriro ukeneye ikizamini ku kigo nderabuzima uwo munsi. Agakingirizo ntigivura umuriro watangiye.',
  vaccineTitle: 'Inkingo',
  vaccine: 'Urukingo rwigisha ubudahangarwa kumenya mikorobi imwe. Ntirurinda indwara zose. Abana mu Rwanda babona inkingo, harimo iz’iseru, polimiyelite na tetanosi. Ikigo nderabuzima kigira kalendari.',
  waterTitle: 'Amazi n’ibiryo',
  water: 'Amazi asukuye ashobora kugira mikorobi. Ayatite, uyayungurure neza, cyangwa uyavure. Oza imbuto n’imboga. Teka ibishyimbo n’inyama byuzuye. Ifunguro rikurinda rifite ibiryo by’imbaraga nk’ibirayi, umuceri cyangwa ibigori, ibiryo byubaka umubiri nk’ibishyimbo, amagi, amata cyangwa ifi, n’imboga cyangwa imbuto.',
  hivTitle: 'HIV',
  hiv: 'HIV ni virusi igabanya ubudahangarwa buhoro buhoro. Ntandurwa no guhobana, gusangira igikombe, cyangwa uburyo bw’umubu. Ikizamini ku kigo nderabuzima ni ryo ryerekana. Umuti utuma abantu bafite HIV baba igihe kirekire bari bazima kandi urinda n’abandi.',
  coughTitle: 'Inkorora',
  cough: 'Gipfunyika inkorora ukoresheje inkokora, si ikiganza. Guma mu rugo iyo ufite umuriro niba bishoboka. Ntusangire brosse yo kwisukuza amenyo.',
  check: 'Igerageze',
  progress: 'Ikibazo {n} cya {total}',
  next: 'Ikurikira',
  score: 'Wahisemo igisubizo cyitonda incuro {score} muri {total}.',
  again: 'Tangira bundi bushya',
  right: 'Icyo ni cyo cyitonda.',
  wrong: 'Si iki. Inyandiko ivuga impamvu.',
}

const CARDS = ['hands', 'malaria', 'vaccine', 'water', 'hiv', 'cough'] as const

export default function HealthLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [card, setCard] = useState<(typeof CARDS)[number]>('hands')
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const question = HEALTH_QUESTIONS[index]
  const titleKey = `${card}Title` as const
  const correct = picked !== null && healthCorrect(question, picked)

  const choose = (id: string) => {
    if (picked !== null) return
    setPicked(id)
    if (healthCorrect(question, id)) setScore((value) => value + 1)
  }
  const advance = () => {
    if (index + 1 >= HEALTH_QUESTIONS.length) setDone(true)
    else {
      setIndex((value) => value + 1)
      setPicked(null)
    }
  }
  const restart = () => {
    setIndex(0)
    setPicked(null)
    setScore(0)
    setDone(false)
  }

  return (
    <div className="bench">
      <section className="bench-card">
        <h2>{c.title}</h2>
        <p className="quiet">{c.lead}</p>
        <div className="seg" role="group" aria-label={c.title}>
          {CARDS.map((item) => (
            <button key={item} type="button" aria-pressed={card === item} onClick={() => setCard(item)}>
              {c[`${item}Title`]}
            </button>
          ))}
        </div>
        <h3>{c[titleKey]}</h3>
        <p>{c[card]}</p>
      </section>
      <aside className="bench-side">
        <h2>{c.check}</h2>
        {done ? (
          <>
            <p>{c.score.replace('{score}', String(score)).replace('{total}', String(HEALTH_QUESTIONS.length))}</p>
            <div className="seg">
              <button type="button" onClick={restart}>
                {c.again}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="quiet">{c.progress.replace('{n}', String(index + 1)).replace('{total}', String(HEALTH_QUESTIONS.length))}</p>
            <h3>{lang === 'rw' ? question.promptRw : question.prompt}</h3>
            <div className="choice-list">
              {question.choices.map((choice) => {
                const chosen = picked === choice.id
                const mark = picked === null ? '' : choice.id === question.answer ? 'right' : chosen ? 'wrong' : ''
                return (
                  <button key={choice.id} type="button" className={mark} aria-pressed={chosen} onClick={() => choose(choice.id)}>
                    {lang === 'rw' ? choice.rw : choice.en}
                  </button>
                )
              })}
            </div>
            {picked !== null && (
              <>
                <p>{correct ? c.right : c.wrong}</p>
                <p className="quiet">{lang === 'rw' ? question.whyRw : question.why}</p>
                <div className="seg">
                  <button type="button" onClick={advance}>
                    {c.next}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </aside>
    </div>
  )
}
