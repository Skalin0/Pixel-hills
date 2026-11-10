import { CSSProperties, FormEvent, useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import {
  addCourse,
  countEnrollments,
  Course,
  deleteCourse,
  getCourses,
  newId,
  Subject,
  SUBJECTS,
} from '../../data/store'
import { subjectColor } from './subjectColor'

export default function TeacherDashboard() {
  const { user } = useAuth()
  const [version, setVersion] = useState(0)
  const refresh = () => setVersion((v) => v + 1)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subject, setSubject] = useState<Subject>('Chemistry')
  const [lessonsText, setLessonsText] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const myCourses = useMemo(
    () => getCourses().filter((c) => c.teacherId === user!.id),
    [version, user],
  )

  const create = (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (!title.trim() || !description.trim()) {
      setNotice('Please add a title and description.')
      return
    }
    const lessons = lessonsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)

    const course: Course = {
      id: newId(),
      title: title.trim(),
      description: description.trim(),
      subject,
      teacherId: user.id,
      teacherName: user.name,
      lessons,
      createdAt: Date.now(),
    }
    addCourse(course)
    setTitle('')
    setDescription('')
    setLessonsText('')
    setSubject('Chemistry')
    setNotice('Course published!')
    refresh()
  }

  const remove = (course: Course) => {
    deleteCourse(course.id)
    refresh()
  }

  return (
    <div className="teacher-layout">
      <section className="dash-section">
        <h2>Create a course</h2>
        <form className="course-form" onSubmit={create}>
          <label className="auth-field">
            <span>Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Intro to Atoms" />
          </label>

          <label className="auth-field">
            <span>Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What will students learn?"
            />
          </label>

          <label className="auth-field">
            <span>Subject</span>
            <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)}>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="auth-field">
            <span>Lessons (one per line)</span>
            <textarea
              value={lessonsText}
              onChange={(e) => setLessonsText(e.target.value)}
              rows={4}
              placeholder={'Lesson 1: ...\nLesson 2: ...'}
            />
          </label>

          {notice && <p className="form-notice">{notice}</p>}

          <button type="submit" className="auth-submit">
            Publish course
          </button>
        </form>
      </section>

      <section className="dash-section">
        <h2>My Courses <span className="count">{myCourses.length}</span></h2>
        {myCourses.length === 0 ? (
          <p className="dash-empty">You haven&rsquo;t published any courses yet.</p>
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
                  <span className="course-enrolled-count">{countEnrollments(course.id)} enrolled</span>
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
                <button className="course-btn leave" onClick={() => remove(course)}>
                  Delete
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
