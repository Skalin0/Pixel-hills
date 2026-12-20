import { CSSProperties, FormEvent, useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import {
  addCourse,
  countEnrollments,
  Course,
  deleteCourse,
  getCourses,
  Subject,
  SUBJECTS,
} from '../../data/store'
import { useSurface } from '../../i18n/surface'
import { HoldButton } from '../../components/motion/HoldButton'
import { ProgressButton } from '../../components/motion/ProgressButton'
import { subjectColor } from './subjectColor'

export default function TeacherDashboard() {
  const { user } = useAuth()
  const { dash: d } = useSurface()
  const [version, setVersion] = useState(0)
  const refresh = () => setVersion((v) => v + 1)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subject, setSubject] = useState<Subject>('Chemistry')
  const [lessonsText, setLessonsText] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const myCourses = useMemo(
    () => getCourses().filter((c) => c.teacherId === user!.id),
    [version, user],
  )

  const create = (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (!title.trim() || !description.trim()) {
      setNotice(null)
      setError(d.needText)
      return
    }
    const lessons = lessonsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)

    setBusy(true)
    setError(null)
    setNotice(null)
    void (async () => {
      try {
        await addCourse({
          title: title.trim(),
          description: description.trim(),
          subject,
          lessons,
        })
        setTitle('')
        setDescription('')
        setLessonsText('')
        setSubject('Chemistry')
        setNotice(d.published)
        refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : d.publishFail)
      } finally {
        setBusy(false)
      }
    })()
  }

  const remove = (course: Course) => {
    if (busy) return
    setBusy(true)
    setError(null)
    void (async () => {
      try {
        await deleteCourse(course.id)
        refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : d.deleteFail)
      } finally {
        setBusy(false)
      }
    })()
  }

  return (
    <div className="teacher-layout">
      <section className="dash-section">
        <h2>{d.create}</h2>
        <form className="course-form" onSubmit={create}>
          <label className="auth-field">
            <span>{d.title}</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Intro to Atoms" />
          </label>

          <label className="auth-field">
            <span>{d.description}</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder={d.learnPlaceholder}
            />
          </label>

          <label className="auth-field">
            <span>{d.subject}</span>
            <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)}>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="auth-field">
            <span>{d.lessons}</span>
            <textarea
              value={lessonsText}
              onChange={(e) => setLessonsText(e.target.value)}
              rows={4}
              placeholder={d.lessonPlaceholder}
            />
          </label>

          {notice && <p className="form-notice">{notice}</p>}
          {error && <p className="form-error">{error}</p>}

          <ProgressButton type="submit" className="auth-submit" busy={busy}>
            {d.publish}
          </ProgressButton>
        </form>
      </section>

      <section className="dash-section">
        <h2>{d.myCourses} <span className="count">{myCourses.length}</span></h2>
        {myCourses.length === 0 ? (
          <p className="dash-empty">{d.noneYet}</p>
        ) : (
          <div className="course-grid">
            {myCourses.map((course) => (
              <article
                key={course.id}
                className="course-card"
                style={{ '--accent': subjectColor[course.subject] } as CSSProperties}
              >
                <div className="course-top">
                  <span className="course-subject">{course.subject}</span>
                  <span className="course-enrolled-count">{countEnrollments(course.id)} {d.enrolled}</span>
                </div>
                <h3>{course.title}</h3>
                <p className="course-desc">{course.description}</p>
                {course.lessons.length > 0 && (
                  <ul className="lesson-list">
                    {course.lessons.map((lesson, i) => (
                      <li key={i}>{lesson}</li>
                    ))}
                  </ul>
                )}
                <HoldButton
                  className="course-btn leave"
                  holdLabel={d.holdDelete}
                  disabled={busy}
                  onConfirm={() => remove(course)}
                >
                  {d.delete}
                </HoldButton>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
