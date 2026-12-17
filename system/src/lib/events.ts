import { pool, EventRow } from './db';

export async function insertEvent(event: {
  name: string;
  startsOn: string;
  endsOn: string;
  place: string;
}): Promise<EventRow> {
  const result = await pool.query<EventRow>(
    `INSERT INTO events (name, starts_on, ends_on, place)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [event.name, event.startsOn, event.endsOn, event.place]
  );
  return result.rows[0];
}

export async function findEventById(id: number): Promise<EventRow | null> {
  const result = await pool.query<EventRow>('SELECT * FROM events WHERE id = $1', [id]);
  return result.rows[0] ?? null;
}

export async function findAllEvents(): Promise<EventRow[]> {
  const result = await pool.query<EventRow>('SELECT * FROM events ORDER BY starts_on, id');
  return result.rows;
}

export async function setSchedulePublished(id: number, published: boolean): Promise<void> {
  await pool.query('UPDATE events SET schedule_published = $1 WHERE id = $2', [published, id]);
}
