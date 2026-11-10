-- Phase 1 tables. Later phases add research tables in new migration files.

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'researcher')),
  created_at INTEGER NOT NULL
);

CREATE TABLE courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  subject TEXT NOT NULL CHECK (subject IN ('Chemistry', 'Biology', 'Physics', 'General')),
  teacher_id TEXT NOT NULL REFERENCES users (id),
  lessons_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE enrollments (
  user_id TEXT NOT NULL REFERENCES users (id),
  course_id TEXT NOT NULL REFERENCES courses (id) ON DELETE CASCADE,
  enrolled_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id)
);

CREATE INDEX idx_courses_teacher ON courses (teacher_id);
CREATE INDEX idx_enrollments_course ON enrollments (course_id);
