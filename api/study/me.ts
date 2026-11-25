import { handleStudyMe } from '../../src/hosted/routes'

export function GET(request: Request): Promise<Response> {
  return handleStudyMe(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleStudyMe(request)
}
