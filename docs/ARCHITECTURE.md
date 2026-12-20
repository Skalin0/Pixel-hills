# Pixel Hills architecture

This note is the design description for the study platform. The research question is whether an interactive virtual lab improves understanding of lab-based science compared with textbook-only study. The design is a quasi-experiment: the same pre-test, a different study activity, then the same post-test.

## System overview

The browser is a React application built with Vite. In development it runs on port 5194 and proxies `/api` to an Express server on port 5195. The server stores everything in one SQLite file, `data/pixel-hills.sqlite`. Passwords are hashed with bcrypt. A login sets an httpOnly cookie, `ph_session`, which holds a signed JWT. The token contains the user id only. Each request loads the role from SQLite, so the browser cannot grant itself a role.

The learning modules (periodic table, reaction lab, body explorer, physics simulations, and the Rwanda map) run in the browser. The study rules do not. Consent, group assignment, tests, the activity log, the survey, and the export are enforced by the API.

The published host does not run this Express process. Sign-up, login, courses, and enrollment there use Postgres (`migrations/001_accounts.sql`) and answer JSON from the functions under `api/`. `GET /api/study/me` on that host says consent is not required, so a new student can use the labs. One visitor can create 3 accounts an hour, and the site accepts 40 new accounts an hour. Consent, tests, the survey, and exports still run only when the Express server is the API.

The lab tutor is a `POST /api/tutor` call. The server refuses a test answer and a question that belongs to another subject before any model is called. Gemini is used only when `GEMINI_API_KEY` is set and the caller is a signed-in lab student or teacher, or sent the class code in `TUTOR_CLASS_CODE`. A saved class code shorter than 6 characters is ignored. Ten wrong class codes in an hour lock that visitor out of Gemini, and eighty wrong class codes in an hour pause Gemini for visitors. It writes the explanation from the question, one earlier turn, and the closest lab notes. The key is not sent to the browser. A reply that leaves the subject or names a correct option is replaced. Without a key, a code, or room under the limits, the server uses the same lab notes the page used before. A question the notes do not cover is not sent to an outside reference. A student in the textbook group receives a short refusal and the model is not called. The tutor button is hidden for that group and on the consent page. The rules live in `src/tutor/service.ts`, which the Express route and the published edge function (`api/tutor.ts`) both call.

Joining the study needs `STUDY_JOIN_CODE`. In production with no code, `POST /api/study/consent` returns 403 `study_closed`. Event batches are limited per account, and each participant can store at most 20,000 events.

A logged-out visitor can open the simulations. A logged-in control student cannot open the reaction lab, the body explorer, or physics: the API returns 403 `control_group` and the page shows the textbook materials instead. Teachers and researchers are not in a study group and can open the modules. Geography is not one of the gated modules.

A production build can register a service worker (`public/sw.js`). It caches the app shell and same-origin files. It does not cache `/api`. Quiz answers wait in the browser until Submit reaches the server. One copy is kept per attempt. A second submit of a test the server already stored is rejected with 409 `already_submitted`, and the browser treats that as success.

## Data flow of the study

1. **Account.** The student registers. The row in `users` stores the name, email, and password hash. This row is the identity used to log in. It is not the id used in the analysis.
2. **Consent.** The student reads `content/consent.json` and posts the version string. The first acceptance creates a row in `participants` with an anonymous id such as `P-0001`, and a row in `consent_records`. A later acceptance of a new version adds another consent row and does not change the group. A wrong version is rejected.
3. **Group.** The single `assignment_policy` row decides the arm. `random` gives the next student the arm that currently has fewer people. A tie is a coin flip. `manual` puts every new student in the chosen arm, which is how a whole class is assigned. A researcher can later move one participant; that move is recorded as `manual`. The group is lab or control.
4. **Pre-test.** The post-test is locked. Starting the pre-test stores a shuffle seed, the question order, and the option order. The browser receives the prompts and the shuffled choices. It does not receive `correctIndex` or the explanations. The student can submit the pre-test once. The score is the number of correct choices after the shuffle is undone. Practice tests are separate, can be repeated, and are omitted from the export.
5. **Learning.** The lab group uses the interactive modules. The control group uses the textbook page. Both can send activity events. Events are stored under the anonymous id. Active time counts only while the tab is visible and the page has been used in the last 60 seconds. The quiz clock is different: it is submit time minus start time, including time away from the page.
6. **Post-test.** It uses the same question ids as the pre-test, in a new order. It unlocks only after the pre-test is submitted. It can be submitted once. The student sees “submitted”, not the score and not the answers.
7. **Survey.** It unlocks after the post-test. The lab form includes the ten System Usability Scale items, three extra Likert items, and optional comments. The server computes the 0–100 score. The control form has no usability score. One response is stored. Sending it sets the participant status to `completed`. The student does not see the score. Comments are stored and are not shown on the dashboard.
8. **Export.** A researcher downloads CSV files and a group summary. Gain is the post score minus the pre score, and only when both exist. Means use submitted tests. The sample standard deviation uses n − 1 and needs at least two scores. The files contain participant ids, not names or emails. `scripts/analysis.py` reads the test-score file and prints a normality check, Welch's t-test or a Mann-Whitney U test, and Cohen's d (lab mean gain minus control mean gain).

