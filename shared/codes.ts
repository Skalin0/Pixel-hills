/** Case-insensitive match that does the same work for every wrong code of a given length. */
export function codesMatch(given: string, expected: string): boolean {
  const want = expected.trim().toLowerCase()
  if (!want) return false
  const have = given.trim().toLowerCase()
  let diff = have.length ^ want.length
  for (let index = 0; index < want.length; index += 1) {
    diff |= (have.charCodeAt(index) || 0) ^ want.charCodeAt(index)
  }
  return diff === 0
}
