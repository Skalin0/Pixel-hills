-- Phase 5: one survey response per participant. The id is the anonymous participant id.

CREATE TABLE survey_responses (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL UNIQUE REFERENCES participants (id),
  form TEXT NOT NULL CHECK (form IN ('lab', 'control')),
  answers_json TEXT NOT NULL,
  sus_score REAL,
  submitted_at INTEGER NOT NULL,
  CHECK (
    (form = 'lab' AND sus_score IS NOT NULL AND sus_score >= 0 AND sus_score <= 100)
    OR (form = 'control' AND sus_score IS NULL)
  )
);

CREATE INDEX idx_survey_participant ON survey_responses (participant_id);
