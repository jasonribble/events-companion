import { NextRequest, NextResponse } from 'next/server';
import { insertSchedule, findAllSchedules } from '@/lib/schedules';
import { badRequestResponse, validationErrorResponse, internalErrorResponse } from '@/lib/errors';
import { isRecord } from '@/lib/type-guards';

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json().catch(() => undefined);
    if (!isRecord(body)) {
      return badRequestResponse('Invalid request format');
    }

    const name = body.name;
    if (typeof name !== 'string' || name.trim() === '') {
      return validationErrorResponse([
        { field: 'name', message: 'Schedule name must not be empty' },
      ]);
    }

    const sessions = body.sessions;
    if (!Array.isArray(sessions)) {
      return validationErrorResponse([
        { field: 'sessions', message: 'Sessions must be a list' },
      ]);
    }

    const schedule = await insertSchedule({ name, sessions });

    return NextResponse.json(
      { id: Number(schedule.id), name: schedule.name, sessions: schedule.sessions },
      { status: 201, headers: { Location: `/api/schedules/${schedule.id}` } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}

export async function GET() {
  try {
    const schedules = await findAllSchedules();
    return NextResponse.json({
      schedules: schedules.map((s) => ({ id: Number(s.id), name: s.name, sessions: s.sessions })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}
