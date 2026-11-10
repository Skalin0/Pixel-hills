import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChemElement, ElementCategory, elementBySymbol } from '../../data/elements'
import { ReactionSuggestion } from '../../data/compounds'
import { useI18n } from '../../i18n/LanguageContext'
import { logEvent } from '../../study/logEvent'
import { useModuleGate } from '../../study/ModuleGate'
import PeriodicTable from './PeriodicTable'
import ElementDetail from './ElementDetail'
import ReactionLab from './ReactionLab'
import './chemistry.css'

type Mode = 'explore' | 'reaction'

export default function Chemistry() {
  const [mode, setMode] = useState<Mode>('explore')
  const [activeCategory, setActiveCategory] = useState<ElementCategory | null>(null)
  const [detailElement, setDetailElement] = useState<ChemElement | null>(null)
  const [reactionPicks, setReactionPicks] = useState<ChemElement[]>([])
  const [compoundPicks, setCompoundPicks] = useState<string[]>([])
  const [blockedNote, setBlockedNote] = useState(false)
  const reactionGate = useModuleGate('reaction-lab')
  const { t } = useI18n()

  const toggleCategory = (cat: ElementCategory) => {
    setActiveCategory((current) => (current === cat ? null : cat))
  }

  const handleSelect = (element: ChemElement) => {
    if (mode === 'explore') {
      setDetailElement(element)
      logEvent('element_selected', { symbol: element.symbol, atomicNumber: element.number })
      return
    }
    setCompoundPicks([])
    // Reaction mode: keep up to two picks, toggle off if re-clicked.
    setReactionPicks((picks) => {
      if (picks.some((p) => p.number === element.number)) {
        return picks.filter((p) => p.number !== element.number)
      }
      if (picks.length >= 2) return [picks[1], element]
      return [...picks, element]
    })
  }

  const switchMode = (next: Mode) => {
    if (next === 'reaction' && (reactionGate === 'control' || reactionGate === 'consent' || reactionGate === 'error')) {
      setMode('explore')
      setBlockedNote(true)
      setReactionPicks([])
      return
    }
    setBlockedNote(false)
    setMode(next)
    setDetailElement(null)
    setReactionPicks([])
    setCompoundPicks([])
  }

  const applySuggestion = (suggestion: ReactionSuggestion) => {
    if (suggestion.kind === 'elements') {
      const picks = suggestion.reactants
        .map((symbol) => elementBySymbol[symbol])
        .filter((element): element is ChemElement => element !== undefined)
      setCompoundPicks([])
      setReactionPicks(picks)
      return
    }
    setReactionPicks([])
    setCompoundPicks([...suggestion.reactants])
  }

  const toggleCompound = (formula: string) => {
    setReactionPicks([])
    setCompoundPicks((current) => {
      if (current.includes(formula)) return current.filter((item) => item !== formula)
      if (current.length >= 2) return [current[1], formula]
      return [...current, formula]
    })
  }

  return (
    <div className="chemistry-page">
      <div className="chemistry-intro">
        <h1>{t('Chemistry', 'Kimiyu')}</h1>
        <p>
          {mode === 'explore'
            ? t(
                'Click any element to inspect its animated atom. Use the legend to filter by category.',
                'Kanda ku kinyabutabire icyo ari cyo cyose urebe atome yaryo. Koresha ibimenyetso kugira ngo ushake icyiciro.',
              )
            : t(
                'The table stays on top. Under it, open a suggested reaction or combine two compounds such as H2SO4.',
                'Imbonerahamwe iguma hejuru. Hasi yayo, fungura imihurire isaba cyangwa uhuze ibivanze bibiri nk’urugero H2SO4.',
              )}
        </p>
        <div className="mode-switch">
          <button
            className={mode === 'explore' ? 'mode-btn active' : 'mode-btn'}
            onClick={() => switchMode('explore')}
          >
            {t('Explore', 'Sura')}
          </button>
          <button
            className={mode === 'reaction' ? 'mode-btn active' : 'mode-btn'}
            onClick={() => switchMode('reaction')}
            disabled={reactionGate === 'loading'}
          >
            {t('Reaction Lab', 'Laboratwari y’imihurire')}
          </button>
        </div>
        {blockedNote && (
          <p>
            {t(
              'The reaction lab is not available for your study group.',
              'Laboratwari y’imihurire ntiboneka ku itsinda ryawe ry’ubushakashatsi.',
            )}{' '}
            <Link to="/study-materials">{t('Open the study materials', 'Fungura ibikoresho by’isomo')}</Link>
            {reactionGate === 'consent'
              ? t(' after you accept the consent form.', ' nyuma yo kwemera urupapuro rw’ubwumvikane.')
              : '.'}
          </p>
        )}
      </div>

      <div className={`chemistry-layout ${mode === 'reaction' ? 'with-lab' : ''}`}>
        <div className="table-wrap">
          <PeriodicTable
            activeCategory={activeCategory}
            onToggleCategory={toggleCategory}
            selectedNumbers={mode === 'reaction' ? reactionPicks.map((p) => p.number) : []}
            onSelectElement={handleSelect}
          />
        </div>

        {mode === 'reaction' && reactionGate === 'allowed' && (
          <ReactionLab
            selected={reactionPicks}
            compoundFormulas={compoundPicks}
            onClear={() => {
              setReactionPicks([])
              setCompoundPicks([])
            }}
            onSuggest={applySuggestion}
            onToggleCompound={toggleCompound}
          />
        )}
      </div>

      {detailElement && (
        <ElementDetail element={detailElement} onClose={() => setDetailElement(null)} />
      )}
    </div>
  )
}
