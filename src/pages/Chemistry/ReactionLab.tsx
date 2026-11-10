import { ReactNode, useEffect, useState } from 'react'
import { ChemElement } from '../../data/elements'
import { getReaction } from '../../data/reactions'
import {
  Compound,
  CompoundReaction,
  ReactionSuggestion,
  compounds,
  getCompound,
  getCompoundReaction,
  reactionSuggestions,
} from '../../data/compounds'
import AtomModel from '../../components/AtomModel/AtomModel'
import { useI18n } from '../../i18n/LanguageContext'
import { logEvent } from '../../study/logEvent'
import { useModuleActivity } from '../../study/useModuleActivity'
import './reaction-lab.css'

interface ReactionLabProps {
  selected: ChemElement[]
  compoundFormulas: string[]
  onClear: () => void
  onSuggest: (suggestion: ReactionSuggestion) => void
  onToggleCompound: (formula: string) => void
}

type Phase = 'idle' | 'approach' | 'combine' | 'done'

const KIND_LABEL: Record<CompoundReaction['kind'], [string, string]> = {
  neutralisation: ['Neutralisation', 'Ihungabanya'],
  'acid-metal': ['Acid and metal', 'Aside n’icyuma'],
  'acid-carbonate': ['Acid and carbonate', 'Aside na karubonate'],
  displacement: ['Displacement', 'Igisimburo'],
  precipitation: ['Precipitation', 'Umukungugu'],
  reduction: ['Reduction', 'Kugabanya'],
  combination: ['Combination', 'Guhuza'],
}

