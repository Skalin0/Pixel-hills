-- Accounts for the published site. The Express study server keeps its own SQLite file.

create table users (
  id text primary key,
  name text not null,
  email text not null,
  password_hash text not null,
  role text not null check (role in ('student', 'teacher', 'researcher')),
  created_at double precision not null
);

create unique index users_email_lower on users (lower(email));

create table sessions (
  token_hash text primary key,
  user_id text not null references users (id) on delete cascade,
  expires_at double precision not null
);

create index sessions_user on sessions (user_id);

create table courses (
  id text primary key,
  title text not null,
  description text not null,
  subject text not null check (subject in ('Chemistry', 'Biology', 'Physics', 'General')),
  teacher_id text not null references users (id),
  lessons_json text not null,
  created_at double precision not null
);

create index courses_teacher on courses (teacher_id);

create table enrollments (
  user_id text not null references users (id) on delete cascade,
  course_id text not null references courses (id) on delete cascade,
  enrolled_at double precision not null,
  primary key (user_id, course_id)
);

create index enrollments_course on enrollments (course_id);

create table auth_attempts (
  id bigserial primary key,
  bucket text not null,
  attempted_at double precision not null
);

create index auth_attempts_bucket on auth_attempts (bucket, attempted_at);
