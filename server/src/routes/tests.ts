import { Router } from 'express'
import { z } from 'zod'
import { QUESTION_TOPICS, type QuestionTopic, type TestKind } from '../../../shared/domain.ts'
import {
  findAttempt,
  findFormalAttempt,
  listSavedAnswers,
  responsesFromStored,
  saveChoice,
  startAttempt,
  submitAttempt,
  TestRuleError,
  attemptQuestions,
  choicePosition,
} from '../attempts.ts'
import { ContentError } from '../content.ts'
import type { Sqlite } from '../db.ts'
import { asyncHandler, currentUser, requireAuth, requireRole, routeParam } from '../http.ts'
import { loadQuestionBank, type BankQuestion } from '../questions.ts'
import { findParticipantByUser } from '../study.ts'

const topicSchema = z.enum(
  QUESTION_TOPICS.map((topic) => topic.id) as [QuestionTopic, ...QuestionTopic[]],
)

const startSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('pre') }),
  z.object({ kind: z.literal('post') }),
  z.object({ kind: z.literal('practice'), topic: topicSchema.optional() }),
])

const choiceSchema = z.object({
  questionId: z.string().trim().min(1).max(40),
  choicePosition: z.number().int().min(0).max(5),
})

const submitSchema = z.object({
  answers: z.array(choiceSchema).max(200).optional(),
})

function sendRule(res: { status: (code: number) => { json: (body: unknown) => void } }, err: unknown): boolean {
  if (err instanceof TestRuleError) {
    res.status(err.status).json({ error: err.message, code: err.code })
    return true
  }
  if (err instanceof ContentError) {
    res.status(500).json({ error: err.message })
    return true
  }
  return false
}

function publicQuestions(questions: readonly BankQuestion[], optionOrders: Record<string, number[]>) {
  return questions.map((question) => {
    const order = optionOrders[question.id] ?? []
    return {
      id: question.id,
      topic: question.topic,
      prompt: question.prompt,
      choices: order.map((originalIndex, position) => ({
        position,
        text: question.choices[originalIndex] ?? '',
      })),
    }
  })
}

export function testsRouter(db: Sqlite, jwtSecret: string, contentDir: string): Router {
  const router = Router()
  router.use(requireAuth(db, jwtSecret), requireRole('student'))

  router.get('/status', (req, res) => {
    const participant = findParticipantByUser(db, currentUser(req).id)
    if (!participant) {
      res.status(403).json({ error: 'Accept the consent form before taking a test.', code: 'consent_required' })
      return
    }
    const pre = findFormalAttempt(db, participant.id, 'pre')
    const post = findFormalAttempt(db, participant.id, 'post')
    const stateOf = (attempt: typeof pre, locked: boolean) => {
      if (locked && !attempt) return { state: 'locked' as const, attemptId: null }
      if (!attempt) return { state: 'not_started' as const, attemptId: null }
      if (attempt.submittedAt === null) return { state: 'in_progress' as const, attemptId: attempt.id }
      return { state: 'submitted' as const, attemptId: attempt.id }
    }
    let bank: BankQuestion[] = []
    try {
      bank = loadQuestionBank(contentDir)
    } catch (err) {
      if (!sendRule(res, err)) throw err
      return
    }
    res.json({
      pre: stateOf(pre, false),
      post: stateOf(post, pre?.submittedAt == null),
      practiceTopics: QUESTION_TOPICS.map((topic) => ({
        id: topic.id,
        label: topic.label,
        questionCount: bank.filter((question) => question.topic === topic.id).length,
      })),
      allQuestionCount: bank.length,
    })
  })

  router.post(
    '/start',
    asyncHandler(async (req, res) => {
      const body = startSchema.parse(req.body)
      const participant = findParticipantByUser(db, currentUser(req).id)
      if (!participant) {
        res.status(403).json({ error: 'Accept the consent form before taking a test.', code: 'consent_required' })
        return
      }
      try {
        const bank = loadQuestionBank(contentDir)
        const kind: TestKind = body.kind
        const topic = body.kind === 'practice' ? (body.topic ?? null) : null
        const attempt = startAttempt(db, { participantId: participant.id, kind, topic, bank })
        res.status(201).json({ attemptId: attempt.id })
      } catch (err) {
        if (!sendRule(res, err)) throw err
      }
    }),
  )

  router.get('/:id', (req, res) => {
    const participant = findParticipantByUser(db, currentUser(req).id)
    const attempt = findAttempt(db, routeParam(req.params.id))
    if (!participant || !attempt || attempt.participantId !== participant.id) {
      res.status(404).json({ error: 'That test was not found.' })
      return
    }
    if (attempt.submittedAt !== null) {
      res.json({
        id: attempt.id,
        kind: attempt.kind,
        submitted: true,
        ...(attempt.kind === 'practice' ? { score: attempt.score, max: attempt.scoreMax } : {}),
      })
      return
    }
    try {
      const questions = attemptQuestions(loadQuestionBank(contentDir), attempt)
      const saved = listSavedAnswers(db, attempt.id)
        .map((answer) => ({
          questionId: answer.questionId,
          choicePosition: choicePosition(attempt, answer.questionId, answer.selectedIndex),
        }))
        .filter((answer): answer is { questionId: string; choicePosition: number } => answer.choicePosition !== null)
      res.json({
        id: attempt.id,
        kind: attempt.kind,
        topic: attempt.topic,
        submitted: false,
        questions: publicQuestions(questions, attempt.optionOrders),
        answers: saved,
      })
    } catch (err) {
      if (!sendRule(res, err)) throw err
    }
  })

  router.put(
    '/:id/answers',
    asyncHandler(async (req, res) => {
      const body = choiceSchema.parse(req.body)
      const participant = findParticipantByUser(db, currentUser(req).id)
      const attempt = findAttempt(db, routeParam(req.params.id))
      if (!participant || !attempt || attempt.participantId !== participant.id) {
        res.status(404).json({ error: 'That test was not found.' })
        return
      }
      try {
        saveChoice(db, attempt, body.questionId, body.choicePosition)
        res.json({ ok: true })
      } catch (err) {
        if (!sendRule(res, err)) throw err
      }
    }),
  )

  router.post(
    '/:id/submit',
    asyncHandler(async (req, res) => {
      const body = submitSchema.parse(req.body ?? {})
      const participant = findParticipantByUser(db, currentUser(req).id)
      const attempt = findAttempt(db, routeParam(req.params.id))
      if (!participant || !attempt || attempt.participantId !== participant.id) {
        res.status(404).json({ error: 'That test was not found.' })
        return
      }
      try {
        const questions = attemptQuestions(loadQuestionBank(contentDir), attempt)
        const responses = body.answers ?? responsesFromStored(attempt, listSavedAnswers(db, attempt.id))
        const result = submitAttempt(db, attempt, questions, responses)
        if (attempt.kind === 'practice') {
          res.json({ submitted: true, score: result.score, max: result.max })
          return
        }
        res.json({ submitted: true })
      } catch (err) {
        if (err instanceof Error && err.message === 'Answer every question before submitting.') {
          res.status(400).json({ error: err.message, code: 'incomplete' })
          return
        }
        if (!sendRule(res, err)) throw err
      }
    }),
  )

  return router
}
