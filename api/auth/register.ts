import { handleRegister } from '../../src/hosted/routes'

export function POST(request: Request): Promise<Response> {
  return handleRegister(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleRegister(request)
}
