import { CSSProperties, useMemo, useState } from 'react'
import {
  Attraction,
  AttractionCategory,
  attractionCategories,
  attractions,
  Province,
  ProvinceId,
  provinces,
} from '../../data/rwanda'
import { sectorShapes } from '../../maps/rwandaBoundaries'
import RwandaMap from './RwandaMap'
import './geography.css'

export default function Geography() {
  const [province, setProvince] = useState<ProvinceId | 'all'>('all')
  const [district, setDistrict] = useState<string | null>(null)
  const [sector, setSector] = useState<string | null>(null)
  const [category, setCategory] = useState<AttractionCategory | 'all'>('all')

  const activeProvince: Province | undefined = provinces.find((p) => p.id === province)

  const sectors = useMemo(() => {
    if (province === 'all' || !district) return []
    return sectorShapes
      .filter((s) => s.province === province && s.district === district)
      .map((s) => s.name)
  }, [province, district])

  const filtered = useMemo(
    () =>
      attractions.filter(
        (a) =>
          (province === 'all' || a.province === province) &&
          (district === null || a.district === district) &&
          (category === 'all' || a.category === category),
      ),
    [province, district, category],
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

  return (
    <div className="geo-page">
      <header className="geo-hero">
        <div className="geo-hero-text">
          <span className="geo-flag" aria-hidden>
            &#127479;&#127484;
          </span>
          <h1>Geography &mdash; Discover Rwanda</h1>
          <p>
            The Land of a Thousand Hills. Explore Rwanda&rsquo;s five provinces, their districts, and
            the top places to visit &mdash; from mountain gorillas in the north to Big Five safaris in
            the east.
          </p>
        </div>
        <div className="geo-hero-stats">
          <div>
            <span className="stat-num">5</span>
            <span className="stat-cap">Provinces</span>
          </div>
          <div>
            <span className="stat-num">30</span>
            <span className="stat-cap">Districts</span>
          </div>
          <div>
            <span className="stat-num">4</span>
            <span className="stat-cap">National parks</span>
          </div>
        </div>
      </header>

      <section className="geo-provinces">
        <div className="province-tabs">
          <button
            className={`province-tab${province === 'all' ? ' active' : ''}`}
            onClick={() => chooseProvince('all')}
          >
            All provinces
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
              {p.name}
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
                  {p.name.replace(' Province', '')}
                </button>
              ))}
            </div>
            <p className="map-hint">
              {district
                ? `Sectors of ${district}. Tap a sector to highlight it on the real boundary.`
                : province !== 'all'
                  ? 'The province is drawn from its real outline and split into districts. Tap a district to open its sectors.'
                  : 'This is Rwanda’s real outline. Tap a province to highlight it.'}
            </p>
            <p className="map-attribution">
              Province, district, and sector boundaries:{' '}
              <a href="https://www.geoboundaries.org" target="_blank" rel="noreferrer">
                geoBoundaries
              </a>{' '}
              (CC BY 4.0), simplified and kept in the app.
            </p>
          </div>

          {activeProvince ? (
            <div className="province-detail" style={{ borderColor: activeProvince.color }}>
              <div className="province-detail-head">
                <h2 style={{ color: activeProvince.color }}>{activeProvince.name}</h2>
                <span className="province-capital">Capital: {activeProvince.capital}</span>
              </div>
              <p>{activeProvince.about}</p>
              <div className="districts-title">Districts ({activeProvince.districts.length})</div>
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
                    Sectors in {district}
                    {sector ? ` — ${sector} highlighted` : ''} ({sectors.length})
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
              <h2>Rwanda &mdash; Land of a Thousand Hills</h2>
              <p>
                A small, mountainous country in East Africa with five provinces and 30 districts.
                Select a province on the map or from the tabs above to see its districts and top
                places to visit.
              </p>
              <div className="district-chips">
                {provinces.map((p) => (
                  <button
                    key={p.id}
                    className="district-chip clickable"
                    onClick={() => chooseProvince(p.id)}
                  >
                    {p.name.replace(' Province', '')}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="geo-attractions">
        <div className="geo-filters">
          <h2>Tourism highlights</h2>
          <div className="category-filter">
            <button
              className={`cat-btn${category === 'all' ? ' active' : ''}`}
              onClick={() => setCategory('all')}
            >
              All
            </button>
            {attractionCategories.map((c) => (
              <button
                key={c}
                className={`cat-btn${category === c ? ' active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="geo-empty">No attractions match this filter yet.</p>
        ) : (
          <div className="attraction-grid">
            {filtered.map((a) => (
              <AttractionCard key={a.name} attraction={a} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function AttractionCard({ attraction }: { attraction: Attraction }) {
  const prov = provinces.find((p) => p.id === attraction.province)
  return (
    <article className="attraction-card" style={{ '--pc': prov?.color } as CSSProperties}>
      <div className="attraction-top">
        <span className="attraction-cat">{attraction.category}</span>
        <span className="attraction-loc">
          {attraction.district} &middot; {prov?.name}
        </span>
      </div>
      <h3>{attraction.name}</h3>
      <p>{attraction.description}</p>
      <div className="attraction-best">
        <span className="best-label">Best for</span>
        {attraction.bestFor}
      </div>
    </article>
  )
}
