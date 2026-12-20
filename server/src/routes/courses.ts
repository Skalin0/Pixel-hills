import { Router } from 'express'
import type { Sqlite } from '../db.ts'
import { asyncHandler, currentUser, requireAuth, requireRole, routeParam } from '../http.ts'
import { deleteCourse, findCourse, insertCourse, listCourses } from '../queries.ts'
import { courseSchema } from '../validation.ts'

const COURSES_PER_TEACHER = 20

export function coursesRouter(db: Sqlite, jwtSecret: string): Router {
  const router = Router()
  router.use(requireAuth(db, jwtSecret))

  router.get('/', (_req, res) => {
    res.json({ courses: listCourses(db) })
  })

  router.post(
    '/',
    requireRole('teacher', 'researcher'),
    asyncHandler(async (req, res) => {
      const body = courseSchema.parse(req.body)
      const user = currentUser(req)
      const owned = db.prepare('SELECT COUNT(*) AS count FROM courses WHERE teacher_id = ?').get(user.id) as { count: number }
      if (owned.count >= COURSES_PER_TEACHER) {
        res.status(429).json({ error: 'This account already has the most courses it can publish.' })
        return
      }
      const course = insertCourse(db, { ...body, teacherId: user.id })
      res.status(201).json({ course })
    }),
  )

  router.delete(
    '/:id',
    requireRole('teacher', 'researcher'),
    (req, res) => {
      const user = currentUser(req)
      const course = findCourse(db, routeParam(req.params.id))
      if (!course) {
        res.status(404).json({ error: 'That course was not found.' })
        return
      }
      if (user.role === 'teacher' && course.teacherId !== user.id) {
        res.status(403).json({ error: 'You can only delete your own courses.' })
        return
      }
      deleteCourse(db, course.id)
      res.json({ ok: true })
    },
  )

  return router
}
