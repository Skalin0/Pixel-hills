const TEST_REQUEST =
  /answer key|correct (choice|answer|option)|which (choice|option) is (right|correct)|which (choice|option)|igisubizo|amahitamo nyayo|ikizamini|\b(pre-?test|post-?test|quiz|exam)\b|\boption [a-d]\b|\bchoice [a-d]\b|(?:^|\s)[a-d]\)/

const TEST_LEAK =
  /correct (choice|answer|option) is|the (right|correct) (one|letter) is|\boption [a-d]\b|\bchoice [a-d]\b|\b[a-d]\) is (correct|right)|\banswer is [a-d]\b|amahitamo nyayo|igisubizo nyacyo/

/** The student is asking for a scored answer rather than an explanation. */
export function asksForTestAnswer(message: string): boolean {
  return TEST_REQUEST.test(message.toLowerCase())
}

/** A model reply that picks an option or names the scored answer. */
export function leaksTestAnswer(message: string): boolean {
  return TEST_LEAK.test(message.toLowerCase())
}
