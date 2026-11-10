import {
  CATEGORY_ORDER,
  ChemElement,
  ElementCategory,
  elements,
} from '../../data/elements'
import { useI18n } from '../../i18n/LanguageContext'
import type { MessageKey } from '../../i18n/locales/en'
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
  const { t } = useI18n()
  const labelKey: Record<ElementCategory, MessageKey> = {
    'alkali-metal': 'chem.alkali',
    'alkaline-earth-metal': 'chem.alkaline',
    lanthanoid: 'chem.lanthanoid',
    actinoid: 'chem.actinoid',
    'transition-metal': 'chem.transition',
    'post-transition-metal': 'chem.post',
    metalloid: 'chem.metalloid',
    'other-nonmetal': 'chem.nonmetal',
    'noble-gas': 'chem.noble',
    unknown: 'chem.unknown',
  }
  const labels: Record<ElementCategory, string> = {
    'alkali-metal': t(labelKey['alkali-metal']),
    'alkaline-earth-metal': t(labelKey['alkaline-earth-metal']),
    lanthanoid: t(labelKey.lanthanoid),
    actinoid: t(labelKey.actinoid),
    'transition-metal': t(labelKey['transition-metal']),
    'post-transition-metal': t(labelKey['post-transition-metal']),
    metalloid: t(labelKey.metalloid),
    'other-nonmetal': t(labelKey['other-nonmetal']),
    'noble-gas': t(labelKey['noble-gas']),
    unknown: t(labelKey.unknown),
  }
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
              {labels[cat]}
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
