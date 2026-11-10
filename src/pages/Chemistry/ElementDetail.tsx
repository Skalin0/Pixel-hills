import { ChemElement, ElementCategory } from '../../data/elements'
import { ELEMENT_SUMMARY_RW } from '../../data/elementSummaryRw'
import AtomModel from '../../components/AtomModel/AtomModel'
import { fill } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import { useI18n } from '../../i18n/LanguageContext'
import './element-detail.css'

interface ElementDetailProps {
  element: ChemElement
  onClose: () => void
}

const CATEGORY_KEY: Record<ElementCategory, 'alkali' | 'alkaline' | 'lanthanoid' | 'actinoid' | 'transition' | 'post' | 'metalloid' | 'nonmetal' | 'noble' | 'unknown'> = {
  'alkali-metal': 'alkali',
  'alkaline-earth-metal': 'alkaline',
  lanthanoid: 'lanthanoid',
  actinoid: 'actinoid',
  'transition-metal': 'transition',
  'post-transition-metal': 'post',
  metalloid: 'metalloid',
  'other-nonmetal': 'nonmetal',
  'noble-gas': 'noble',
  unknown: 'unknown',
}

export default function ElementDetail({ element, onClose }: ElementDetailProps) {
  const { lang } = useI18n()
  const { chem } = useSurface()
  const summary = lang === 'rw' ? ELEMENT_SUMMARY_RW[element.symbol] ?? element.summary : element.summary
  return (
    <div className="detail-backdrop" onClick={onClose}>
      <div
        className={`detail-card ${element.category}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={fill(chem.details, { name: element.name })}
      >
        <button className="detail-close" onClick={onClose} aria-label={chem.close}>
          &times;
        </button>

        <div className="detail-visual">
          <AtomModel shells={element.shells} size={240} nucleusLabel={element.symbol} />
        </div>

        <div className="detail-info">
          <span className="detail-category">{chem[CATEGORY_KEY[element.category]]}</span>
          <h2>
            {element.name} <span className="detail-symbol">{element.symbol}</span>
          </h2>

          <div className="detail-stats">
            <div>
              <span className="stat-label">{chem.atomicNumber}</span>
              <span className="stat-value">{element.number}</span>
            </div>
            <div>
              <span className="stat-label">{chem.atomicMass}</span>
              <span className="stat-value">{element.mass}</span>
            </div>
            <div>
              <span className="stat-label">{chem.shells}</span>
              <span className="stat-value">{element.shells.join(', ')}</span>
            </div>
          </div>

          {summary && <p className="detail-summary">{summary}</p>}
        </div>
      </div>
    </div>
  )
}
