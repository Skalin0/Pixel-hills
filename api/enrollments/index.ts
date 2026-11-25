import { handleEnrollments } from '../../src/hosted/routes'

// Named methods only. A default function is invoked as Node (req, res), and the JSON body is never sent.
export function GET(request: Request): Promise<Response> {
  return handleEnrollments(request)
}

export function POST(request: Request): Promise<Response> {
  return handleEnrollments(request)
}
