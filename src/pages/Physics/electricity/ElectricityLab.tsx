import { useState } from 'react'
import { applianceKwh, residentialBill } from '../../../data/physics/electricity'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import TryThis from '../../Chemistry/shared/TryThis'
import { formatFrw, formatSmart } from '../shared/format'
import '../labs.css'

interface Appliance {
  id: keyof typeof NAMES.en
  watts: number
  count: number
  hours: number
}

const NAMES = {
  en: {
    led: 'LED bulb',
    phone: 'Phone charger',
    radio: 'Radio',
    fridge: 'Fridge, average',
    iron: 'Iron',
    kettle: 'Kettle',
  },
  rw: {
    led: 'Itara rya LED',
    phone: 'Umushariza wa telefoni',
    radio: 'Radiyo',
    fridge: 'Firigo, impuzandengo',
    iron: 'Ifiriti',
    kettle: 'Iketili',
  },
}

const START: Appliance[] = [
  { id: 'led', watts: 9, count: 3, hours: 5 },
  { id: 'phone', watts: 5, count: 1, hours: 2 },
  { id: 'radio', watts: 10, count: 1, hours: 3 },
  { id: 'fridge', watts: 120, count: 1, hours: 8 },
  { id: 'iron', watts: 1000, count: 1, hours: 0.5 },
  { id: 'kettle', watts: 1500, count: 1, hours: 0.2 },
]

const en = {
  title: 'A month of electricity',
  lead: 'Add up what a home might run, then price it with the residential bands. These wattages are typical classroom examples, not a reading from a meter.',
  tariff:
    'RURA residential prices from 1 October 2025, before VAT. The first 20 kWh cost 89 Frw each, the next 30 kWh cost 310, and everything above 50 kWh costs 369.',
  grid: 'The whole national grid was about 406 MW in the year ending June 2024. This page is one household.',
  count: 'How many',
  hours: 'Hours a day',
  days: 'Counted over 30 days.',
  month: 'Energy this month',
  bill: 'Bill before VAT',
  empty: 'Set the hours above zero to see a bill.',
  q: 'The first 20 kWh are much cheaper than the 21st. Why does leaving a kettle on matter more than an LED bulb?',
  a: 'A 1,500 W kettle uses 1.5 kWh in one hour. Three 9 W bulbs, five hours a day, use about 0.14 kWh in a day. Once the month has passed 20 kWh, extra units are priced at 310 or 369 Frw instead of 89.',
}
const rw: typeof en = {
  title: 'Ukwezi kw’amashanyarazi',
  lead: 'Gereranya ibyo urugo rushobora gukoresha, ukabisuzume ibiciro by’ingo. Aya mawat ni ingero zo mu ishuri, si ibipimo bya metero.',
  tariff:
    'Ibiciro by’ingo bya RURA kuva ku ya 1 Ukwakira 2025, utarimo TVA. kWh 20 za mbere ni 89 Frw buri imwe, kWh 30 zikurikira ni 310, ikirenze kWh 50 ni 369.',
  grid: 'Umuyoboro w’igihugu wose wari hafi 406 MW mu mwaka warangiye muri Kamena 2024. Uru rupapuro ni urugo rumwe.',
  count: 'Zingahe',
  hours: 'Amasaha ku munsi',
  days: 'Bibazwe mu minsi 30.',
  month: 'Ingufu z’uku kwezi',
  bill: 'Inyemezabuguzi itarimo TVA',
  empty: 'Shyira amasaha hejuru ya zeru kugira ngo ubone inyemezabuguzi.',
  q: 'kWh 20 za mbere ni nke cyane kurusha iya 21. Kuki gusiga iketili ikora bikabije kurusha itara rya LED?',
  a: 'Iketili ya W 1,500 ikoresha kWh 1.5 mu isaha imwe. Itara 3 rya W 9, amasaha 5 ku munsi, akoresha hafi kWh 0.14 ku munsi. Ukwezi kurenze kWh 20, andi kWh zishyurwa 310 cyangwa 369 Frw aho 89 yari.',
}

export default function ElectricityLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [rows, setRows] = useState(START)
  const names = NAMES[lang]
  const total = rows.reduce((sum, row) => sum + applianceKwh(row.watts, row.count, row.hours, 30), 0)
  const bill = residentialBill(total)

  const update = (id: Appliance['id'], patch: Partial<Appliance>) => {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  return (
    <div>
      <div className="bench">
        <section className="bench-card">
          <h2>{c.title}</h2>
          <p className="quiet">{c.lead}</p>
          <p className="quiet">{c.days}</p>
          {rows.map((row) => (
            <div key={row.id} className="appliance">
              <strong>
                {names[row.id]} · {row.watts} W
              </strong>
              <span>{formatSmart(applianceKwh(row.watts, row.count, row.hours, 30))} kWh</span>
              <label className="field">
                {c.count}
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={row.count}
                  onChange={(event) => update(row.id, { count: Math.max(0, Math.min(12, Number(event.target.value) || 0)) })}
                />
              </label>
              <label className="field">
                {c.hours}: {formatSmart(row.hours)}
                <input type="range" min={0} max={24} step={0.1} value={row.hours} onChange={(event) => update(row.id, { hours: Number(event.target.value) })} />
              </label>
            </div>
          ))}
        </section>
        <aside className="bench-side">
          <p className="quiet">{c.tariff}</p>
          <ul className="stats">
            <li>
              <span>{c.month}</span>
              <strong>{formatSmart(total)} kWh</strong>
            </li>
            <li>
              <span>{c.bill}</span>
              <strong>{total <= 0 ? c.empty : formatFrw(bill.totalFrancs)}</strong>
            </li>
          </ul>
          {bill.slices.length > 0 && (
            <ul className="stats" style={{ marginTop: 12 }}>
              {bill.slices.map((slice) => (
                <li key={slice.francsPerKwh}>
                  <span>
                    {formatSmart(slice.kwh)} kWh · {slice.francsPerKwh} Frw
                  </span>
                  <strong>{formatFrw(slice.francs)}</strong>
                </li>
              ))}
            </ul>
          )}
          <p className="quiet" style={{ marginTop: 12 }}>
            {c.grid}
          </p>
        </aside>
      </div>
      <TryThis items={[{ question: c.q, answer: c.a }]} />
    </div>
  )
}
