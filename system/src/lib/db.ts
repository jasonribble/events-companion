import { Pool } from 'pg';
import { envOrDefault } from './env';

export const pool = new Pool({
  host: envOrDefault('POSTGRES_DB_HOST', 'localhost'),
  port: Number.parseInt(envOrDefault('POSTGRES_DB_PORT', '5432'), 10),
  database: envOrDefault('POSTGRES_DB_NAME', 'app'),
  user: envOrDefault('POSTGRES_DB_USER', 'app'),
  password: envOrDefault('POSTGRES_DB_PASSWORD', 'app'),
});

export interface EventRow {
  id: number;
  name: string;
  starts_on: Date | string;
  ends_on: Date | string;
  place: string;
  schedule_published: boolean;
}

export interface SessionRow {
  id: number;
  event_id: number;
  title: string;
  starts_at: Date;
  ends_at: Date;
  room: string;
}

export interface ScheduleRow {
  id: number;
  name: string;
  sessions: unknown[];
}

// Releases the connection pool. Tests must call this before stopping a
// Testcontainers Postgres, otherwise the container shutdown surfaces as an
// unhandled "terminating connection due to administrator command" pool error.
export async function closePool(): Promise<void> {
  await pool.end();
}
