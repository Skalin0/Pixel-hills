import bcrypt from 'bcryptjs'

export function hashPassword(password: string, rounds: number): Promise<string> {
  return bcrypt.hash(password, rounds)
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash)
}

/**
 * Used when the email is not in the database, so "no such user" takes about
 * as long as "wrong password". A constant string is hashed once per process.
 */
export function makeDummyHash(rounds: number): string {
  return bcrypt.hashSync('not-a-user-password', rounds)
}
