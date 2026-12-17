import { pool, ScheduleRow } from './db';

export async function insertSchedule(schedule: {
  name: string;
  sessions: unknown[];
}): Promise<ScheduleRow> {
  const result = await pool.query<ScheduleRow>(
    `INSERT INTO schedules (name, sessions)
     VALUES ($1, $2::jsonb)
     RETURNING *`,
    [schedule.name, JSON.stringify(schedule.sessions)]
  );
  return result.rows[0];
}

export async function findScheduleById(id: number): Promise<ScheduleRow | null> {
  const result = await pool.query<ScheduleRow>('SELECT * FROM schedules WHERE id = $1', [id]);
  return result.rows[0] ?? null;
}

export async function findAllSchedules(): Promise<ScheduleRow[]> {
  const result = await pool.query<ScheduleRow>('SELECT * FROM schedules ORDER BY id');
  return result.rows;
}
