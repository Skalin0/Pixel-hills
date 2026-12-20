import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { Readable } from 'node:stream'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import * as meApi from '../../api/auth/me'
import * as registerApi from '../../api/auth/register'
import { clearHostedData } from './db'

/**
 * The host unwraps a default function and then calls it as Node (req, res),
 * which drops the JSON body. Named methods stay on the module and receive a web Request.
 */
function hostMethods(mod: object): Record<string, (request: Request) => Promise<Response>> {
  let current: unknown = mod
  for (let i = 0; i < 5; i += 1) {
    if (typeof current === 'object' && current !== null && 'default' in current && current.default) {
      current = current.default
    } else {
      break
    }
  }
  if (typeof current !== 'object' || current === null) {
    throw new Error('The host unwrapped the account route to a function.')
  }
  return current as Record<string, (request: Request) => Promise<Response>>
}

function bridge(methods: Record<string, (request: Request) => Promise<Response>>) {
  return (req: IncomingMessage, res: ServerResponse) => {
    void (async () => {
      const method = req.method ?? 'GET'
      const fn = methods[method]
      if (!fn) {
        res.statusCode = 405
        res.end('Method Not Allowed')
        return
      }
      const host = req.headers.host ?? '127.0.0.1'
      const url = new URL(req.url ?? '/', `http://${host}`)
      const init: RequestInit & { duplex?: 'half' } = {
        method,
        headers: req.headers as HeadersInit,
      }
      if (method !== 'GET' && method !== 'HEAD') {
        init.body = Readable.toWeb(req) as ReadableStream
        init.duplex = 'half'
      }
      const response = await fn(new Request(url, init))
      res.statusCode = response.status
      const cookies = response.headers.getSetCookie()
      if (cookies.length > 0) res.setHeader('set-cookie', cookies)
      for (const [key, value] of response.headers) {
        if (key === 'set-cookie') continue
        res.setHeader(key, value)
      }
      res.end(Buffer.from(await response.arrayBuffer()))
    })().catch(() => {
      res.statusCode = 500
      res.end('Internal Server Error')
    })
  }
}

describe('hosted account routes on the node bridge', () => {
  const methods = hostMethods(registerApi)
  const me = hostMethods(meApi)
  const server = createServer((req, res) => {
    const url = req.url ?? '/'
    if (url.startsWith('/api/auth/me')) bridge(me)(req, res)
    else bridge(methods)(req, res)
  })

  beforeEach(async () => {
    await clearHostedData()
  })

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()))
    })
  })

  it('returns JSON for sign-up and for a signed-out session check', async () => {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const address = server.address()
    const port = typeof address === 'object' && address ? address.port : 0

    const signedOut = await fetch(`http://127.0.0.1:${port}/api/auth/me`)
    const signedOutText = await signedOut.text()
    expect(signedOut.status).toBe(401)
    expect(signedOut.headers.get('content-type')).toContain('application/json')
    expect(JSON.parse(signedOutText)).toEqual({ error: 'You need to log in.' })

    const created = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Amina Keza',
        email: 'bridge@school.test',
        password: 'classroom-pass',
        role: 'student',
      }),
    })
    const createdText = await created.text()
    expect(created.status).toBe(201)
    expect(created.headers.get('content-type')).toContain('application/json')
    expect(JSON.parse(createdText).user).toMatchObject({ email: 'bridge@school.test', role: 'student' })
    const cookies = created.headers.getSetCookie()
    expect(cookies.some((value) => value.startsWith('ph_session='))).toBe(true)
    expect(cookies.some((value) => value.startsWith('ph_visitor='))).toBe(true)
  })
})
