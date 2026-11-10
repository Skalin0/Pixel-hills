import { CSSProperties, useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import {
  Course,
  countEnrollments,
  enroll,
  getCourses,
  getEnrollments,
  isEnrolled,
  unenroll,
} from '../../data/store'
import { fill } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import { subjectColor } from './subjectColor'

export default function StudentDashboard() {
  const { user } = useAuth()
  const { dash: d } = useSurface()
  const [version, setVersion] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const refresh = () => setVersion((v) => v + 1)

  const courses = useMemo(() => getCourses(), [version])
  const enrolledIds = useMemo(
    () => new Set(getEnrollments().filter((e) => e.userId === user!.id).map((e) => e.courseId)),
    [version, user],
  )

  const myCourses = courses.filter((c) => enrolledIds.has(c.id))
  const available = courses.filter((c) => !enrolledIds.has(c.id))

  const toggle = (course: Course) => {
    if (!user || busy) return
    setBusy(true)
    setError(null)
    void (async () => {
      try {
        if (isEnrolled(user.id, course.id)) await unenroll(user.id, course.id)
        else await enroll(user.id, course.id)
        refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not update enrollment.')
      } finally {
        setBusy(false)
      }
    })()
  }

  return (
    <>
      {error && <p className="form-error">{error}</p>}

      <section className="dash-section">
        <h2>{d.myCourses} <span className="count">{myCourses.length}</span></h2>
        {myCourses.length === 0 ? (
          <p className="dash-empty">{d.emptyMine}</p>
        ) : (
          <div className="course-grid">
            {myCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                enrolled
                onToggle={() => toggle(course)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="dash-section">
        <h2>{d.catalog} <span className="count">{available.length}</span></h2>
        {available.length === 0 ? (
          <p className="dash-empty">{d.emptyCatalog}</p>
        ) : (
          <div className="course-grid">
            {available.map((course) => (
              <CourseCard key={course.id} course={course} onToggle={() => toggle(course)} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}

function CourseCard({
  course,
  enrolled,
  onToggle,
}: {
  course: Course
  enrolled?: boolean
  onToggle: () => void
}) {
  const { dash: d } = useSurface()
  return (
    <article
      className="course-card"
      style={{ '--accent': subjectColor[course.subject] } as CSSProperties}
    >
      <div className="course-top">
        <span className="course-subject">{course.subject}</span>
        <span className="course-enrolled-count">{countEnrollments(course.id)} {d.enrolled}</span>
      </div>
      <h3>{course.title}</h3>
      <p className="course-desc">{course.description}</p>
      <p className="course-meta">
        {fill(d.lessonsMeta, { count: course.lessons.length, teacher: course.teacherName })}
      </p>
      <button className={enrolled ? 'course-btn leave' : 'course-btn join'} onClick={onToggle}>
        {enrolled ? d.leave : d.enroll}
      </button>
    </article>
  )
}
