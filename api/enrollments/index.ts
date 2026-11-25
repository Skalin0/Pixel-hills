import { handleEnrollments } from '../../src/hosted/routes'

export function GET(request: Request): Promise<Response> {
  return handleEnrollments(request)
}

export function POST(request: Request): Promise<Response> {
  return handleEnrollments(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleEnrollments(request)
}
