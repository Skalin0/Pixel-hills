import { useState } from 'react'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import CellDiagram, { type Feedback } from './CellDiagram'
import {
  CELL_KINDS,
  CELL_NAME,
  CELL_PARTS,
  CELL_SIZE_UM,
  COMPARE,
  NEW_QUIZ,
  PARTS,
  answerQuiz,
  hasPart,
  isRight,
  nextQuestion,
  partAnalogy,
  partJob,
  questionsFor,
  type CellKind,
  type Mark,
  type PartId,
} from './organelles'
import './cells.css'

const en = {
  kinds: 'Cell type',
  modes: 'What to do',
  explore: 'Explore',
  quiz: 'Find it',
  diagram: (cell: string, part: string | null) => `${cell} diagram.${part ? ` Selected: ${part}.` : ''} The list of parts next to it works the same way.`,
  pickHint: 'Tap any part of the cell, or choose it from the list.',
  like: 'Like in daily life',
  foundIn: 'Found in',
  yes: 'yes',
  no: 'no',
  partsList: 'Parts of this cell',
  enlarged: 'Drawings are enlarged. Real sizes are compared below.',
  bactScale: 'This bacterium is drawn much bigger than it really is. A real one is about 10 times smaller than an animal cell.',
  size: 'Typical size',
  sameScale: 'Drawn to the same scale',
  sizeLabel: (min: number, max: number) => `about ${min}–${max} µm`,
  question: (i: number, n: number) => `Question ${i} of ${n}`,
  score: (s: number) => `Score: ${s}`,
  right: (name: string) => `Right! That is the ${name}.`,
  wrong: (name: string) => `Not quite: that is the ${name}. Try again.`,
  next: 'Next question',
  again: 'Play again',
  done: (s: number, n: number) => `You found ${s} of ${n} on the first try.`,
  doneTip: 'Now switch to another cell type and play again.',
  compareTitle: 'Animal, plant and bacterial cells compared',
  feature: 'Feature',
  um: 'µm',
}

const rw: typeof en = {
  kinds: 'Ubwoko bwa selile',
  modes: 'Icyo gukora',
  explore: 'Gusura',
  quiz: 'Shakisha',
  diagram: (cell: string, part: string | null) => `Igishushanyo cya ${cell}.${part ? ` Icyatoranyijwe: ${part}.` : ''} Urutonde rw’ibice ruri iruhande rukora kimwe.`,
  pickHint: 'Kanda igice icyo ari cyo cyose cya selile, cyangwa ugihitemo ku rutonde.',
  like: 'Ni nk’ibyo mu buzima bwa buri munsi',
  foundIn: 'Kiboneka muri',
  yes: 'yego',
  no: 'oya',
  partsList: 'Ibice by’iyi selile',
  enlarged: 'Ibishushanyo byarongerewe. Ingano nyayo zigereranywa hasi.',
  bactScale: 'Iyi bagiteri yashushanyijwe nini cyane kurusha uko iri. Bagiteri nyayo iruta selile y’inyamaswa ubuto inshuro hafi 10.',
  size: 'Ingano isanzwe',
  sameScale: 'Byashushanyijwe ku gipimo kimwe',
  sizeLabel: (min: number, max: number) => `hafi ${min}–${max} µm`,
  question: (i: number, n: number) => `Ikibazo cya ${i} muri ${n}`,
  score: (s: number) => `Amanota: ${s}`,
  right: (name: string) => `Ni byo! Icyo ni ${name}.`,
  wrong: (name: string) => `Si cyo: icyo ni ${name}. Ongera ugerageze.`,
  next: 'Ikibazo gikurikira',
  again: 'Ongera ukine',
  done: (s: number, n: number) => `Wabonye ${s} kuri ${n} ku nshuro ya mbere.`,
  doneTip: 'Noneho hitamo ubundi bwoko bwa selile wongere ukine.',
  compareTitle: 'Selile z’inyamaswa, iz’ibimera na bagiteri zigereranyijwe',
  feature: 'Ikiranga',
  um: 'µm',
}

const START_PART: Record<CellKind, PartId> = { animal: 'mitochondria', plant: 'chloroplasts', bacterium: 'circularDNA' }

type Mode = 'explore' | 'quiz'

function shortOf(name: string): string {
  return name.split(' (')[0]
}

