import { useState } from 'react'
import { electricalEnergyJoules, heatToWarmWater, kettleEfficiency, kineticEnergy, potentialEnergy, speedAfterFall } from '../../../data/physics/energy'
import { G_EARTH } from '../../../data/physics/worlds'
import { useCopy } from '../../../i18n/copy'
import { formatSmart } from '../shared/format'
import TryThis from '../../Chemistry/shared/TryThis'
import '../labs.css'

const en = {
  title: 'Energy changes form',
  lead: 'A falling ball keeps the same total. Potential energy becomes kinetic energy. Nothing is destroyed, and this sketch loses none to the air.',
  drop: 'Release height',
  now: 'Height now',
  mass: 'Mass',
  potential: 'Potential',
  kinetic: 'Kinetic',
  total: 'Total',
  speed: 'Speed',
  kettle: 'A kettle is a different change',
  kettleLead: 'Electrical energy becomes heat in the water. If the kettle has not run long enough, the heat needed is still larger than the energy supplied.',
  water: 'Water',
  rise: 'Temperature rise',
  power: 'Kettle power',
  minutes: 'Minutes on',
  supplied: 'Electrical energy',
  needed: 'Heat needed',
  efficiency: 'Share that became heat',
  short: 'Not enough yet',
  changes: 'Other changes you already know',
  torch: 'Torch: chemical energy in the cell becomes electrical energy, then light and heat.',
  falls: 'A waterfall generator: gravitational energy becomes kinetic energy, then electrical energy.',
  run: 'A person running: chemical energy from food becomes kinetic energy and heat.',
  q: 'The ball is released from 5 m and is now at 2 m. Which store is growing?',
  a: 'Kinetic energy. The lost height is 3 m, so the potential energy that disappeared is now motion. The two still add up to the energy the ball had at 5 m.',
  setup: 'Set 5 m down to 2 m',
}
const rw: typeof en = {
  title: 'Ingufu zihindura ishusho',
  lead: 'Umupira ugwa uguma ufite igiteranyo kimwe. Ingufu z’uburebure ziba ingufu z’umuvuduko. Nta kiburirwa, kandi iki gishushanyo ntikibura ku muyaga.',
  drop: 'Uburebure bwo gutangira',
  now: 'Uburebure ubu',
  mass: 'Masa',
  potential: 'Iy’uburebure',
  kinetic: 'Iy’umuvuduko',
  total: 'Igiteranyo',
  speed: 'Umuvuduko',
  kettle: 'Iketili ni ihinduka ritandukanye',
  kettleLead: 'Ingufu z’amashanyarazi ziba ubushyuhe mu mazi. Niba iketili itarakora igihe gihagije, ubushyuhe bukenewe buracyaruta ingufu zatanzwe.',
  water: 'Amazi',
  rise: 'Izamuka ry’ubushyuhe',
  power: 'Imbaraga z’iketili',
  minutes: 'Iminota ikora',
  supplied: 'Ingufu z’amashanyarazi',
  needed: 'Ubushyuhe bukenewe',
  efficiency: 'Igice cyabaye ubushyuhe',
  short: 'Ntibirahagije',
  changes: 'Izindi mpinduka uzi',
  torch: 'Itara: ingufu z’ikimera mu seli ziba ingufu z’amashanyarazi, hanyuma urumuri n’ubushyuhe.',
  falls: 'Motere y’isumo: ingufu z’uburebure ziba ingufu z’umuvuduko, hanyuma ingufu z’amashanyarazi.',
  run: 'Umuntu wiruka: ingufu z’ikimera zivuye mu biryo ziba ingufu z’umuvuduko n’ubushyuhe.',
  q: 'Umupira uvuye kuri 5 m, ubu uri kuri 2 m. Ni iyihe yiyongera?',
  a: 'Ingufu z’umuvuduko. Uburebure bwabuze ni 3 m, bityo ingufu z’uburebure zabaye umuvuduko. Zombi zikomeza kungana n’ingufu umupira wari ufite kuri 5 m.',
  setup: 'Shyira 5 m zikamanuka kuri 2 m',
}

