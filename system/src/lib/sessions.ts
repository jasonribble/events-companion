import { pool, SessionRow } from './db';

export async function insertSession(session: {
  eventId: number;
  title: string;
  startsAt: Date;
  endsAt: Date;
  room: string;
}): Promise<SessionRow> {
  const result = await pool.query<SessionRow>(
    `INSERT INTO sessions (event_id, title, starts_at, ends_at, room)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [session.eventId, session.title, session.startsAt, session.endsAt, session.room]
  );
  return result.rows[0];
}

export async function findSessionsByEvent(eventId: number): Promise<SessionRow[]> {
  const result = await pool.query<SessionRow>(
    'SELECT * FROM sessions WHERE event_id = $1 ORDER BY starts_at',
    [eventId]
  );
  return result.rows;
}

export async function sessionBelongsToEvent(sessionId: number, eventId: number): Promise<boolean> {
  const result = await pool.query(
    'SELECT 1 FROM sessions WHERE id = $1 AND event_id = $2',
    [sessionId, eventId]
  );
  return result.rowCount === 1;
}
