import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  ChemElement,
  ElementCategory,
  elements,
} from '../../data/elements'
import { useI18n } from '../../i18n/LanguageContext'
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
  const labels: Record<ElementCategory, string> = {
    'alkali-metal': t(CATEGORY_LABELS['alkali-metal'], 'Ibyuma bya alkali'),
    'alkaline-earth-metal': t(CATEGORY_LABELS['alkaline-earth-metal'], 'Ibyuma by’isi ya alkali'),
    lanthanoid: t(CATEGORY_LABELS.lanthanoid, 'Lantanoyide'),
    actinoid: t(CATEGORY_LABELS.actinoid, 'Aktinoyide'),
    'transition-metal': t(CATEGORY_LABELS['transition-metal'], 'Ibyuma by’inzibacyuho'),
    'post-transition-metal': t(CATEGORY_LABELS['post-transition-metal'], 'Ibyuma bya nyuma y’inzibacyuho'),
    metalloid: t(CATEGORY_LABELS.metalloid, 'Metaloyide'),
    'other-nonmetal': t(CATEGORY_LABELS['other-nonmetal'], 'Ibitari ibyuma'),
    'noble-gas': t(CATEGORY_LABELS['noble-gas'], 'Gaze nziza'),
    unknown: t(CATEGORY_LABELS.unknown, 'Bitazwi'),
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
