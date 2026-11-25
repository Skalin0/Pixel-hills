import { handleCourseItem } from '../../src/hosted/routes'

export function DELETE(request: Request): Promise<Response> {
  return handleCourseItem(request)
}

export default function handler(request: Request): Promise<Response> {
  return handleCourseItem(request)
}
