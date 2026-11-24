import type { Passage, Subject } from '../passages'

// Notes are imported by the Express server and the hosted tutor function as well as the browser,
// so these files hold plain strings only: no React, CSS, or browser APIs.
export function note(
  subject: Subject,
  title: string,
  titleRw: string,
  body: string,
  bodyRw: string,
  ask: string,
  askRw: string,
  aliases: string[] = [],
): Passage {
  return { subject, title, titleRw, body, bodyRw, ask, askRw, aliases }
}
