# Ethics and data

This note says what Pixel Hills stores for the study, how the analysis stays anonymous, where the data sits, and how one person's data can be deleted on request. It is a description of this software. It is not an ethics approval.

## What is collected

**Account.** Name, email, password hash, role (`student`, `teacher`, or `researcher`), and the time the account was created. The password is never stored in plain text and is never written to a log.

**Consent.** The version string from `content/consent.json` and the time it was accepted. Accepting a new version adds another row. It does not change the study group.

**Participant.** An anonymous id of the form `P-0001`, the study group (`lab` or `control`), whether the group was assigned at random or by hand, the assignment time, and the status (`in_progress` or `completed`). The participant row points at the user row so the same person can log in again. That link is how a deletion request is matched to an email. The analysis files do not include it.

**Tests.** For each attempt: kind (`pre`, `post`, or `practice`), optional practice topic, shuffle seed, question order, option order, start time, submit time, duration, score, and score maximum. Each answer stores the original choice index and whether it was correct. Explanations stay in the question files and are not sent to the browser. Pre-test and post-test scores are not shown to the student.

**Activity.** Events for module open, module close, active time, element selected, reaction run, projectile run, organ clicked, and system selected. The payload is a fixed set of fields. Extra fields, including a name, are dropped. Active time is recorded only while the tab is visible and the page has been used in the last 60 seconds.

**Survey.** One response. The lab form stores the ten usability answers, three extra scale answers, up to three comments, and the 0–100 usability score. The control form stores four scale answers and one optional comment, and no usability score. A comment is free text. A student might type a name. Comments are not shown on the researcher dashboard. They are included in the survey CSV.

**Courses.** Course titles and enrollments belong to the classroom tools, not to the pre/post comparison. An enrollment is stored under the user id.

**Tutor.** The question text is not stored in SQLite. Without Gemini, the reply is built on the server from the lab notes. The question is not sent to Wikipedia. Google receives a question only when `GEMINI_API_KEY` is set and the student is a signed-in lab student or teacher, or typed the class code. The tutor says so in its first message. The server then sends the question, the subject, the language, one earlier turn, and the closest lab notes. It does not send the name, the email, or the participant id. Google's free tier may use that text to improve Google's products. Give out the class code, or put a cohort in the lab group with a key set, only where that use is acceptable. The textbook group cannot open the tutor, and the server does not call the model for that group.

**Enrollment.** A student joins the study only with the study code. A production server without `STUDY_JOIN_CODE` enrolls no one, so a public copy of the site does not collect research data from strangers.

The browser also keeps, on that device only, the language choice, a queue of unsent events, unsaved quiz answers, and at most one unsent test submission. Those values are not on the server until the request succeeds.

## How anonymity is maintained

Research rows use `participants.id`. Exports and the researcher screens list that id, the group, scores, times, and survey fields. They do not list the name, the email, or `user_id`.

The session cookie identifies the user so the server can find the participant. The researcher API never returns the user record for a participant.

Two limits matter for a dissertation:

- The operator of the database can still join `participants.user_id` to `users.email`. Anonymity here means the analysis files and the researcher dashboard are anonymous, not that the server is incapable of linking an account.
- A survey comment can identify someone if the student writes a name. Treat the survey CSV as identifiable and keep it private.

Practice tests are stored but left out of the test and response exports.

## Where it is stored

The server keeps one SQLite file, by default `data/pixel-hills.sqlite`. While the server is running the file is in WAL mode, so `pixel-hills.sqlite-wal` and `pixel-hills.sqlite-shm` may sit beside it. The file is not committed to git.

The session cookie is httpOnly. In production it is also marked secure, so the site must be served over HTTPS or the browser will not keep the login.

Question wording, consent text, textbook pages, and survey prompts live in `content/` as files, not as student responses.

Downloaded CSV files sit wherever the researcher saves them. Those copies are not deleted by anything the server does.

## How to delete one person on request

There is no delete button. Deletion is a database change made by the person who holds the file. Stop the API first so a request cannot write during the delete. Copy the database with the backup command in `docs/DEPLOYMENT.md` before changing it.

Find the account by email, then delete the research rows before the user row. Foreign keys are enforced, so the order matters. Replace the email in this transaction:

```sql
BEGIN;
CREATE TEMP TABLE gone AS
  SELECT id AS user_id FROM users WHERE email = 'student@example.com' COLLATE NOCASE;

DELETE FROM test_answers
 WHERE attempt_id IN (
   SELECT a.id FROM test_attempts a
   JOIN participants p ON p.id = a.participant_id
   JOIN gone ON gone.user_id = p.user_id
 );
DELETE FROM test_attempts
 WHERE participant_id IN (SELECT id FROM participants WHERE user_id IN (SELECT user_id FROM gone));
DELETE FROM events
 WHERE participant_id IN (SELECT id FROM participants WHERE user_id IN (SELECT user_id FROM gone));
DELETE FROM survey_responses
 WHERE participant_id IN (SELECT id FROM participants WHERE user_id IN (SELECT user_id FROM gone));
DELETE FROM consent_records WHERE user_id IN (SELECT user_id FROM gone);
DELETE FROM participants WHERE user_id IN (SELECT user_id FROM gone);
DELETE FROM enrollments WHERE user_id IN (SELECT user_id FROM gone);
DELETE FROM users WHERE id IN (SELECT user_id FROM gone);
COMMIT;
```

Check the result. `SELECT changes()` is not enough across several statements. After the commit, `SELECT id FROM users WHERE email = 'student@example.com'` should return nothing.

Also delete any CSV that contains that participant id, and ask the student to clear the site data in the browser. The language setting and any unsent quiz queue live only on that device. A backup made before the deletion still contains the rows. Delete or replace those backups if the request covers them.

A course the person created as a teacher is not removed by the statements above, because other students may be enrolled. Delete that course from the teacher dashboard first if it should go as well.
