import { pool, SessionRow } from './db';

export async function pickSession(attendeeToken: string, sessionId: number): Promise<void> {
  // Re-picking a session is idempotent: the attendee already has it, so keep the
  // original pick rather than failing. This keeps the calendar feed stable.
  await pool.query(
    `INSERT INTO picks (attendee_token, session_id)
     VALUES ($1, $2)
     ON CONFLICT (attendee_token, session_id) DO NOTHING`,
    [attendeeToken, sessionId]
  );
}

export async function findPickedSessions(attendeeToken: string): Promise<SessionRow[]> {
  const result = await pool.query<SessionRow>(
    `SELECT s.*
       FROM sessions s
       JOIN picks p ON p.session_id = s.id
      WHERE p.attendee_token = $1
      ORDER BY s.starts_at`,
    [attendeeToken]
  );
  return result.rows;
}