export default function CellLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [kind, setKind] = useState<CellKind>('animal')
  const [mode, setMode] = useState<Mode>('explore')
  const [selected, setSelected] = useState<PartId | null>(START_PART.animal)
  const [quiz, setQuiz] = useState(NEW_QUIZ)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const questions = questionsFor(kind)
  const question = questions[quiz.index]
  const finished = quiz.index >= questions.length

  const chooseKind = (next: CellKind) => {
    setKind(next)
    setSelected(START_PART[next])
    setQuiz(NEW_QUIZ)
    setFeedback(null)
  }

  const chooseMode = (next: Mode) => {
    setMode(next)
    setQuiz(NEW_QUIZ)
    setFeedback(null)
  }

  const pick = (part: PartId) => {
    if (mode === 'explore') {
      setSelected(part)
      return
    }
    if (!question || quiz.solved) return
    setQuiz((state) => answerQuiz(state, question, part))
    setFeedback({ part, ok: isRight(question, part) })
  }

  const name = (part: PartId) => PARTS[part].name[lang]
  const diagramPart = mode === 'explore' ? selected : null
  const [min, max] = CELL_SIZE_UM[kind]

  return (
    <div className="cell-lab">
      <div className="cell-toolbar">
        <div className="cell-seg" role="group" aria-label={c.kinds}>
          {CELL_KINDS.map((option) => (
            <button key={option} type="button" className="cell-btn" aria-pressed={kind === option} onClick={() => chooseKind(option)}>
              <CellIcon kind={option} />
              {CELL_NAME[option][lang]}
            </button>
          ))}
        </div>
        <div className="cell-seg" role="group" aria-label={c.modes}>
          {(['explore', 'quiz'] as const).map((option) => (
            <button key={option} type="button" className="cell-btn" aria-pressed={mode === option} onClick={() => chooseMode(option)}>
              {option === 'explore' ? c.explore : c.quiz}
            </button>
          ))}
        </div>
      </div>

      <div className="cell-grid">
        <div className={`cell-stage cell-stage-${mode}`}>
          <CellDiagram
            kind={kind}
            selected={diagramPart}
            feedback={mode === 'quiz' ? feedback : null}
            ariaLabel={c.diagram(CELL_NAME[kind][lang], diagramPart ? name(diagramPart) : null)}
            shortName={(part) => shortOf(name(part))}
            onPick={pick}
          />
          <p className="cell-note">{kind === 'bacterium' ? c.bactScale : c.enlarged}</p>
        </div>

        <div className="cell-side">
          {mode === 'explore' ? (
            <div className="cell-card" aria-live="polite">
              {selected ? (
                <>
                  <h3 style={{ borderColor: PARTS[selected].color }}>{name(selected)}</h3>
                  <p>{partJob(selected, kind)[lang]}</p>
                  <div className="cell-analogy">
                    <span className="cell-analogy-head">{c.like}</span>
                    <p>{partAnalogy(selected, kind)[lang]}</p>
                  </div>
                  <div className="cell-found">
                    <span>{c.foundIn}:</span>
                    {CELL_KINDS.map((option) => {
                      const has = hasPart(option, selected)
                      return (
                        <span key={option} className={`cell-chip ${has ? 'cell-chip-yes' : 'cell-chip-no'}`}>
                          {has ? '✓' : '✗'} {CELL_NAME[option][lang]}
                          <span className="cell-sr">{has ? c.yes : c.no}</span>
                        </span>
                      )
                    })}
                  </div>
                </>
              ) : (
                <p>{c.pickHint}</p>
              )}
            </div>
          ) : (
            <div className="cell-card cell-quiz">
              <div className="cell-quiz-top">
                <span>{c.question(Math.min(quiz.index + 1, questions.length), questions.length)}</span>
                <strong>{c.score(quiz.score)}</strong>
              </div>
              {!finished && question ? (
                <>
                  <p className="cell-prompt">{question.prompt[lang]}</p>
                  <p className={`cell-feedback${feedback ? (feedback.ok ? ' ok' : ' bad') : ''}`} aria-live="polite">
                    {feedback ? (feedback.ok ? `✓ ${c.right(shortOf(name(feedback.part)))}` : `✗ ${c.wrong(shortOf(name(feedback.part)))}`) : ''}
                  </p>
                  {quiz.solved && (
                    <button
                      type="button"
                      className="cell-btn cell-btn-main"
                      onClick={() => {
                        setQuiz((state) => nextQuestion(state))
                        setFeedback(null)
                      }}
                    >
                      {c.next}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <p className="cell-prompt" aria-live="polite">
                    {c.done(quiz.score, questions.length)}
                  </p>
                  <p className="cell-dim">{c.doneTip}</p>
                  <button type="button" className="cell-btn cell-btn-main" onClick={() => chooseMode('quiz')}>
                    {c.again}
                  </button>
                </>
              )}
            </div>
          )}

          <div className="cell-parts" role="group" aria-label={c.partsList}>
            {CELL_PARTS[kind].map((part) => (
              <button
                key={part}
                type="button"
                className="cell-part-btn"
                aria-pressed={mode === 'explore' ? selected === part : undefined}
                onClick={() => pick(part)}
              >
                <span className="cell-swatch" style={{ background: PARTS[part].color }} aria-hidden="true" />
                {shortOf(name(part))}
              </button>
            ))}
          </div>

          <div className="cell-size">
            <p>
              <strong>{c.size}:</strong> {c.sizeLabel(min, max)}
            </p>
            <SizeCompare kind={kind} title={c.sameScale} lang={lang} />
          </div>
        </div>
      </div>

      <section className="cell-compare" aria-labelledby="cell-compare-title">
        <h3 id="cell-compare-title">{c.compareTitle}</h3>
        <div className="cell-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{c.feature}</th>
                {CELL_KINDS.map((option) => (
                  <th key={option} scope="col" className={option === kind ? 'cell-col-on' : undefined}>
                    {CELL_NAME[option][lang]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((row) => (
                <tr key={row.label.en}>
                  <th scope="row">{row.label[lang]}</th>
                  {CELL_KINDS.map((option) => {
                    const cell = row.cells[option]
                    return (
                      <td key={option} className={option === kind ? 'cell-col-on' : undefined}>
                        {cell.mark && <MarkText mark={cell.mark} yes={c.yes} no={c.no} />}
                        {cell.note && <span className="cell-td-note">{cell.note[lang]}</span>}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function MarkText({ mark, yes, no }: { mark: Mark; yes: string; no: string }) {
  if (mark === 'yes') return <span className="cell-mark cell-mark-yes">✓ {yes}</span>
  if (mark === 'no') return <span className="cell-mark cell-mark-no">✗ {no}</span>
  return <span className="cell-mark cell-mark-some">±</span>
}

function CellIcon({ kind }: { kind: CellKind }) {
  return (
    <svg className="cell-icon" viewBox="0 0 24 24" aria-hidden="true">
      {kind === 'animal' && (
        <>
          <path d="M12 3c5 0 9 3.5 9 8.5S17 21 12 21 3 17 3 11.5 7 3 12 3z" fill="#fbd9c2" stroke="#db2777" strokeWidth="1.6" />
          <circle cx="11" cy="11.5" r="3.6" fill="#a78bfa" />
        </>
      )}
      {kind === 'plant' && (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2.5" fill="#d6efc0" stroke="#65a30d" strokeWidth="2" />
          <rect x="9" y="7" width="9" height="10" rx="3" fill="#9fd5f5" />
          <ellipse cx="6.4" cy="14" rx="1.6" ry="2.4" fill="#22c55e" />
        </>
      )}
      {kind === 'bacterium' && (
        <>
          <rect x="2" y="7" width="16" height="10" rx="5" fill="#f3cfb0" stroke="#65a30d" strokeWidth="1.8" />
          <path d="M18 12c1.5-2 2.5 2 4 0" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
        </>
      )}
    </svg>
  )
}

/** All three cells at one scale (2.2 px per micrometre), so a bacterium shows up as a speck. */
function SizeCompare({ kind, title, lang }: { kind: CellKind; title: string; lang: 'en' | 'rw' }) {
  const k = 2.2
  const animal = 20 * k
  const plantW = 50 * k
  const plantH = 34 * k
  const bact = 2 * k
  const label = (text: string, x: number, on: boolean) => (
    <text x={x} y={104} textAnchor="middle" className={on ? 'cell-sc-text on' : 'cell-sc-text'}>
      {text}
    </text>
  )
  return (
    <figure className="cell-sc">
      <svg viewBox="0 0 300 112" role="img" aria-label={`${title}: ${CELL_NAME.plant[lang]} 50 µm, ${CELL_NAME.animal[lang]} 20 µm, ${CELL_NAME.bacterium[lang]} 2 µm`}>
        <rect x={14} y={78 - plantH} width={plantW} height={plantH} rx={6} className={kind === 'plant' ? 'cell-sc-shape on' : 'cell-sc-shape'} />
        <circle cx={170} cy={78 - animal / 2} r={animal / 2} className={kind === 'animal' ? 'cell-sc-shape on' : 'cell-sc-shape'} />
        <rect x={240 - bact / 2} y={78 - k} width={bact} height={k} rx={k / 2} className={kind === 'bacterium' ? 'cell-sc-shape on' : 'cell-sc-shape'} />
        <circle cx={240} cy={77} r={9} className="cell-sc-ring" />
        {label('~50 µm', 14 + plantW / 2, kind === 'plant')}
        {label('~20 µm', 170, kind === 'animal')}
        {label('~2 µm', 240, kind === 'bacterium')}
        <line x1={250} y1={22} x2={250 + 10 * k} y2={22} className="cell-sc-bar" />
        <text x={250 + 5 * k} y={14} textAnchor="middle" className="cell-sc-text">
          10 µm
        </text>
      </svg>
      <figcaption>{title}</figcaption>
    </figure>
  )
}
