import { useEffect, useState } from "react"

export type Role = "student" | "teacher"
export type Subject = "Chemistry" | "Biology" | "Physics" | "Geography"

export type User = {
  id: string
  name: string
  email: string
  password: string
  role: Role
}

export type Lesson = {
  id: string
  title: string
  minutes: number
}

export type Course = {
  id: string
  title: string
  description: string
  subject: Subject
  teacherId: string
  teacherName: string
  lessons: Lesson[]
}

export type Enrollment = {
  courseId: string
  studentId: string
}

type Database = {
  users: User[]
  courses: Course[]
  enrollments: Enrollment[]
  sessionUserId: string | null
}

const KEY = "pixel-hills-lab-v1"

const listeners = new Set<() => void>()

function seed(): Database {
  return {
    users: [
      {
        id: "teacher-ada",
        name: "Ada Mukamana",
        email: "teacher@lab.dev",
        password: "teach123",
        role: "teacher",
      },
      {
        id: "student-jean",
        name: "Jean Habimana",
        email: "student@lab.dev",
        password: "study123",
        role: "student",
      },
    ],
    courses: [
      {
        id: "course-salt",
        title: "Salt, shells, and a flame",
        description: "A short chemistry course that starts on the periodic table and ends with the sodium–chlorine combination.",
        subject: "Chemistry",
        teacherId: "teacher-ada",
        teacherName: "Ada Mukamana",
        lessons: [
          { id: "l1", title: "Find a metal and a halogen", minutes: 20 },
          { id: "l2", title: "Read a shell diagram", minutes: 25 },
          { id: "l3", title: "Combine sodium and chlorine", minutes: 20 },
        ],
      },
      {
        id: "course-breath",
        title: "One breath, two systems",
        description: "Follow a breath from the diaphragm to the blood, then see what carbon monoxide interrupts.",
        subject: "Biology",
        teacherId: "teacher-ada",
        teacherName: "Ada Mukamana",
        lessons: [
          { id: "l4", title: "Mark the respiratory organs", minutes: 25 },
          { id: "l5", title: "Where the heart sits", minutes: 20 },
          { id: "l6", title: "Run the CO warning", minutes: 15 },
        ],
      },
      {
        id: "course-arc",
        title: "Flat-ground projectiles",
        description: "Launch under Earth, Moon, and a high-g preset. No drag, on purpose, so the formulas stay checkable.",
        subject: "Physics",
        teacherId: "teacher-ada",
        teacherName: "Ada Mukamana",
        lessons: [
          { id: "l7", title: "Angle and range", minutes: 20 },
          { id: "l8", title: "Swap the gravity", minutes: 20 },
          { id: "l9", title: "Recompute T by hand", minutes: 15 },
        ],
      },
    ],
    enrollments: [{ courseId: "course-arc", studentId: "student-jean" }],
    sessionUserId: null,
  }
}

function load(): Database {
  if (typeof localStorage === "undefined") return seed()
  const raw = localStorage.getItem(KEY)
  if (!raw) {
    const fresh = seed()
    localStorage.setItem(KEY, JSON.stringify(fresh))
    return fresh
  }
  try {
    const parsed = JSON.parse(raw) as Database
    if (!parsed.users || !parsed.courses || !parsed.enrollments) throw new Error("bad shape")
    return parsed
  } catch {
    const fresh = seed()
    localStorage.setItem(KEY, JSON.stringify(fresh))
    return fresh
  }
}

function save(db: Database) {
  localStorage.setItem(KEY, JSON.stringify(db))
  listeners.forEach((listener) => listener())
}

