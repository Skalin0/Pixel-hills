import { handleMe } from '../../src/hosted/routes'

export function GET(request: Request): Promise<Response> {
  return handleMe(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleMe(request)
}
