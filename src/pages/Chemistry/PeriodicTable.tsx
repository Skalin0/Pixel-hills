import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  ChemElement,
  ElementCategory,
  elements,
} from '../../data/elements'
import ElementTile from './ElementTile'
import './periodic-table.css'

interface PeriodicTableProps {
  activeCategory: ElementCategory | null
  onToggleCategory: (category: ElementCategory) => void
  selectedNumbers: number[]
  onSelectElement: (element: ChemElement) => void
}

export default function PeriodicTable({
  activeCategory,
  onToggleCategory,
  selectedNumbers,
  onSelectElement,
}: PeriodicTableProps) {
  return (
    <div className="periodic-table">
      <div className="key">
        {CATEGORY_ORDER.map((cat) => {
          const isActive = activeCategory === cat
          const isDimmed = activeCategory !== null && !isActive
          return (
            <button
              key={cat}
              type="button"
              className={`key-label ${cat}${isDimmed ? ' dimmed' : ''}${
                isActive ? ' active' : ''
              }`}
              onClick={() => onToggleCategory(cat)}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          )
        })}
      </div>

      {elements.map((element) => (
        <ElementTile
          key={element.number}
          element={element}
          dimmed={activeCategory !== null && element.category !== activeCategory}
          selected={selectedNumbers.includes(element.number)}
          onSelect={onSelectElement}
        />
      ))}

      {/* Lanthanoid / actinoid placeholders bridging the main table and the two lower rows */}
      <div
        className={`placeholder lanthanoid c3 r6${
          activeCategory && activeCategory !== 'lanthanoid' ? ' dimmed' : ''
        }`}
      >
        <span>57-71</span>
      </div>
      <div
        className={`placeholder actinoid c3 r7${
          activeCategory && activeCategory !== 'actinoid' ? ' dimmed' : ''
        }`}
      >
        <span>89-103</span>
      </div>

      <div className="gap c3 r8" />
    </div>
  )
}