## Entity diagram

`users` is the login table. Every research table hangs off `participants`, whose primary key is the anonymous id. `assignment_policy` is a single row and has no foreign key.

```mermaid
erDiagram
  users ||--o| participants : "user_id"
  users ||--o{ consent_records : "user_id"
  participants ||--o{ consent_records : "participant_id"
  participants ||--o{ test_attempts : "participant_id"
  test_attempts ||--o{ test_answers : "attempt_id"
  participants ||--o{ events : "participant_id"
  participants ||--o| survey_responses : "participant_id"
  users ||--o{ courses : "teacher_id"
  users ||--o{ enrollments : "user_id"
  courses ||--o{ enrollments : "course_id"

  users {
    text id PK
    text email UK
    text password_hash
    text role
  }
  participants {
    text id PK
    text user_id UK
    text study_group
    text assignment_method
    text status
  }
  consent_records {
    text id PK
    text version
    integer accepted_at
  }
  test_attempts {
    text id PK
    text kind
    text shuffle_seed
    integer score
    integer submitted_at
  }
  test_answers {
    text attempt_id PK
    text question_id PK
    integer selected_index
    integer correct
  }
  events {
    text id PK
    text type
    text payload_json
    integer timestamp
  }
  survey_responses {
    text id PK
    text participant_id UK
    text form
    real sus_score
  }
  assignment_policy {
    integer id PK
    text mode
    text manual_group
  }
  courses {
    text id PK
    text teacher_id FK
  }
  enrollments {
    text user_id PK
    text course_id PK
  }
```

The unique index on `test_attempts (participant_id, kind)` applies only where `kind` is `pre` or `post`. Practice attempts are not unique. `survey_responses.participant_id` is unique, so the survey can be sent once.

## API

All bodies are checked with zod. Unless noted, a missing or invalid session returns 401. A role that is not allowed returns 403.

| Method | Path | Who | What it does |
| --- | --- | --- | --- |
| GET | `/api/health` | anyone | `{ ok: true }` |
| POST | `/api/auth/register` | anyone | Create a student or teacher. Sets the cookie. |
| POST | `/api/auth/login` | anyone | Same error for an unknown email and a wrong password. |
| POST | `/api/auth/logout` | anyone | Clears the cookie. |
| GET | `/api/auth/me` | signed in | The current user. |
| GET | `/api/courses` | signed in | Course list. |
| POST | `/api/courses` | teacher, researcher | Create a course. |
| DELETE | `/api/courses/:id` | teacher, researcher | A teacher can delete only their own course. |
| GET | `/api/enrollments` | signed in | That person's own enrollments. |
| POST | `/api/enrollments` | student | Join a course. |
| DELETE | `/api/enrollments/:courseId` | student | Leave a course. |
| GET | `/api/study/consent-form` | signed in | The current consent text and version. |
| GET | `/api/study/me` | signed in | Whether consent is still required, and the participant if one exists. |
| POST | `/api/study/consent` | student | Accept the current version. The first acceptance needs the study code and creates the participant. |
| GET | `/api/study/materials` | signed in | Textbook pages. |
| GET | `/api/study/modules/:module` | see note | 401 if logged out, 403 `consent_required` or `control_group`, 200 if allowed. Module is `reaction-lab`, `biology`, or `physics`. |
| GET | `/api/tests/status` | student | Pre, post, and practice state. |
| POST | `/api/tests/start` | student | Start or resume pre or post, or start a new practice. |
| GET | `/api/tests/:id` | student | Open paper, or a closed result with no answers. |
| PUT | `/api/tests/:id/answers` | student | Save one choice. |
| POST | `/api/tests/:id/submit` | student | Score and close. Pre and post return `{ submitted: true }` only. |
| POST | `/api/events` | student | Accept a batch. Repeated ids are ignored. |
| GET | `/api/survey` | student | Locked, ready, or already submitted. |
| POST | `/api/survey` | student | Store one response. |
| POST | `/api/tutor` | anyone, except the textbook group | Explain the open subject. Gemini needs a signed-in lab student or teacher, or the class code. Rate-limited. A textbook-group student receives a refusal and the model is not called. |
| GET | `/api/researcher/participants` | researcher | Anonymous ids, groups, consent. No names. |
| GET | `/api/researcher/time-on-task` | researcher | Active milliseconds by module. |
| GET | `/api/researcher/surveys` | researcher | Scores only. Comments stay out of this list. |
| GET | `/api/researcher/summary` | researcher | Group size, mean, and sample standard deviation. |
| GET | `/api/researcher/export/:file` | researcher | CSV. `file` is `participants`, `tests`, `responses`, `events`, or `surveys`. |
| GET | `/api/researcher/assignment` | researcher | Current assignment policy. |
| PUT | `/api/researcher/assignment` | researcher | Set random, or manual for one group. |
| PATCH | `/api/researcher/participants/:participantId` | researcher | Move one participant. |

Login and registration are rate-limited, and so are event batches and tutor questions.
