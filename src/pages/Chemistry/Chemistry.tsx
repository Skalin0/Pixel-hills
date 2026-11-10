import { useState } from 'react'
import { ChemElement, ElementCategory } from '../../data/elements'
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

  const toggleCategory = (cat: ElementCategory) => {
    setActiveCategory((current) => (current === cat ? null : cat))
  }

  const handleSelect = (element: ChemElement) => {
    if (mode === 'explore') {
      setDetailElement(element)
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
          >
            Reaction Lab
          </button>
        </div>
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

        {mode === 'reaction' && (
          <ReactionLab selected={reactionPicks} onClear={() => setReactionPicks([])} />
        )}
      </div>

      {detailElement && (
        <ElementDetail element={detailElement} onClose={() => setDetailElement(null)} />
      )}
    </div>
  )
}