export default function ReactionLab({
  selected,
  compoundFormulas,
  onClear,
  onSuggest,
  onToggleCompound,
}: ReactionLabProps) {
  const { t, lang } = useI18n()
  const [a, b] = selected
  const compoundA = compoundFormulas[0] ? getCompound(compoundFormulas[0]) : undefined
  const compoundB = compoundFormulas[1] ? getCompound(compoundFormulas[1]) : undefined
  const elementReaction = a && b ? getReaction(a.symbol, b.symbol) : undefined
  const compoundReaction =
    compoundA && compoundB ? getCompoundReaction(compoundA.formula, compoundB.formula) : undefined
  const [phase, setPhase] = useState<Phase>('idle')
  useModuleActivity('reaction-lab')

  const activeKey = elementReaction
    ? `el:${a.symbol}+${b.symbol}`
    : compoundReaction
      ? `co:${compoundA!.formula}+${compoundB!.formula}`
      : ''

  useEffect(() => {
    if (!activeKey) {
      setPhase('idle')
      return
    }
    const equation = elementReaction?.equation ?? compoundReaction?.equation ?? ''
    const pair = elementReaction
      ? `${a.symbol}+${b.symbol}`
      : `${compoundA!.formula}+${compoundB!.formula}`
    logEvent('reaction_run', { equation, pair })
    setPhase('approach')
    const t1 = window.setTimeout(() => setPhase('combine'), 1300)
    const t2 = window.setTimeout(() => setPhase('done'), 2100)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [activeKey])

  const replay = () => {
    if (!activeKey) return
    const equation = elementReaction?.equation ?? compoundReaction?.equation ?? ''
    const pair = elementReaction
      ? `${a.symbol}+${b.symbol}`
      : `${compoundA!.formula}+${compoundB!.formula}`
    logEvent('reaction_run', { equation, pair })
    setPhase('approach')
    window.setTimeout(() => setPhase('combine'), 1300)
    window.setTimeout(() => setPhase('done'), 2100)
  }

  const showElementStage = Boolean(a && b)
  const showCompoundStage = Boolean(compoundA && compoundB && !showElementStage)

  return (
    <section className="reaction-lab" aria-label={t('Reaction lab', 'Laboratwari y’imihurire')}>
      <div className="reaction-lab-header">
        <h2>{t('Reaction lab', 'Laboratwari y’imihurire')}</h2>
        {(selected.length > 0 || compoundFormulas.length > 0) && (
          <button className="reaction-clear" type="button" onClick={onClear}>
            {t('Clear', 'Siba')}
          </button>
        )}
      </div>

      <h3 className="reaction-subhead">{t('Suggested reactions', 'Imihurire isaba')}</h3>
      <div className="suggestion-list">
        {reactionSuggestions.map((suggestion) => (
          <button
            key={suggestion.id}
            type="button"
            className="suggestion-chip"
            onClick={() => onSuggest(suggestion)}
          >
            <span className="suggestion-eq">{suggestion.equation}</span>
            <span className="suggestion-cap">{lang === 'rw' ? suggestion.captionRw : suggestion.caption}</span>
          </button>
        ))}
      </div>

      <h3 className="reaction-subhead">{t('Build a compound reaction', 'Kora imihurire y’ibivanze')}</h3>
      <p className="reaction-hint">
        {t(
          'Pick two substances below, such as H2SO4 and NaOH. Or pick two elements in the table above.',
          'Hitamo ibintu bibiri hano hepfo, nk’urugero H2SO4 na NaOH. Cyangwa hitamo ibinyabutabire bibiri ku mbonerahamwe iri hejuru.',
        )}
      </p>
      <div className="compound-board">
        {compounds.map((compound) => {
          const on = compoundFormulas.includes(compound.formula)
          return (
            <button
              key={compound.formula}
              type="button"
              className={`compound-chip${on ? ' on' : ''}`}
              aria-pressed={on}
              onClick={() => onToggleCompound(compound.formula)}
            >
              <strong>{compound.formula}</strong>
              <span>{lang === 'rw' ? compound.nameRw : compound.name}</span>
            </button>
          )
        })}
      </div>

      {selected.length === 1 && (
        <p className="reaction-hint">
          {t('Selected', 'Wahisemo')}: <strong className={a.category}>{a.name}</strong>.{' '}
          {t('Choose one more element.', 'Hitamo ikindi kinyabutabire.')}
        </p>
      )}
      {compoundFormulas.length === 1 && compoundA && (
        <p className="reaction-hint">
          {t('Selected', 'Wahisemo')}: <strong>{compoundA.formula}</strong>.{' '}
          {t('Choose one more compound.', 'Hitamo ikindi kivanze.')}
        </p>
      )}

      {showElementStage && (
        <Stage
          phase={phase}
          left={<AtomCard element={a} animate={phase !== 'done'} />}
          right={<AtomCard element={b} animate={phase !== 'done'} />}
          product={elementReaction && phase === 'done' ? elementReaction.productFormula : null}
        />
      )}

      {showCompoundStage && compoundA && compoundB && (
        <Stage
          phase={phase}
          left={<FormulaCard compound={compoundA} />}
          right={<FormulaCard compound={compoundB} />}
          product={compoundReaction && phase === 'done' ? compoundReaction.productFormula : null}
        />
      )}

      {showElementStage && elementReaction && (
        <Result
          equation={elementReaction.equation}
          badge={elementReaction.energy}
          badgeLabel={t(elementReaction.energy, elementReaction.energy === 'exothermic' ? 'Isohora ubushyuhe' : 'Irya ubushyuhe')}
          title={elementReaction.productName}
          description={elementReaction.description}
          onReplay={replay}
          replayLabel={t('Replay animation', 'Subiramo animation')}
        />
      )}

      {showCompoundStage && compoundReaction && (
        <Result
          equation={compoundReaction.equation}
          badge={compoundReaction.energy}
          badgeLabel={t(KIND_LABEL[compoundReaction.kind][0], KIND_LABEL[compoundReaction.kind][1])}
          title={lang === 'rw' ? compoundReaction.productNameRw : compoundReaction.productName}
          description={lang === 'rw' ? compoundReaction.descriptionRw : compoundReaction.description}
          onReplay={replay}
          replayLabel={t('Replay animation', 'Subiramo animation')}
        />
      )}

      {showElementStage && !elementReaction && (
        <div className="reaction-nodata">
          <p>
            {t('No reaction data yet for', 'Nta mihurire dufite kuri')}{' '}
            <strong className={a.category}>{a.symbol}</strong> + <strong className={b.category}>{b.symbol}</strong>.
          </p>
          <p className="reaction-nodata-sub">
            {t('Try a suggestion, or a pair like Na + Cl.', 'Gerageza icyifuzo, cyangwa Na + Cl.')}
          </p>
        </div>
      )}

      {showCompoundStage && !compoundReaction && compoundA && compoundB && (
        <div className="reaction-nodata">
          <p>
            {t('No school reaction is listed for', 'Nta mihurire y’ishuri iri kuri')}{' '}
            <strong>{compoundA.formula}</strong> + <strong>{compoundB.formula}</strong>.
          </p>
          <p className="reaction-nodata-sub">
            {t(
              'Try H2SO4 with NaOH, Zn, or CaCO3.',
              'Gerageza H2SO4 na NaOH, Zn, cyangwa CaCO3.',
            )}
          </p>
        </div>
      )}
    </section>
  )
}

function AtomCard({ element, animate }: { element: ChemElement; animate: boolean }) {
  return (
    <div className={`react-atom ${element.category}`}>
      <AtomModel shells={element.shells} size={110} nucleusLabel={element.symbol} animate={animate} />
      <span className="react-atom-name">{element.name}</span>
    </div>
  )
}

function FormulaCard({ compound }: { compound: Compound }) {
  const { lang } = useI18n()
  return (
    <div className="react-formula">
      <strong>{compound.formula}</strong>
      <span>{lang === 'rw' ? compound.nameRw : compound.name}</span>
    </div>
  )
}

function Stage({
  phase,
  left,
  right,
  product,
}: {
  phase: Phase
  left: ReactNode
  right: ReactNode
  product: string | null
}) {
  return (
    <div className={`reaction-stage phase-${phase}`}>
      <div className="react-atom-a">{left}</div>
      <span className="react-plus">+</span>
      <div className="react-atom-b">{right}</div>
      {product && (
        <div className="react-product">
          <span className="react-product-formula">{product}</span>
        </div>
      )}
    </div>
  )
}

function Result({
  equation,
  badge,
  badgeLabel,
  title,
  description,
  onReplay,
  replayLabel,
}: {
  equation: string
  badge: string
  badgeLabel: string
  title: string
  description: string
  onReplay: () => void
  replayLabel: string
}) {
  return (
    <div className="reaction-result">
      <div className="reaction-equation">{equation}</div>
      <div className="reaction-meta">
        <span className={`reaction-badge ${badge}`}>{badgeLabel}</span>
        <strong>{title}</strong>
      </div>
      <p className="reaction-desc">{description}</p>
      <button className="reaction-replay" type="button" onClick={onReplay}>
        &#8635; {replayLabel}
      </button>
    </div>
  )
}
