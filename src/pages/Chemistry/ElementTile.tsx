import { ChemElement } from '../../data/elements'

interface ElementTileProps {
  element: ChemElement
  dimmed: boolean
  selected: boolean
  onSelect: (element: ChemElement) => void
}

export default function ElementTile({ element, dimmed, selected, onSelect }: ElementTileProps) {
  const classes = [
    'element',
    element.category,
    `c${element.column}`,
    `r${element.row}`,
    dimmed ? 'dimmed' : '',
    selected ? 'selected' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      onClick={() => onSelect(element)}
      title={`${element.name} \u2014 click for details`}
    >
      <span className="atomic-number">{element.number}</span>
      <span className="label">
        <span className="symbol">{element.symbol}</span>
        <span className="name">{element.name}</span>
      </span>
      <span className="atomic-mass">{element.mass}</span>
    </button>
  )
}
