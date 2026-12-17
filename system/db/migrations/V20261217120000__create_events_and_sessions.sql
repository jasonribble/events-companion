CREATE TABLE events (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  starts_on DATE NOT NULL,
  ends_on DATE NOT NULL,
  place VARCHAR(255) NOT NULL,
  schedule_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT events_dates_ordered CHECK (ends_on >= starts_on)
);

CREATE TABLE sessions (
  id BIGSERIAL PRIMARY KEY,
  event_id BIGINT NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  room VARCHAR(255) NOT NULL,
  CONSTRAINT sessions_times_ordered CHECK (ends_at > starts_at),
  CONSTRAINT sessions_unique_slot UNIQUE (event_id, room, starts_at)
);

CREATE INDEX idx_sessions_event_schedule ON sessions (event_id, starts_at);

CREATE TABLE picks (
  id BIGSERIAL PRIMARY KEY,
  attendee_token VARCHAR(255) NOT NULL,
  session_id BIGINT NOT NULL REFERENCES sessions (id) ON DELETE CASCADE,
  picked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT picks_unique_attendee_session UNIQUE (attendee_token, session_id)
);

CREATE INDEX idx_picks_attendee ON picks (attendee_token);
