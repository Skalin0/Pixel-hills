import { formulaParts } from '../../../data/chemistry/formula'

/** A chemical formula with its counts drawn as subscripts, e.g. Al₂(SO₄)₃. */
export default function Formula({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {formulaParts(text).map((part, index) => (part.sub ? <sub key={index}>{part.text}</sub> : <span key={index}>{part.text}</span>))}
    </span>
  )
}