function update(mutator: (db: Database) => void) {
  const db = load()
  mutator(db)
  save(db)
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function currentUser(): User | null {
  const db = load()
  if (!db.sessionUserId) return null
  return db.users.find((user) => user.id === db.sessionUserId) ?? null
}

export function allCourses(): Course[] {
  return load().courses
}

export function enrollmentCount(courseId: string): number {
  return load().enrollments.filter((row) => row.courseId === courseId).length
}

export function isEnrolled(courseId: string, studentId: string): boolean {
  return load().enrollments.some((row) => row.courseId === courseId && row.studentId === studentId)
}

export function myCourses(studentId: string): Course[] {
  const db = load()
  const ids = new Set(db.enrollments.filter((row) => row.studentId === studentId).map((row) => row.courseId))
  return db.courses.filter((course) => ids.has(course.id))
}

export type AuthResult = { ok: true } | { ok: false; message: string }

export function login(email: string, password: string): AuthResult {
  const db = load()
  const user = db.users.find((row) => row.email.toLowerCase() === email.trim().toLowerCase())
  if (!user || user.password !== password) {
    return { ok: false, message: "That email and password do not match an account on this browser." }
  }
  db.sessionUserId = user.id
  save(db)
  return { ok: true }
}

export function logout() {
  update((db) => {
    db.sessionUserId = null
  })
}

export function signup(input: { name: string; email: string; password: string; role: Role }): AuthResult {
  const name = input.name.trim()
  const email = input.email.trim().toLowerCase()
  if (name.length < 2) return { ok: false, message: "Add a name." }
  if (!email.includes("@") || email.startsWith("@") || email.endsWith("@")) {
    return { ok: false, message: "Use an email address with an @." }
  }
  if (input.password.length < 4) return { ok: false, message: "Use at least 4 characters. This demo stores them in plain text." }
  const db = load()
  if (db.users.some((user) => user.email.toLowerCase() === email)) {
    return { ok: false, message: "An account with that email is already on this browser." }
  }
  const user: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password: input.password,
    role: input.role,
  }
  db.users.push(user)
  db.sessionUserId = user.id
  save(db)
  return { ok: true }
}

export function publishCourse(input: {
  title: string
  description: string
  subject: Subject
  lessons: { title: string; minutes: number }[]
}): AuthResult {
  const teacher = currentUser()
  if (!teacher || teacher.role !== "teacher") {
    return { ok: false, message: "Sign in as a teacher to publish." }
  }
  const title = input.title.trim()
  const description = input.description.trim()
  const lessons = input.lessons
    .map((lesson) => ({ title: lesson.title.trim(), minutes: lesson.minutes }))
    .filter((lesson) => lesson.title.length > 0)
  if (title.length < 3) return { ok: false, message: "Give the course a title." }
  if (description.length < 10) return { ok: false, message: "Add a description of at least a sentence." }
  if (lessons.length === 0) return { ok: false, message: "Add at least one lesson." }
  if (lessons.some((lesson) => lesson.minutes < 5 || lesson.minutes > 180)) {
    return { ok: false, message: "Keep each lesson between 5 and 180 minutes." }
  }
  update((db) => {
    db.courses.unshift({
      id: crypto.randomUUID(),
      title,
      description,
      subject: input.subject,
      teacherId: teacher.id,
      teacherName: teacher.name,
      lessons: lessons.map((lesson) => ({ id: crypto.randomUUID(), ...lesson })),
    })
  })
  return { ok: true }
}

export function deleteCourse(courseId: string): AuthResult {
  const teacher = currentUser()
  if (!teacher) return { ok: false, message: "Sign in first." }
  const db = load()
  const course = db.courses.find((row) => row.id === courseId)
  if (!course || course.teacherId !== teacher.id) {
    return { ok: false, message: "You can only delete a course you published." }
  }
  db.courses = db.courses.filter((row) => row.id !== courseId)
  db.enrollments = db.enrollments.filter((row) => row.courseId !== courseId)
  save(db)
  return { ok: true }
}

export function enroll(courseId: string): AuthResult {
  const student = currentUser()
  if (!student || student.role !== "student") {
    return { ok: false, message: "Sign in as a student to enroll." }
  }
  const db = load()
  if (!db.courses.some((course) => course.id === courseId)) {
    return { ok: false, message: "That course is no longer on this browser." }
  }
  if (db.enrollments.some((row) => row.courseId === courseId && row.studentId === student.id)) {
    return { ok: true }
  }
  db.enrollments.push({ courseId, studentId: student.id })
  save(db)
  return { ok: true }
}

export function unenroll(courseId: string): AuthResult {
  const student = currentUser()
  if (!student) return { ok: false, message: "Sign in first." }
  update((db) => {
    db.enrollments = db.enrollments.filter((row) => !(row.courseId === courseId && row.studentId === student.id))
  })
  return { ok: true }
}

export function resetDemo() {
  localStorage.removeItem(KEY)
  save(seed())
}

export function useLabStore() {
  const [, setTick] = useState(0)
  useEffect(() => subscribe(() => setTick((tick) => tick + 1)), [])
  const user = currentUser()
  return {
    user,
    courses: allCourses(),
    mine: user?.role === "student" ? myCourses(user.id) : [],
  }
}
