-- Phase 3: pre-test, post-test, and practice attempts.
-- Attempts belong to participants.id, not to a name or email.

CREATE TABLE test_attempts (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants (id),
  kind TEXT NOT NULL CHECK (kind IN ('pre', 'post', 'practice')),
  topic TEXT,
  shuffle_seed TEXT NOT NULL,
  question_order_json TEXT NOT NULL,
  option_orders_json TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  submitted_at INTEGER,
  duration_ms INTEGER,
  score INTEGER,
  score_max INTEGER
);

-- A student can have only one pre-test and one post-test. Practice stays repeatable.
CREATE UNIQUE INDEX idx_formal_test_once
ON test_attempts (participant_id, kind)
WHERE kind IN ('pre', 'post');

CREATE INDEX idx_attempts_participant ON test_attempts (participant_id, kind);

CREATE TABLE test_answers (
  attempt_id TEXT NOT NULL REFERENCES test_attempts (id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  selected_index INTEGER NOT NULL,
  correct INTEGER CHECK (correct IN (0, 1)),
  PRIMARY KEY (attempt_id, question_id)
);
