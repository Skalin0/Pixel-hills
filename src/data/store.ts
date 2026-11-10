// A tiny localStorage-backed data layer that mimics a backend for the dashboard.
// Everything here is client-side and meant for demo/learning use only.
// Account passwords are stored as a salted hash, never as the password itself.

export type Role = 'student' | 'teacher'

export type Subject = 'Chemistry' | 'Biology' | 'Physics' | 'General'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  demo?: boolean
  passwordSalt?: string
  passwordHash?: string
}

export interface Course {
  id: string
  title: string
  description: string
  subject: Subject
  teacherId: string
  teacherName: string
  lessons: string[]
  createdAt: number
}

export interface Enrollment {
  userId: string
  courseId: string
  enrolledAt: number
}

const KEYS = {
  users: 'vll_users',
  courses: 'vll_courses',
  enrollments: 'vll_enrollments',
  session: 'vll_session',
} as const

export const SUBJECTS: Subject[] = ['Chemistry', 'Biology', 'Physics', 'General']

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function randomSalt(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${salt}:${password}`),
  )
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/* ---------------- Users ---------------- */
export function getUsers(): User[] {
  return read<User[]>(KEYS.users, [])
}

export function saveUsers(users: User[]): void {
  write(KEYS.users, users)
}

export function findUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function addUser(user: User): void {
  const users = getUsers()
  users.push(user)
  saveUsers(users)
}

/* ---------------- Session ---------------- */
export function getSessionUserId(): string | null {
  return read<string | null>(KEYS.session, null)
}

export function setSessionUserId(id: string | null): void {
  write(KEYS.session, id)
}

/* ---------------- Courses ---------------- */
export function getCourses(): Course[] {
  return read<Course[]>(KEYS.courses, [])
}

export function saveCourses(courses: Course[]): void {
  write(KEYS.courses, courses)
}

export function addCourse(course: Course): void {
  const courses = getCourses()
  courses.unshift(course)
  saveCourses(courses)
}

export function deleteCourse(courseId: string): void {
  saveCourses(getCourses().filter((c) => c.id !== courseId))
  saveEnrollments(getEnrollments().filter((e) => e.courseId !== courseId))
}

/* ---------------- Enrollments ---------------- */
export function getEnrollments(): Enrollment[] {
  return read<Enrollment[]>(KEYS.enrollments, [])
}

export function saveEnrollments(enrollments: Enrollment[]): void {
  write(KEYS.enrollments, enrollments)
}

export function isEnrolled(userId: string, courseId: string): boolean {
  return getEnrollments().some((e) => e.userId === userId && e.courseId === courseId)
}

export function enroll(userId: string, courseId: string): void {
  if (isEnrolled(userId, courseId)) return
  const enrollments = getEnrollments()
  enrollments.push({ userId, courseId, enrolledAt: Date.now() })
  saveEnrollments(enrollments)
}

export function unenroll(userId: string, courseId: string): void {
  saveEnrollments(
    getEnrollments().filter((e) => !(e.userId === userId && e.courseId === courseId)),
  )
}

export function countEnrollments(courseId: string): number {
  return getEnrollments().filter((e) => e.courseId === courseId).length
}

/* ---------------- Seeding ---------------- */
// Populate a demo teacher and a few starter courses the first time the app runs,
// so a freshly registered student has something to enroll in.
export function seedIfEmpty(): void {
  if (getUsers().length === 0) {
    const teacherId = newId()
    addUser({
      id: teacherId,
      name: 'Dr. Ada Meyer',
      email: 'teacher@lab.dev',
      role: 'teacher',
      demo: true,
    })

    if (getCourses().length === 0) {
      const now = Date.now()
      const demoCourses: Course[] = [
        {
          id: newId(),
          title: 'Foundations of Chemistry',
          description:
            'Meet the elements, learn to read the periodic table, and understand how atoms bond and react.',
          subject: 'Chemistry',
          teacherId,
          teacherName: 'Dr. Ada Meyer',
          lessons: ['The periodic table', 'Atomic structure', 'Ionic vs covalent bonds', 'Everyday reactions'],
          createdAt: now,
        },
        {
          id: newId(),
          title: 'Human Body Basics',
          description:
            'Tour the human body layer by layer and discover what each major organ does to keep you alive.',
          subject: 'Biology',
          teacherId,
          teacherName: 'Dr. Ada Meyer',
          lessons: ['Body systems overview', 'The heart & circulation', 'Lungs & breathing', 'Nutrition for organs'],
          createdAt: now - 1000,
        },
        {
          id: newId(),
          title: 'Motion & Forces',
          description:
            'Explore how objects move. Experiment with projectile motion, speed, angle and gravity.',
          subject: 'Physics',
          teacherId,
          teacherName: 'Dr. Ada Meyer',
          lessons: ['Speed & velocity', 'Projectile motion', 'Gravity', 'Putting it together'],
          createdAt: now - 2000,
        },
      ]
      saveCourses(demoCourses)
    }
  }
}
