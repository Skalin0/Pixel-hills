import { handleLogout } from '../../src/hosted/routes'

export function POST(request: Request): Promise<Response> {
  return handleLogout(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleLogout(request)
}
