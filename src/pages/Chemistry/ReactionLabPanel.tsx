import { useState } from 'react'
import { ReactionSuggestion } from '../../data/compounds'
import { ChemElement, ElementCategory, elementBySymbol } from '../../data/elements'
import PeriodicTable from './PeriodicTable'
import ReactionLab from './ReactionLab'

export default function ReactionLabPanel() {
  const [activeCategory, setActiveCategory] = useState<ElementCategory | null>(null)
  const [reactionPicks, setReactionPicks] = useState<ChemElement[]>([])
  const [compoundPicks, setCompoundPicks] = useState<string[]>([])

  const pickElement = (element: ChemElement) => {
    setCompoundPicks([])
    // Keep up to two picks; a second click on the same element removes it.
    setReactionPicks((picks) => {
      if (picks.some((p) => p.number === element.number)) return picks.filter((p) => p.number !== element.number)
      if (picks.length >= 2) return [picks[1], element]
      return [...picks, element]
    })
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
    <div className="chemistry-layout with-lab">
      <div className="table-wrap">
        <PeriodicTable
          activeCategory={activeCategory}
          onToggleCategory={(category) => setActiveCategory((current) => (current === category ? null : category))}
          selectedNumbers={reactionPicks.map((p) => p.number)}
          onSelectElement={pickElement}
        />
      </div>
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
    </div>
  )
}
