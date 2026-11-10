import { useEffect, useState } from 'react'
import { useSurface } from '../../i18n/surface'
import { fetchStudyMaterials, type StudyMaterials as Materials } from '../../study/api'
import { useModuleActivity } from '../../study/useModuleActivity'
import './materials.css'

export default function StudyMaterials() {
  useModuleActivity('study-materials')
  const { materials: copy } = useSurface()
  const [materials, setMaterials] = useState<Materials | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchStudyMaterials()
      .then((next) => {
        if (active) setMaterials(next)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'The study materials could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return (
      <div className="materials-page">
        <p className="form-error">{error}</p>
      </div>
    )
  }

  if (!materials) {
    return (
      <div className="materials-page">
        <p className="consent-muted">{copy.loading}</p>
      </div>
    )
  }

  return (
    <div className="materials-page">
      <header className="materials-head">
        <h1>{materials.title}</h1>
        <p>{materials.intro}</p>
      </header>
      {materials.sections.map((section) => (
        <section key={section.id} className="materials-section">
          <h2>{section.title}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.images.map((image) => (
            <figure key={image.src}>
              <img src={image.src} alt={image.alt} />
              <figcaption>{image.alt}</figcaption>
            </figure>
          ))}
        </section>
      ))}
    </div>
  )
}
