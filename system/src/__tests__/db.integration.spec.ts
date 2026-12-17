import { Client } from 'pg';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import * as fs from 'fs';
import * as path from 'path';

// Canonical schema — the same migrations Flyway applies (system/db/migrations).
// Applied to the throwaway container so the test exercises the real DDL.
const MIGRATIONS_DIR = path.resolve(__dirname, '../../db/migrations');

async function applyMigrations(
  container: StartedPostgreSqlContainer,
): Promise<void> {
  const client = new Client({
    host: container.getHost(),
    port: container.getPort(),
    user: container.getUsername(),
    password: container.getPassword(),
    database: container.getDatabase(),
  });
  await client.connect();
  try {
    const files = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith('.sql'))
      .sort();
    for (const file of files) {
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      await client.query(sql);
    }
  } finally {
    await client.end();
  }
}

describe('db adapter [integration]', () => {
  let postgres: StartedPostgreSqlContainer;
  let db: typeof import('../lib/db');
  let events: typeof import('../lib/events');
  let sessions: typeof import('../lib/sessions');
  let picks: typeof import('../lib/picks');

  beforeAll(async () => {
    postgres = await new PostgreSqlContainer('postgres:16-alpine')
      .withDatabase('app')
      .withUsername('app')
      .withPassword('app')
      .start();

    await applyMigrations(postgres);

    // Set env BEFORE importing db.ts: its pg Pool is built at module-load time
    // from these vars, so the dynamic import must come after they are set.
    process.env.POSTGRES_DB_HOST = postgres.getHost();
    process.env.POSTGRES_DB_PORT = String(postgres.getPort());
    process.env.POSTGRES_DB_NAME = postgres.getDatabase();
    process.env.POSTGRES_DB_USER = postgres.getUsername();
    process.env.POSTGRES_DB_PASSWORD = postgres.getPassword();

    db = await import('../lib/db');
    events = await import('../lib/events');
    sessions = await import('../lib/sessions');
    picks = await import('../lib/picks');
  }, 120_000);

  afterAll(async () => {
    // Close the pg pool before stopping the container, else the shutdown
    // surfaces as an unhandled "terminating connection due to administrator
    // command" error and fails the suite.
    if (db) {
      await db.closePool();
    }
    if (postgres) {
      await postgres.stop();
    }
  }, 60_000);

  it('creates an event and stores its sessions', async () => {
    const event = await events.insertEvent({
      name: 'Developer Summit',
      startsOn: '2026-09-01',
      endsOn: '2026-09-02',
      place: 'Lisbon',
    });

    await sessions.insertSession({
      eventId: event.id,
      title: 'Opening Keynote',
      startsAt: new Date('2026-09-01T09:00:00Z'),
      endsAt: new Date('2026-09-01T10:00:00Z'),
      room: 'Main Hall',
    });

    const onSchedule = await sessions.findSessionsByEvent(event.id);

    expect(onSchedule).toHaveLength(1);
    expect(onSchedule[0].title).toBe('Opening Keynote');
    expect(event.schedule_published).toBe(false);
  });

  it('keeps an attendee\'s picks in their personal schedule', async () => {
    const event = await events.insertEvent({
      name: 'Design Week',
      startsOn: '2026-10-05',
      endsOn: '2026-10-05',
      place: 'Berlin',
    });
    const talk = await sessions.insertSession({
      eventId: event.id,
      title: 'Designing for calendars',
      startsAt: new Date('2026-10-05T13:00:00Z'),
      endsAt: new Date('2026-10-05T14:00:00Z'),
      room: 'Room B',
    });

    await picks.pickSession('att-1', talk.id);
    // Picking twice is idempotent — the feed must not show duplicates.
    await picks.pickSession('att-1', talk.id);

    const personal = await picks.findPickedSessions('att-1');

    expect(personal.map((s) => s.title)).toEqual(['Designing for calendars']);
  });

  it('rejects a second session in the same room at the same time', async () => {
    const event = await events.insertEvent({
      name: 'Clash Day',
      startsOn: '2026-11-01',
      endsOn: '2026-11-01',
      place: 'Online',
    });
    const slot = {
      eventId: event.id,
      startsAt: new Date('2026-11-01T09:00:00Z'),
      endsAt: new Date('2026-11-01T10:00:00Z'),
      room: 'Room 1',
    };

    await sessions.insertSession({ ...slot, title: 'First' });
    await expect(sessions.insertSession({ ...slot, title: 'Second' })).rejects.toThrow();
  });
});
