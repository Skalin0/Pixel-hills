import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name.').max(80, 'Name is too long.'),
  email: z.string().trim().email('Enter a valid email.').max(200),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password must be at most 72 characters.'),
  // Researcher accounts are created by the seed script, not public signup.
  role: z.enum(['student', 'teacher'], {
    errorMap: () => ({ message: 'Choose student or teacher.' }),
  }),
  teacherCode: z.string().trim().max(64).optional(),
})

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email.').max(200),
  password: z.string().min(1, 'Enter your password.').max(72),
})

export const courseSchema = z.object({
  title: z.string().trim().min(1, 'Please add a title.').max(120, 'Title is too long.'),
  description: z
    .string()
    .trim()
    .min(1, 'Please add a description.')
    .max(2000, 'Description is too long.'),
  subject: z.enum(['Chemistry', 'Biology', 'Physics', 'General'], {
    errorMap: () => ({ message: 'Choose a subject.' }),
  }),
  lessons: z
    .array(z.string().trim().min(1).max(200))
    .max(30, 'A course can have at most 30 lessons.'),
})

export const enrollSchema = z.object({
  courseId: z.string().trim().min(1, 'Choose a course.').max(80),
})
