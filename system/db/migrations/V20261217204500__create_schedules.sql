CREATE TABLE schedules (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  sessions JSONB NOT NULL DEFAULT '[]'::jsonb
);
