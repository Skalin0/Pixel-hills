import { useState } from 'react'
import { ChemElement, ElementCategory } from '../../data/elements'
import { logEvent } from '../../study/logEvent'
import ElementDetail from './ElementDetail'
import PeriodicTable from './PeriodicTable'

export default function PeriodicExplorer() {
  const [activeCategory, setActiveCategory] = useState<ElementCategory | null>(null)
  const [detailElement, setDetailElement] = useState<ChemElement | null>(null)

  const select = (element: ChemElement) => {
    setDetailElement(element)
    logEvent('element_selected', { symbol: element.symbol, atomicNumber: element.number })
  }

  return (
    <>
      <div className="chemistry-layout">
        <div className="table-wrap">
          <PeriodicTable
            activeCategory={activeCategory}
            onToggleCategory={(category) => setActiveCategory((current) => (current === category ? null : category))}
            selectedNumbers={[]}
            onSelectElement={select}
          />
        </div>
      </div>
      {detailElement && <ElementDetail element={detailElement} onClose={() => setDetailElement(null)} />}
    </>
  )
}
