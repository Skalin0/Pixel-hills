import { Router } from 'express'
import { z } from 'zod'
import type { Sqlite } from '../db.ts'
import { asyncHandler, requireAuth, requireRole, routeParam } from '../http.ts'
import { researchCsv, studySummary } from '../export.ts'
import { listTimeOnTask } from '../events.ts'
import { listSurveySummaries } from '../survey.ts'
import { isResearchExport } from '../../../shared/domain.ts'
import { getPolicy, listResearchParticipants, reassignParticipant, setPolicy } from '../study.ts'

const policySchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('random') }),
  z.object({
    mode: z.literal('manual'),
    group: z.enum(['lab', 'control'], {
      errorMap: () => ({ message: 'Choose lab or control.' }),
    }),
  }),
])

const groupSchema = z.object({
  group: z.enum(['lab', 'control'], {
    errorMap: () => ({ message: 'Choose lab or control.' }),
  }),
})

export function researcherRouter(db: Sqlite, jwtSecret: string): Router {
  const router = Router()
  router.use(requireAuth(db, jwtSecret), requireRole('researcher'))

  router.get('/participants', (_req, res) => {
    res.json({ participants: listResearchParticipants(db) })
  })

  router.get('/time-on-task', (_req, res) => {
    res.json({ participants: listTimeOnTask(db) })
  })

  router.get('/surveys', (_req, res) => {
    res.json({ surveys: listSurveySummaries(db) })
  })

  router.get('/summary', (_req, res) => {
    res.json({ groups: studySummary(db) })
  })

  router.get('/export/:file', (req, res) => {
    const file = routeParam(req.params.file)
    if (!isResearchExport(file)) {
      res.status(404).json({ error: 'That export does not exist.' })
      return
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="pixel-hills-${file}.csv"`)
    res.send(researchCsv(db, file))
  })

  router.get('/assignment', (_req, res) => {
    const policy = getPolicy(db)
    res.json({ mode: policy.mode, group: policy.manualGroup, updatedAt: policy.updatedAt })
  })

  router.patch(
    '/participants/:participantId',
    asyncHandler(async (req, res) => {
      const body = groupSchema.parse(req.body)
      const updated = reassignParticipant(db, routeParam(req.params.participantId), body.group)
      if (!updated) {
        res.status(404).json({ error: 'That participant was not found.' })
        return
      }
      res.json({
        participantId: updated.id,
        group: updated.group,
        assignmentMethod: updated.assignmentMethod,
        assignedAt: updated.assignedAt,
        status: updated.status,
      })
    }),
  )

  router.put(
    '/assignment',
    asyncHandler(async (req, res) => {
      const body = policySchema.parse(req.body)
      const policy = setPolicy(db, body.mode, body.mode === 'manual' ? body.group : null)
      res.json({
        mode: policy.mode,
        group: policy.manualGroup,
        updatedAt: policy.updatedAt,
      })
    }),
  )

  return router
}
