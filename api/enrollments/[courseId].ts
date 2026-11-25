import { handleEnrollmentItem } from '../../src/hosted/routes'

// Named method only. A default function is invoked as Node (req, res), and the JSON body is never sent.
export function DELETE(request: Request): Promise<Response> {
  return handleEnrollmentItem(request)
}
