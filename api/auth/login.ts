import { handleLogin } from '../../src/hosted/routes'

export function POST(request: Request): Promise<Response> {
  return handleLogin(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleLogin(request)
}
