import { useState } from 'react'
import { fieldSign, relativeField } from '../../../data/physics/magnet'
import { useCopy } from '../../../i18n/copy'
import { formatSmart } from '../shared/format'
import TryThis from '../../Chemistry/shared/TryThis'
import '../labs.css'

const en = {
  title: 'Magnetism and a coil',
  lead: 'A bar magnet has a north pole and a south pole. An electromagnet is a coil of wire. More turns or more current make a stronger field, and an iron core makes this sketch 20 times stronger. The number is relative, not a measurement in tesla.',
  turns: 'Turns of wire',
  current: 'Current',
  core: 'Iron core inside the coil',
  strength: 'Relative strength',
  none: 'No field. The current is zero.',
  north: 'North is on the right.',
  south: 'North is on the left. The current was reversed.',
  q: 'The coil has 20 turns and 1 A, with no core. What changes when the iron core is added, and what does not?',
  a: 'The relative strength goes from 20 to 400. The poles do not swap. Only reversing the current swaps north and south.',
  setup: 'Set 20 turns and 1 A',
}
const rw: typeof en = {
  title: 'Umuyagankuba n’ikorerwa',
  lead: 'Umuyagankuba ufite ijanisha ry’amajyaruguru n’iryo y’amajyepfo. Elektromagineti ni ikorerwa ry’umugozi. Ibipfuko byinshi cyangwa amashanyarazi menshi bikora umuyagankuba ukomeye, kandi umugogo w’icyuma ukora iki gishushanyo incuro 20. Umubare ni uwogereranya, si tesila.',
  turns: 'Ibipfuko by’umugozi',
  current: 'Amashanyarazi',
  core: 'Umugogo w’icyuma mu korerwa',
  strength: 'Imbaraga zo kugereranya',
  none: 'Nta muyagankuba. Amashanyarazi ari zeru.',
  north: 'Amajyaruguru ari iburyo.',
  south: 'Amajyaruguru ari ibumoso. Amashanyarazi yahindutse.',
  q: 'Ikorerwa gifite ibipfuko 20 na A 1, nta mugogo. Ni iki gihinduka iyo umugogo w’icyuma wongewe, kandi ni iki kitahinduka?',
  a: 'Imbaraga zo kugereranya ziva kuri 20 zikagera kuri 400. Ijanisha ntirihinduka. Guhindura amashanyarazi gusa ni ko guhindura amajyaruguru n’amajyepfo.',
  setup: 'Shyira ibipfuko 20 na A 1',
}

export default function MagnetLab() {
  const c = useCopy({ en, rw })
  const [turns, setTurns] = useState(20)
  const [current, setCurrent] = useState(1)
  const [core, setCore] = useState(false)
  const strength = relativeField(turns, current, core)
  const sign = fieldSign(current)
  const cap = Math.max(1, 100 * 5 * 20)
  const percent = strength <= 0 ? 0 : Math.min(100, (Math.log10(strength + 1) / Math.log10(cap + 1)) * 100)
  const pole = sign > 0 ? c.north : sign < 0 ? c.south : c.none

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <svg className="chart" viewBox="0 0 360 200" role="img" aria-label={pole}>
            <text x="16" y="22" fill="#d5deea" fontSize="13">
              N
            </text>
            <rect x="28" y="28" width="70" height="28" fill="#d44545" />
            <rect x="98" y="28" width="70" height="28" fill="#3d6fd0" />
            <text x="176" y="48" fill="#d5deea" fontSize="13">
              S
            </text>
            <path d="M40 28 C40 8, 156 8, 156 28" fill="none" stroke="#9aa6b6" />
            <path d="M40 56 C40 76, 156 76, 156 56" fill="none" stroke="#9aa6b6" />
            <rect x="70" y="130" width="180" height="16" fill={core ? '#b7c0cc' : 'transparent'} stroke="#b7c0cc" />
            {Array.from({ length: 8 }, (_, index) => (
              <ellipse key={index} cx={86 + index * 22} cy={138} rx="11" ry="18" fill="none" stroke="#4cddf3" strokeWidth="2" />
            ))}
            <text x="40" y="144" fill="#ff8b8b" fontSize="14">
              {sign === 0 ? '' : sign > 0 ? 'S' : 'N'}
            </text>
            <text x="300" y="144" fill="#ff8b8b" fontSize="14">
              {sign === 0 ? '' : sign > 0 ? 'N' : 'S'}
            </text>
          </svg>
          <p>{pole}</p>
          <p>
            {c.strength}: <strong>{formatSmart(strength)}</strong>
          </p>
          <div className="meter" aria-hidden="true">
            <i style={{ width: `${percent}%` }} />
          </div>
        </section>
        <aside className="bench-side">
          <label className="field">
            {c.turns}: {turns}
            <input type="range" min={1} max={100} step={1} value={turns} onChange={(event) => setTurns(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.current}: {formatSmart(current)} A
            <input type="range" min={-5} max={5} step={0.1} value={current} onChange={(event) => setCurrent(Number(event.target.value))} />
          </label>
          <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <input type="checkbox" checked={core} onChange={(event) => setCore(event.target.checked)} />
            {c.core}
          </label>
        </aside>
      </div>
      <TryThis
        items={[
          {
            question: c.q,
            answer: c.a,
            action: {
              label: c.setup,
              run: () => {
                setTurns(20)
                setCurrent(1)
                setCore(false)
              },
            },
          },
        ]}
      />
    </div>
  )
}
