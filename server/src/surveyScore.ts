// Standard System Usability Scale (Brooke, 1996).
// Odd-numbered items are positive: the contribution is the answer minus 1.
// Even-numbered items are negative: the contribution is 5 minus the answer.
// The ten contributions sum to 0–40, then multiply by 2.5 to get 0–100.

export function susScore(answers: readonly number[]): number {
  if (answers.length !== 10) throw new Error('The usability scale has 10 items.')
  let total = 0
  for (let index = 0; index < answers.length; index += 1) {
    const value = answers[index]
    if (value === undefined || !Number.isInteger(value) || value < 1 || value > 5) {
      throw new Error('Each usability answer must be a whole number from 1 to 5.')
    }
    const positive = index % 2 === 0
    total += positive ? value - 1 : 5 - value
  }
  return total * 2.5
}
