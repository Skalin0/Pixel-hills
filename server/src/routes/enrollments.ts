import { Router } from 'express'
import type { Sqlite } from '../db.ts'
import { asyncHandler, currentUser, requireAuth, requireRole, routeParam } from '../http.ts'
import { enroll, findCourse, listEnrollmentsForUser, unenroll } from '../queries.ts'
import { enrollSchema } from '../validation.ts'

export function enrollmentsRouter(db: Sqlite, jwtSecret: string): Router {
  const router = Router()
  router.use(requireAuth(db, jwtSecret))

  // Each person only receives their own rows. Counts live on the course list.
  router.get('/', (req, res) => {
    res.json({ enrollments: listEnrollmentsForUser(db, currentUser(req).id) })
  })

  router.post(
    '/',
    requireRole('student'),
    asyncHandler(async (req, res) => {
      const body = enrollSchema.parse(req.body)
      if (!findCourse(db, body.courseId)) {
        res.status(404).json({ error: 'That course was not found.' })
        return
      }
      enroll(db, currentUser(req).id, body.courseId)
      res.status(201).json({ ok: true })
    }),
  )

  router.delete(
    '/:courseId',
    requireRole('student'),
    (req, res) => {
      unenroll(db, currentUser(req).id, routeParam(req.params.courseId))
      res.json({ ok: true })
    },
  )

  return router
}
