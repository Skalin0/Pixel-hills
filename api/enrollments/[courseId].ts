import { handleEnrollmentItem } from '../../src/hosted/routes'

export function DELETE(request: Request): Promise<Response> {
  return handleEnrollmentItem(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleEnrollmentItem(request)
}
