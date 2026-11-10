import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChemElement, ElementCategory } from '../../data/elements'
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
  const [blockedNote, setBlockedNote] = useState(false)
  const reactionGate = useModuleGate('reaction-lab')

  const toggleCategory = (cat: ElementCategory) => {
    setActiveCategory((current) => (current === cat ? null : cat))
  }

  const handleSelect = (element: ChemElement) => {
    if (mode === 'explore') {
      setDetailElement(element)
      logEvent('element_selected', { symbol: element.symbol, atomicNumber: element.number })
      return
    }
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
  }

  return (
    <div className="chemistry-page">
      <div className="chemistry-intro">
        <h1>Chemistry</h1>
        <p>
          {mode === 'explore'
            ? 'Click any element to inspect its animated atom. Use the legend to filter by category.'
            : 'Reaction mode: click two elements to combine them and watch the reaction.'}
        </p>
        <div className="mode-switch">
          <button
            className={mode === 'explore' ? 'mode-btn active' : 'mode-btn'}
            onClick={() => switchMode('explore')}
          >
            Explore
          </button>
          <button
            className={mode === 'reaction' ? 'mode-btn active' : 'mode-btn'}
            onClick={() => switchMode('reaction')}
            disabled={reactionGate === 'loading'}
          >
            Reaction Lab
          </button>
        </div>
        {blockedNote && (
          <p>
            The reaction lab is not available for your study group.{' '}
            <Link to="/study-materials">Open the study materials</Link>
            {reactionGate === 'consent' ? ' after you accept the consent form.' : '.'}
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
          <ReactionLab selected={reactionPicks} onClear={() => setReactionPicks([])} />
        )}
      </div>

      {detailElement && (
        <ElementDetail element={detailElement} onClose={() => setDetailElement(null)} />
      )}
    </div>
  )
}
