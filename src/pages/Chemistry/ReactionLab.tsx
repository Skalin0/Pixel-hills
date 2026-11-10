import { useEffect, useState } from 'react'
import { ChemElement } from '../../data/elements'
import { getReaction } from '../../data/reactions'
import AtomModel from '../../components/AtomModel/AtomModel'
import { logEvent } from '../../study/logEvent'
import { useModuleActivity } from '../../study/useModuleActivity'
import './reaction-lab.css'

interface ReactionLabProps {
  selected: ChemElement[]
  onClear: () => void
}

type Phase = 'idle' | 'approach' | 'combine' | 'done'

export default function ReactionLab({ selected, onClear }: ReactionLabProps) {
  const [a, b] = selected
  const reaction = a && b ? getReaction(a.symbol, b.symbol) : undefined
  const [phase, setPhase] = useState<Phase>('idle')
  useModuleActivity('reaction-lab')

  // Drive the animation whenever a complete, valid pair is selected.
  useEffect(() => {
    if (!a || !b) {
      setPhase('idle')
      return
    }
    if (!reaction) {
      setPhase('idle')
      return
    }
    logEvent('reaction_run', { equation: reaction.equation, pair: `${a.symbol}+${b.symbol}` })
    setPhase('approach')
    const t1 = window.setTimeout(() => setPhase('combine'), 1300)
    const t2 = window.setTimeout(() => setPhase('done'), 2100)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [a, b, reaction])

  const replay = () => {
    if (a && b && reaction) {
      logEvent('reaction_run', { equation: reaction.equation, pair: `${a.symbol}+${b.symbol}` })
    }
    setPhase('approach')
    window.setTimeout(() => setPhase('combine'), 1300)
    window.setTimeout(() => setPhase('done'), 2100)
  }

  return (
    <aside className="reaction-lab">
      <div className="reaction-lab-header">
        <h2>Reaction Lab</h2>
        {selected.length > 0 && (
          <button className="reaction-clear" onClick={onClear}>
            Clear
          </button>
        )}
      </div>

      {selected.length < 2 && (
        <p className="reaction-hint">
          Pick <strong>two elements</strong> from the table to see how they react.
          {selected.length === 1 && (
            <>
              {' '}
              Selected: <strong className={a.category}>{a.name}</strong>. Choose one more.
            </>
          )}
        </p>
      )}

      {a && b && (
        <div className={`reaction-stage phase-${phase}`}>
          <div className={`react-atom react-atom-a ${a.category}`}>
            <AtomModel shells={a.shells} size={120} nucleusLabel={a.symbol} animate={phase !== 'done'} />
            <span className="react-atom-name">{a.name}</span>
          </div>

          <span className="react-plus">+</span>

          <div className={`react-atom react-atom-b ${b.category}`}>
            <AtomModel shells={b.shells} size={120} nucleusLabel={b.symbol} animate={phase !== 'done'} />
            <span className="react-atom-name">{b.name}</span>
          </div>

          {reaction && phase === 'done' && (
            <div className="react-product">
              <span className="react-product-formula">{reaction.productFormula}</span>
            </div>
          )}
        </div>
      )}

      {a && b && reaction && (
        <div className="reaction-result">
          <div className="reaction-equation">{reaction.equation}</div>
          <div className="reaction-meta">
            <span className={`reaction-badge ${reaction.energy}`}>{reaction.energy}</span>
            <strong>{reaction.productName}</strong>
          </div>
          <p className="reaction-desc">{reaction.description}</p>
          <button className="reaction-replay" onClick={replay}>
            &#8635; Replay animation
          </button>
        </div>
      )}

      {a && b && !reaction && (
        <div className="reaction-nodata">
          <p>
            No reaction data yet for <strong className={a.category}>{a.symbol}</strong> +{' '}
            <strong className={b.category}>{b.symbol}</strong>.
          </p>
          <p className="reaction-nodata-sub">
            Try a classic pair like Na + Cl, H + O, or C + O.
          </p>
        </div>
      )}
    </aside>
  )
}