export default function EnergyLab() {
  const c = useCopy({ en, rw })
  const [mass, setMass] = useState(2)
  const [drop, setDrop] = useState(5)
  const [height, setHeight] = useState(2)
  const [water, setWater] = useState(1)
  const [rise, setRise] = useState(80)
  const [watts, setWatts] = useState(1500)
  const [minutes, setMinutes] = useState(4)
  const potential = potentialEnergy(mass, G_EARTH, height)
  const speed = speedAfterFall(G_EARTH, drop, height)
  const kinetic = kineticEnergy(mass, speed)
  const total = potential + kinetic
  const heat = heatToWarmWater(water, rise)
  const electrical = electricalEnergyJoules(watts, minutes * 60)
  const share = kettleEfficiency(heat, electrical)
  const y = 36 + (1 - height / drop) * 120

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <label className="field">
            {c.mass}: {formatSmart(mass)} kg
            <input type="range" min={0.5} max={5} step={0.1} value={mass} onChange={(event) => setMass(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.drop}: {formatSmart(drop)} m
            <input
              type="range"
              min={1}
              max={8}
              step={0.1}
              value={drop}
              onChange={(event) => {
                const next = Number(event.target.value)
                setDrop(next)
                setHeight((current) => Math.min(current, next))
              }}
            />
          </label>
          <label className="field">
            {c.now}: {formatSmart(height)} m
            <input type="range" min={0} max={drop} step={0.1} value={height} onChange={(event) => setHeight(Number(event.target.value))} />
          </label>
          <svg className="chart" viewBox="0 0 220 180" aria-hidden="true">
            <line x1="40" y1="160" x2="180" y2="160" stroke="#9aa6b6" />
            <circle cx="110" cy={y} r="12" fill="#4cddf3" />
          </svg>
          <div className="bars" aria-hidden="true">
            <div>
              <i style={{ height: `${total > 0 ? (potential / total) * 100 : 0}%`, background: '#ecbe59' }} />
              <span>PE</span>
            </div>
            <div>
              <i style={{ height: `${total > 0 ? (kinetic / total) * 100 : 0}%`, background: '#4cddf3' }} />
              <span>KE</span>
            </div>
          </div>
        </section>
        <aside className="bench-side">
          <ul className="stats">
            <li>
              <span>{c.potential}</span>
              <strong>{formatSmart(potential)} J</strong>
            </li>
            <li>
              <span>{c.kinetic}</span>
              <strong>{formatSmart(kinetic)} J</strong>
            </li>
            <li>
              <span>{c.total}</span>
              <strong>{formatSmart(total)} J</strong>
            </li>
            <li>
              <span>{c.speed}</span>
              <strong>{formatSmart(speed)} m/s</strong>
            </li>
          </ul>
          <h3 style={{ marginTop: 18 }}>{c.kettle}</h3>
          <p className="quiet">{c.kettleLead}</p>
          <label className="field">
            {c.water}: {formatSmart(water)} kg
            <input type="range" min={0.5} max={2} step={0.1} value={water} onChange={(event) => setWater(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.rise}: {formatSmart(rise)} °C
            <input type="range" min={10} max={80} step={1} value={rise} onChange={(event) => setRise(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.power}: {formatSmart(watts)} W
            <input type="range" min={500} max={2200} step={100} value={watts} onChange={(event) => setWatts(Number(event.target.value))} />
          </label>
          <label className="field">
            {c.minutes}: {formatSmart(minutes)}
            <input type="range" min={1} max={10} step={0.5} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} />
          </label>
          <ul className="stats">
            <li>
              <span>{c.needed}</span>
              <strong>{formatSmart(heat)} J</strong>
            </li>
            <li>
              <span>{c.supplied}</span>
              <strong>{formatSmart(electrical)} J</strong>
            </li>
            <li>
              <span>{c.efficiency}</span>
              <strong>{share === null ? '—' : share > 1 ? c.short : `${formatSmart(share * 100)}%`}</strong>
            </li>
          </ul>
        </aside>
      </div>
      <section className="bench-card" style={{ marginTop: 16 }}>
        <h2>{c.changes}</h2>
        <p>{c.torch}</p>
        <p>{c.falls}</p>
        <p>{c.run}</p>
      </section>
      <TryThis
        items={[
          {
            question: c.q,
            answer: c.a,
            action: {
              label: c.setup,
              run: () => {
                setMass(2)
                setDrop(5)
                setHeight(2)
              },
            },
          },
        ]}
      />
    </div>
  )
}
