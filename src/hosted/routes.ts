import { ZodError } from 'zod'
import type { User } from '../../shared/domain'
import { courseSchema, enrollSchema, loginSchema, registerSchema } from '../../server/src/validation'
import {
  createCourse,
  deleteCourse,
  enrollInCourse,
  leaveCourse,
  listCourses,
  listEnrollments,
  loginAccount,
  logoutAccount,
  registerAccount,
  userForToken,
} from './accounts'
import {
  fail,
  json,
  pathTail,
  readJson,
  sessionToken,
  visitorLimit,
  withClearedSession,
  withSessionCookie,
  withVisitorCookie,
} from './http'

const STUDY_MODULES = new Set(['reaction-lab', 'biology', 'physics'])

async function signedIn(request: Request): Promise<User | Response> {
  const user = await userForToken(sessionToken(request))
  if (!user) return json({ error: 'You need to log in.' }, 401)
  return user
}

function zodMessage(err: ZodError): Response {
  return json({ error: err.issues[0]?.message ?? 'Invalid input.' }, 400)
}

export async function handleRegister(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405)
  const visitor = visitorLimit(request)
  try {
    const parsed = registerSchema.safeParse(await readJson(request))
    if (!parsed.success) return zodMessage(parsed.error)
    const result = await registerAccount({ ...parsed.data, address: visitor.key })
    return json({ user: result.user }, 201, withVisitorCookie(withSessionCookie(result.token, request), visitor.freshId, request))
  } catch (err) {
    const response = fail(err)
    return new Response(response.body, { status: response.status, headers: withVisitorCookie(new Headers(response.headers), visitor.freshId, request) })
  }
}

export async function handleLogin(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405)
  const visitor = visitorLimit(request)
  try {
    const parsed = loginSchema.safeParse(await readJson(request))
    if (!parsed.success) return zodMessage(parsed.error)
    const result = await loginAccount({ ...parsed.data, address: visitor.key })
    return json({ user: result.user }, 200, withVisitorCookie(withSessionCookie(result.token, request), visitor.freshId, request))
  } catch (err) {
    const response = fail(err)
    return new Response(response.body, { status: response.status, headers: withVisitorCookie(new Headers(response.headers), visitor.freshId, request) })
  }
}

export async function handleLogout(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405)
  try {
    await logoutAccount(sessionToken(request))
    return json({ ok: true }, 200, withClearedSession(request))
  } catch (err) {
    return fail(err)
  }
}

export async function handleMe(request: Request): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'Use GET.' }, 405)
  try {
    const user = await signedIn(request)
    if (user instanceof Response) return user
    return json({ user })
  } catch (err) {
    return fail(err)
  }
}

export async function handleCourses(request: Request): Promise<Response> {
  try {
    const user = await signedIn(request)
    if (user instanceof Response) return user
    if (request.method === 'GET') return json({ courses: await listCourses() })
    if (request.method !== 'POST') return json({ error: 'Use GET or POST.' }, 405)
    const parsed = courseSchema.safeParse(await readJson(request))
    if (!parsed.success) return zodMessage(parsed.error)
    const course = await createCourse(user, parsed.data)
    return json({ course }, 201)
  } catch (err) {
    return fail(err)
  }
}

export async function handleCourseItem(request: Request): Promise<Response> {
  if (request.method !== 'DELETE') return json({ error: 'Use DELETE.' }, 405)
  try {
    const user = await signedIn(request)
    if (user instanceof Response) return user
    const courseId = pathTail(request, '/api/courses/')
    if (!courseId) return json({ error: 'That course was not found.' }, 404)
    await deleteCourse(user, courseId)
    return json({ ok: true })
  } catch (err) {
    return fail(err)
  }
}

export async function handleEnrollments(request: Request): Promise<Response> {
  try {
    const user = await signedIn(request)
    if (user instanceof Response) return user
    if (request.method === 'GET') return json({ enrollments: await listEnrollments(user.id) })
    if (request.method !== 'POST') return json({ error: 'Use GET or POST.' }, 405)
    const parsed = enrollSchema.safeParse(await readJson(request))
    if (!parsed.success) return zodMessage(parsed.error)
    await enrollInCourse(user, parsed.data.courseId)
    return json({ ok: true }, 201)
  } catch (err) {
    return fail(err)
  }
}

export async function handleEnrollmentItem(request: Request): Promise<Response> {
  if (request.method !== 'DELETE') return json({ error: 'Use DELETE.' }, 405)
  try {
    const user = await signedIn(request)
    if (user instanceof Response) return user
    const courseId = pathTail(request, '/api/enrollments/')
    if (!courseId) return json({ error: 'That course was not found.' }, 404)
    await leaveCourse(user, courseId)
    return json({ ok: true })
  } catch (err) {
    return fail(err)
  }
}

/**
 * The published site keeps classroom accounts, not the research study.
 * A student can open the labs without a consent form that this host cannot store.
 */
export async function handleStudyMe(request: Request): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'Use GET.' }, 405)
  try {
    const user = await signedIn(request)
    if (user instanceof Response) return user
    return json({ consentRequired: false, participant: null })
  } catch (err) {
    return fail(err)
  }
}

export async function handleStudyModule(request: Request): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'Use GET.' }, 405)
  try {
    const moduleName = pathTail(request, '/api/study/modules/')
    if (!moduleName || !STUDY_MODULES.has(moduleName)) return json({ error: 'That module was not found.' }, 404)
    const user = await userForToken(sessionToken(request))
    if (!user) return json({ error: 'You need to log in.' }, 401)
    return json({ ok: true })
  } catch (err) {
    return fail(err)
  }
}
