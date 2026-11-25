import { handleCourses } from '../../src/hosted/routes'

export function GET(request: Request): Promise<Response> {
  return handleCourses(request)
}

export function POST(request: Request): Promise<Response> {
  return handleCourses(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleCourses(request)
}
