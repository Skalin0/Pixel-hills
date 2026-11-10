// Course and enrollment cache. The screens still call these functions.
// The values come from the API, not from localStorage.
// Reads stay synchronous so the existing dashboards can render from the cache.
// Writes return a promise and refresh the cache when the server accepts them.

import {
  createCourseRequest,
  deleteCourseRequest,
  enrollRequest,
  fetchCatalog,
  unenrollRequest,
} from '../api/client'
import type { Course, Enrollment, Subject } from '../../shared/domain'

export type { Course, Enrollment, Role, Subject, User } from '../../shared/domain'
export { SUBJECTS } from '../../shared/domain'

let courses: Course[] = []
let enrollments: Enrollment[] = []

export async function loadCatalog(): Promise<void> {
  const catalog = await fetchCatalog()
  courses = catalog.courses
  enrollments = catalog.enrollments
}

export function getCourses(): Course[] {
  return courses
}

export function getEnrollments(): Enrollment[] {
  return enrollments
}

export function isEnrolled(userId: string, courseId: string): boolean {
  return enrollments.some((enrollment) => enrollment.userId === userId && enrollment.courseId === courseId)
}

export function countEnrollments(courseId: string): number {
  return courses.find((course) => course.id === courseId)?.enrollmentCount ?? 0
}

export async function enroll(userId: string, courseId: string): Promise<void> {
  if (!userId) throw new Error('Missing user.')
  await enrollRequest(courseId)
  await loadCatalog()
}

export async function unenroll(userId: string, courseId: string): Promise<void> {
  if (!userId) throw new Error('Missing user.')
  await unenrollRequest(courseId)
  await loadCatalog()
}

export async function addCourse(input: {
  title: string
  description: string
  subject: Subject
  lessons: string[]
}): Promise<void> {
  await createCourseRequest(input)
  await loadCatalog()
}

export async function deleteCourse(courseId: string): Promise<void> {
  await deleteCourseRequest(courseId)
  await loadCatalog()
}
