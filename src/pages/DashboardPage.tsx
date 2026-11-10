import { useState, type ReactNode } from "react"
import { PageIntro, PageWrap } from "@/components/PageIntro.tsx"
import { Badge } from "@/components/ui/badge.tsx"
import { Button } from "@/components/ui/button.tsx"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog.tsx"
import { Input } from "@/components/ui/input.tsx"
import { Label } from "@/components/ui/label.tsx"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.tsx"
import { Textarea } from "@/components/ui/textarea.tsx"
import {
  deleteCourse,
  enroll,
  enrollmentCount,
  isEnrolled,
  enterDemo,
  login,
  logout,
  publishCourse,
  resetDemo,
  signup,
  unenroll,
  useLabStore,
  type Role,
  type Subject,
} from "@/data/store.ts"
import { usePageTitle } from "@/lib/title.ts"

const SUBJECTS: Subject[] = ["Chemistry", "Biology", "Physics", "Geography"]

export function DashboardPage() {
  usePageTitle("Dashboard")
  const { user, courses, mine } = useLabStore()
  const [subject, setSubject] = useState<Subject | "All">("All")
  const [notice, setNotice] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const visible = courses.filter((course) => subject === "All" || course.subject === subject)
  const teaching = user?.role === "teacher" ? courses.filter((course) => course.teacherId === user.id) : []

  return (
    <PageWrap>
      <PageIntro kicker="Dashboard" title={user ? `Hello, ${user.name.split(" ")[0]}.` : "Sign in on this browser."}>
        Accounts and courses stay in this browser. A password you create is stored only as a salted hash. Open the
        seeded teacher or student with the buttons, or create your own account.
      </PageIntro>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {user ? (
          <>
            <Badge>{user.role}</Badge>
            <span className="text-sm text-muted">{user.email}</span>
            <Button variant="outline" size="sm" onClick={() => logout()}>
              Sign out
            </Button>
          </>
        ) : (
          <div className="flex w-full flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  const result = enterDemo("teacher")
                  setNotice(result.ok ? "Opened the demo teacher." : result.message)
                }}
              >
                Enter as demo teacher
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const result = enterDemo("student")
                  setNotice(result.ok ? "Opened the demo student." : result.message)
                }}
              >
                Enter as demo student
              </Button>
            </div>
            <AuthPanel onDone={(message) => setNotice(message)} />
          </div>
        )}
      </div>
      {notice ? (
        <p className="mt-4 rounded-xl bg-sand px-4 py-3 text-sm" role="status">
          {notice}
        </p>
      ) : null}

      {user?.role === "teacher" ? (
        <TeacherForm
          onPublished={() => setNotice("Course published on this browser.")}
          onError={(message) => setNotice(message)}
        />
      ) : null}

      {user?.role === "student" ? (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-semibold">My courses</h2>
          {mine.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-line px-4 py-6 text-sm text-muted">
              You have not enrolled yet. The catalog is below. Jean's demo account starts on the projectile course.
            </p>
          ) : (
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {mine.map((course) => (
                <li key={course.id}>
                  <CourseCard
                    courseId={course.id}
                    title={course.title}
                    description={course.description}
                    subject={course.subject}
                    teacherName={course.teacherName}
                    lessonCount={course.lessons.length}
                    enrolled
                    canEnroll
                    onLeave={() => {
                      unenroll(course.id)
                      setNotice(`Left ${course.title}.`)
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {user?.role === "teacher" ? (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-semibold">Courses you published</h2>
          {teaching.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-line px-4 py-6 text-sm text-muted">
              You have not published a course yet. Use the form above, or reset the demo data to bring the starter courses back.
            </p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {teaching.map((course) => (
                <li key={course.id} className="rounded-2xl border border-line bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Badge>{course.subject}</Badge>
                      <h3 className="mt-2 font-display text-xl font-semibold">{course.title}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {course.lessons.length} lessons · {enrollmentCount(course.id)} enrolled
                      </p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={() => setPendingDelete(course.id)}>
                      Delete
                    </Button>
                  </div>
                  <ul className="mt-3 space-y-1 text-sm">
                    {course.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        {lesson.title} <span className="text-muted">· {lesson.minutes} min</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold">Catalog</h2>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={subject === "All" ? "secondary" : "ghost"} onClick={() => setSubject("All")}>
              All
            </Button>
            {SUBJECTS.map((item) => (
              <Button key={item} size="sm" variant={subject === item ? "secondary" : "ghost"} onClick={() => setSubject(item)}>
                {item}
              </Button>
            ))}
          </div>
        </div>
        {visible.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-6 text-sm text-muted">
            No courses in this subject yet.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {visible.map((course) => {
              const owns = user?.id === course.teacherId
              const enrolled = user ? isEnrolled(course.id, user.id) : false
              return (
                <li key={course.id}>
                  <CourseCard
                    courseId={course.id}
                    title={course.title}
                    description={course.description}
                    subject={course.subject}
                    teacherName={course.teacherName}
                    lessonCount={course.lessons.length}
                    count={enrollmentCount(course.id)}
                    enrolled={enrolled}
                    canEnroll={user?.role === "student" && !owns}
                    owns={owns}
                    onEnroll={() => {
                      const result = enroll(course.id)
                      setNotice(result.ok ? `Enrolled in ${course.title}.` : result.message)
                    }}
                    onLeave={() => {
                      unenroll(course.id)
                      setNotice(`Left ${course.title}.`)
                    }}
                    onNeedAccount={() => setNotice("Sign in as a student to enroll. The form is at the top of the page.")}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <div className="mt-10">
        <Button
          variant="ghost"
          onClick={() => {
            resetDemo()
            setNotice("Demo data restored. You have been signed out.")
          }}
        >
          Reset demo data
        </Button>
      </div>

      <Dialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this course?</DialogTitle>
            <DialogDescription>Enrollments on this browser go with it. This does not affect any other computer.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!pendingDelete) return
                const result = deleteCourse(pendingDelete)
                setNotice(result.ok ? "Course deleted." : result.message)
                setPendingDelete(null)
              }}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </PageWrap>
  )
}

function AuthPanel({ onDone }: { onDone: (message: string) => void }) {
  return (
    <Tabs defaultValue="login" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="login">Log in</TabsTrigger>
        <TabsTrigger value="signup">Sign up</TabsTrigger>
      </TabsList>
      <TabsContent value="login">
        <LoginForm
          onDone={(message) => onDone(message)}
        />
      </TabsContent>
      <TabsContent value="signup">
        <SignupForm onDone={(message) => onDone(message)} />
      </TabsContent>
    </Tabs>
  )
}

function LoginForm({ onDone }: { onDone: (message: string) => void }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  return (
    <form
      className="space-y-3 rounded-2xl border border-line bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault()
        void login(email, password).then((result) => {
          if (!result.ok) {
            setError(result.message)
            return
          }
          setError(null)
          onDone("Signed in.")
        })
      }}
    >
      <Field label="Email" id="login-email">
        <Input id="login-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </Field>
      <Field label="Password" id="login-password">
        <Input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      </Field>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit">Log in</Button>
    </form>
  )
}

function SignupForm({ onDone }: { onDone: (message: string) => void }) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<Role>("student")
  const [error, setError] = useState<string | null>(null)

  return (
    <form
      className="space-y-3 rounded-2xl border border-line bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault()
        void signup({ name, email, password, role }).then((result) => {
          if (!result.ok) {
            setError(result.message)
            return
          }
          setError(null)
          onDone("Account created on this browser, and you are signed in.")
        })
      }}
    >
      <Field label="Name" id="signup-name">
        <Input id="signup-name" value={name} onChange={(event) => setName(event.target.value)} required />
      </Field>
      <Field label="Email" id="signup-email">
        <Input id="signup-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </Field>
      <Field label="Password" id="signup-password">
        <Input id="signup-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      </Field>
      <Field label="Role" id="signup-role">
        <select
          id="signup-role"
          value={role}
          onChange={(event) => setRole(event.target.value as Role)}
          className="h-10 w-full rounded-lg border border-line bg-card px-3 text-sm"
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>
      </Field>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit">Create account</Button>
    </form>
  )
}

function TeacherForm({ onPublished, onError }: { onPublished: () => void; onError: (message: string) => void }) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [subject, setSubject] = useState<Subject>("Chemistry")
  const [lessons, setLessons] = useState([{ title: "", minutes: 20 }])

  return (
    <form
      className="mt-8 space-y-3 rounded-2xl border border-line bg-card p-5"
      onSubmit={(event) => {
        event.preventDefault()
        const result = publishCourse({ title, description, subject, lessons })
        if (!result.ok) {
          onError(result.message)
          return
        }
        setTitle("")
        setDescription("")
        setLessons([{ title: "", minutes: 20 }])
        onPublished()
      }}
    >
      <h2 className="font-display text-2xl font-semibold">Publish a course</h2>
      <Field label="Title" id="course-title">
        <Input id="course-title" value={title} onChange={(event) => setTitle(event.target.value)} />
      </Field>
      <Field label="Description" id="course-description">
        <Textarea id="course-description" value={description} onChange={(event) => setDescription(event.target.value)} />
      </Field>
      <Field label="Subject" id="course-subject">
        <select
          id="course-subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value as Subject)}
          className="h-10 w-full rounded-lg border border-line bg-card px-3 text-sm"
        >
          {SUBJECTS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </Field>
      <div className="space-y-2">
        <Label>Lessons</Label>
        {lessons.map((lesson, index) => (
          <div key={index} className="flex gap-2">
            <Input
              aria-label={`Lesson ${index + 1} title`}
              value={lesson.title}
              placeholder="Lesson title"
              onChange={(event) =>
                setLessons((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, title: event.target.value } : row)))
              }
            />
            <Input
              aria-label={`Lesson ${index + 1} minutes`}
              className="w-28"
              type="number"
              min={5}
              max={180}
              value={lesson.minutes}
              onChange={(event) =>
                setLessons((current) =>
                  current.map((row, rowIndex) => (rowIndex === index ? { ...row, minutes: Number(event.target.value) } : row)),
                )
              }
            />
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLessons((current) => [...current, { title: "", minutes: 20 }])}
        >
          Add a lesson
        </Button>
      </div>
      <Button type="submit">Publish</Button>
    </form>
  )
}

function CourseCard({
  title,
  description,
  subject,
  teacherName,
  lessonCount,
  count,
  enrolled,
  canEnroll,
  owns,
  onEnroll,
  onLeave,
  onNeedAccount,
}: {
  courseId: string
  title: string
  description: string
  subject: string
  teacherName: string
  lessonCount: number
  count?: number
  enrolled?: boolean
  canEnroll?: boolean
  owns?: boolean
  onEnroll?: () => void
  onLeave?: () => void
  onNeedAccount?: () => void
}) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-card p-4">
      <Badge className="w-fit">{subject}</Badge>
      <h3 className="mt-2 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-muted">
        {teacherName} · {lessonCount} lessons
        {typeof count === "number" ? ` · ${count} enrolled` : ""}
      </p>
      <p className="mt-2 flex-1 text-sm leading-relaxed">{description}</p>
      <div className="mt-3">
        {owns ? <p className="text-sm text-muted">Your course</p> : null}
        {canEnroll && enrolled ? (
          <Button size="sm" variant="outline" onClick={onLeave}>
            Leave
          </Button>
        ) : null}
        {canEnroll && !enrolled ? (
          <Button size="sm" onClick={onEnroll}>
            Enroll
          </Button>
        ) : null}
        {!canEnroll && !owns && onNeedAccount ? (
          <Button size="sm" variant="outline" onClick={onNeedAccount}>
            Sign in to enroll
          </Button>
        ) : null}
      </div>
    </article>
  )
}

function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}
