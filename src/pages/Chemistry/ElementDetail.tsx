import { CATEGORY_LABELS, ChemElement } from '../../data/elements'
import AtomModel from '../../components/AtomModel/AtomModel'
import './element-detail.css'

interface ElementDetailProps {
  element: ChemElement
  onClose: () => void
}

export default function ElementDetail({ element, onClose }: ElementDetailProps) {
  return (
    <div className="detail-backdrop" onClick={onClose}>
      <div
        className={`detail-card ${element.category}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={`${element.name} details`}
      >
        <button className="detail-close" onClick={onClose} aria-label="Close">
          &times;
        </button>

        <div className="detail-visual">
          <AtomModel shells={element.shells} size={240} nucleusLabel={element.symbol} />
        </div>

        <div className="detail-info">
          <span className="detail-category">{CATEGORY_LABELS[element.category]}</span>
          <h2>
            {element.name} <span className="detail-symbol">{element.symbol}</span>
          </h2>

          <div className="detail-stats">
            <div>
              <span className="stat-label">Atomic number</span>
              <span className="stat-value">{element.number}</span>
            </div>
            <div>
              <span className="stat-label">Atomic mass</span>
              <span className="stat-value">{element.mass}</span>
            </div>
            <div>
              <span className="stat-label">Electron shells</span>
              <span className="stat-value">{element.shells.join(', ')}</span>
            </div>
          </div>

          {element.summary && <p className="detail-summary">{element.summary}</p>}
        </div>
      </div>
    </div>
  )
}
