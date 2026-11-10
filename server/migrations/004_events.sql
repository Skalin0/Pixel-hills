-- Phase 4: interaction log. Rows use participants.id, never a name or email.

CREATE TABLE events (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants (id),
  type TEXT NOT NULL CHECK (type IN (
    'module_opened',
    'module_closed',
    'module_time',
    'element_selected',
    'reaction_run',
    'projectile_run',
    'organ_clicked',
    'system_selected'
  )),
  payload_json TEXT NOT NULL,
  timestamp INTEGER NOT NULL
);

CREATE INDEX idx_events_participant ON events (participant_id, type);
