import { CSSProperties, useMemo, useState } from 'react'
import {
  Lesson,
  LessonLevel,
  LessonTopic,
  Province,
  ProvinceId,
  lessonTopics,
  lessons,
  provinces,
} from '../../data/rwanda'
import { sectorShapes } from '../../maps/rwandaBoundaries'
import { useI18n } from '../../i18n/LanguageContext'
import type { MessageKey } from '../../i18n/locales/en'
import RwandaMap from './RwandaMap'
import TerrainEras from './TerrainEras'
import './geography.css'

const TOPIC_KEY: Record<LessonTopic, MessageKey> = {
  place: 'geo.topic.place',
  relief: 'geo.topic.relief',
  climate: 'geo.topic.climate',
  water: 'geo.topic.water',
  administration: 'geo.topic.administration',
  livelihoods: 'geo.topic.livelihoods',
  ecosystems: 'geo.topic.ecosystems',
}

export default function Geography() {
  const { t, lang } = useI18n()
  const [province, setProvince] = useState<ProvinceId | 'all'>('all')
  const [district, setDistrict] = useState<string | null>(null)
  const [sector, setSector] = useState<string | null>(null)
  const [topic, setTopic] = useState<LessonTopic | 'all'>('all')
  const [level, setLevel] = useState<LessonLevel | 'all'>('all')

  const activeProvince: Province | undefined = provinces.find((p) => p.id === province)

  const sectors = useMemo(() => {
    if (province === 'all' || !district) return []
    return sectorShapes
      .filter((s) => s.province === province && s.district === district)
      .map((s) => s.name)
  }, [province, district])

  const filtered = useMemo(
    () =>
      lessons.filter((lesson) => {
        const placeOk =
          province === 'all' ||
          lesson.province === 'national' ||
          (lesson.province === province && (district === null || lesson.district === null || lesson.district === district))
        return placeOk && (topic === 'all' || lesson.topic === topic) && (level === 'all' || lesson.level === level)
      }),
    [province, district, topic, level],
  )

  const chooseProvince = (id: ProvinceId | 'all') => {
    setProvince(id)
    setDistrict(null)
    setSector(null)
  }

  const chooseDistrict = (name: string) => {
    setSector(null)
    setDistrict((current) => (current === name ? null : name))
  }

  const provinceLabel = (item: Province) => (lang === 'rw' ? item.nameRw : item.name)

  return (
    <div className="geo-page">
      <header className="geo-hero">
        <div className="geo-hero-text">
          <span className="geo-flag" aria-hidden>
            &#127479;&#127484;
          </span>
          <h1>{t('geo.title')}</h1>
          <p>{t('geo.intro')}</p>
        </div>
        <div className="geo-hero-stats">
          <div>
            <span className="stat-num">5</span>
            <span className="stat-cap">{t('geo.provinces')}</span>
          </div>
          <div>
            <span className="stat-num">30</span>
            <span className="stat-cap">{t('geo.districts')}</span>
          </div>
          <div>
            <span className="stat-num">416</span>
            <span className="stat-cap">{t('geo.sectors')}</span>
          </div>
        </div>
      </header>

      <TerrainEras />

      <section className="geo-provinces">
        <div className="province-tabs">
          <button
            className={`province-tab${province === 'all' ? ' active' : ''}`}
            onClick={() => chooseProvince('all')}
          >
            {t('geo.all')}
          </button>
          {provinces.map((p) => (
            <button
              key={p.id}
              className={`province-tab${province === p.id ? ' active' : ''}`}
              style={
                province === p.id
                  ? { background: p.color, borderColor: p.color, color: '#04231d' }
                  : ({ '--pc': p.color } as CSSProperties)
              }
              onClick={() => chooseProvince(p.id)}
            >
              {provinceLabel(p)}
            </button>
          ))}
        </div>

        <div className="province-explorer">
          <div className="map-panel">
            <RwandaMap
              province={province}
              district={district}
              sector={sector}
              onSelectProvince={chooseProvince}
              onSelectDistrict={chooseDistrict}
              onSelectSector={setSector}
            />
            <div className="map-legend">
              {provinces.map((p) => (
                <button
                  key={p.id}
                  className={`legend-item${province === p.id ? ' active' : ''}`}
                  onClick={() => chooseProvince(p.id)}
                >
                  <span className="legend-swatch" style={{ background: p.color }} />
                  {provinceLabel(p).replace(' Province', '').replace('Intara y’', '')}
                </button>
              ))}
            </div>
            <p className="map-hint">
              {district
                ? t('geo.hintSector', { name: district })
                : province !== 'all'
                  ? t('geo.hintDistrict')
                  : t('geo.hintAll')}
            </p>
            <p className="map-attribution">
              {t('geo.bounds')}:{' '}
              <a href="https://www.geoboundaries.org" target="_blank" rel="noreferrer">
                geoBoundaries
              </a>{' '}
              (CC BY 4.0)
            </p>
          </div>

          {activeProvince ? (
            <div className="province-detail" style={{ borderColor: activeProvince.color }}>
              <div className="province-detail-head">
                <h2 style={{ color: activeProvince.color }}>{provinceLabel(activeProvince)}</h2>
                <span className="province-capital">
                  {t('geo.capital')}: {activeProvince.capital}
                </span>
              </div>
              <p>{lang === 'rw' ? activeProvince.aboutRw : activeProvince.about}</p>
              <p className="lesson-task">
                <strong>{t('geo.inClass')}: </strong>
                {lang === 'rw' ? activeProvince.learnRw : activeProvince.learn}
              </p>
              <div className="districts-title">
                {t('geo.districts')} ({activeProvince.districts.length})
              </div>
              <div className="district-chips">
                {activeProvince.districts.map((d) => (
                  <button
                    type="button"
                    key={d}
                    className={`district-chip clickable${district === d ? ' active' : ''}`}
                    aria-pressed={district === d}
                    style={
                      district === d
                        ? { background: activeProvince.color, borderColor: activeProvince.color, color: '#04231d' }
                        : undefined
                    }
                    onClick={() => chooseDistrict(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
              {district ? (
                <>
                  <div className="districts-title sectors-title">
                    {t('geo.sectorsIn')} {district}
                    {sector ? ` — ${sector}` : ''} ({sectors.length})
                  </div>
                  <div className="district-chips sector-chips">
                    {sectors.map((name) => (
                      <button
                        type="button"
                        key={name}
                        className={`district-chip clickable${sector === name ? ' active' : ''}`}
                        aria-pressed={sector === name}
                        style={
                          sector === name
                            ? { background: activeProvince.color, borderColor: activeProvince.color, color: '#04231d' }
                            : undefined
                        }
                        onClick={() => setSector((current) => (current === name ? null : name))}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            <div className="province-detail placeholder">
              <h2>{t('geo.read')}</h2>
              <p>{t('geo.readBody')}</p>
              <div className="district-chips">
                {provinces.map((p) => (
                  <button
                    key={p.id}
                    className="district-chip clickable"
                    onClick={() => chooseProvince(p.id)}
                  >
                    {provinceLabel(p)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="geo-attractions">
        <div className="geo-filters">
          <h2>{t('geo.lessons')}</h2>
          <div className="category-filter">
            <button className={`cat-btn${level === 'all' ? ' active' : ''}`} onClick={() => setLevel('all')}>
              {t('geo.allLevels')}
            </button>
            <button className={`cat-btn${level === 'primary' ? ' active' : ''}`} onClick={() => setLevel('primary')}>
              {t('geo.primary')}
            </button>
            <button
              className={`cat-btn${level === 'secondary' ? ' active' : ''}`}
              onClick={() => setLevel('secondary')}
            >
              {t('geo.secondary')}
            </button>
          </div>
        </div>
        <div className="category-filter topic-filter">
          <button className={`cat-btn${topic === 'all' ? ' active' : ''}`} onClick={() => setTopic('all')}>
            {t('geo.allTopics')}
          </button>
          {lessonTopics.map((item) => (
            <button
              key={item}
              className={`cat-btn${topic === item ? ' active' : ''}`}
              onClick={() => setTopic(item)}
            >
              {t(TOPIC_KEY[item])}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="geo-empty">
            {t('geo.none')}
          </p>
        ) : (
          <div className="attraction-grid">
            {filtered.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)
  const prov = provinces.find((p) => p.id === lesson.province)
  const place =
    lesson.province === 'national'
      ? t('geo.country')
      : `${lesson.district ? `${lesson.district} · ` : ''}${prov ? (lang === 'rw' ? prov.nameRw : prov.name) : ''}`

  return (
    <article className="attraction-card" style={{ '--pc': prov?.color ?? '#5eead4' } as CSSProperties}>
      <div className="attraction-top">
        <span className="attraction-cat">
          {lesson.level === 'primary' ? t('geo.primary') : t('geo.secondary')}
          {' · '}
          {t(TOPIC_KEY[lesson.topic])}
        </span>
        <span className="attraction-loc">{place}</span>
      </div>
      <h3>{lang === 'rw' ? lesson.titleRw : lesson.title}</h3>
      <p>{lang === 'rw' ? lesson.textRw : lesson.text}</p>
      <div className="attraction-best">
        <span className="best-label">{t('geo.check')}</span>
        {lang === 'rw' ? lesson.checkRw : lesson.check}
      </div>
      <button type="button" className="answer-toggle" onClick={() => setOpen((value) => !value)}>
        {open ? t('geo.hide') : t('geo.show')}
      </button>
      {open ? <p className="lesson-answer">{lang === 'rw' ? lesson.answerRw : lesson.answer}</p> : null}
    </article>
  )
}
