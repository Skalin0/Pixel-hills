-- Phase 2: consent, anonymous participants, and lab/control assignment.
-- Research responses must use participants.id, never users.name or users.email.

CREATE TABLE participants (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users (id),
  study_group TEXT NOT NULL CHECK (study_group IN ('lab', 'control')),
  assignment_method TEXT NOT NULL CHECK (assignment_method IN ('random', 'manual')),
  assigned_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed'))
);

CREATE TABLE consent_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id),
  participant_id TEXT NOT NULL REFERENCES participants (id),
  version TEXT NOT NULL,
  accepted_at INTEGER NOT NULL
);

CREATE INDEX idx_consent_participant ON consent_records (participant_id, accepted_at);

-- One row. mode "manual" assigns every new student to manual_group (a whole class).
-- mode "random" gives the next student the group that currently has fewer people.
CREATE TABLE assignment_policy (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  mode TEXT NOT NULL CHECK (mode IN ('random', 'manual')),
  manual_group TEXT CHECK (manual_group IN ('lab', 'control')),
  updated_at INTEGER NOT NULL
);

INSERT INTO assignment_policy (id, mode, manual_group, updated_at)
VALUES (1, 'random', NULL, 0);
