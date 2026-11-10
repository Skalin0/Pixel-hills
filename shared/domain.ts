// Shared shapes for the browser and the server.
// The password hash never appears here. It stays in the database.

export type Role = 'student' | 'teacher' | 'researcher'

export type StudyGroup = 'lab' | 'control'

export type AssignmentMethod = 'random' | 'manual'

export type StudyStatus = 'in_progress' | 'completed'

export type StudyModule = 'reaction-lab' | 'biology' | 'physics'

export type Subject = 'Chemistry' | 'Biology' | 'Physics' | 'General'

export interface User {
  id: string
  name: string
  email: string
  role: Role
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
  enrollmentCount: number
}

export interface Enrollment {
  userId: string
  courseId: string
  enrolledAt: number
}

export const SUBJECTS: Subject[] = ['Chemistry', 'Biology', 'Physics', 'General']

export function isRole(value: unknown): value is Role {
  return value === 'student' || value === 'teacher' || value === 'researcher'
}

export function isSubject(value: unknown): value is Subject {
  return value === 'Chemistry' || value === 'Biology' || value === 'Physics' || value === 'General'
}
