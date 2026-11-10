import 'dotenv/config'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DEMO_COURSES } from './demoCourses.ts'
import { migrate, openDatabase } from './db.ts'
import { readDemoAccounts, readServerEnv } from './env.ts'
import { hashPassword } from './passwords.ts'
import { countCourses, findUserWithPassword, insertCourse, insertUser } from './queries.ts'

// Creates development accounts and the starter courses.
// Safe to run again: existing emails are left alone, and courses are added only
// when the course table is empty. Passwords are read from .env and are not printed.
const env = readServerEnv()
const accounts = readDemoAccounts()
mkdirSync(dirname(env.databasePath), { recursive: true })
const db = openDatabase(env.databasePath)
migrate(db)

for (const account of accounts) {
  const existing = findUserWithPassword(db, account.email)
  if (existing) {
    console.log(`Already present: ${account.email} (${account.role})`)
    continue
  }
  const passwordHash = await hashPassword(account.password, env.bcryptRounds)
  const created = insertUser(db, {
    name: account.name,
    email: account.email,
    passwordHash,
    role: account.role,
  })
  if (created === 'exists') {
    console.log(`Already present: ${account.email} (${account.role})`)
    continue
  }
  console.log(`Created ${account.role}: ${account.email}`)
}

if (countCourses(db) === 0) {
  const teacher = findUserWithPassword(db, accounts.find((account) => account.role === 'teacher')?.email ?? '')
  if (!teacher) throw new Error('The demo teacher is missing, so courses were not seeded.')
  for (const course of DEMO_COURSES) {
    insertCourse(db, { ...course, teacherId: teacher.user.id })
  }
  console.log(`Created ${DEMO_COURSES.length} starter courses.`)
} else {
  console.log('Courses already exist, so none were added.')
}

db.close()
