import { handleStudyModule } from '../../../src/hosted/routes'

export function GET(request: Request): Promise<Response> {
  return handleStudyModule(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleStudyModule(request)
}
