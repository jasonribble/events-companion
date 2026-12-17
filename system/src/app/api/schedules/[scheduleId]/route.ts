import { NextRequest, NextResponse } from 'next/server';
import { findScheduleById } from '@/lib/schedules';
import { notFoundResponse, internalErrorResponse } from '@/lib/errors';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ scheduleId: string }> }
) {
  try {
    const { scheduleId } = await params;
    const id = Number(scheduleId);
    if (!Number.isInteger(id) || id <= 0) {
      return notFoundResponse('Schedule does not exist.');
    }

    const schedule = await findScheduleById(id);
    if (!schedule) {
      return notFoundResponse('Schedule does not exist.');
    }

    return NextResponse.json({
      id: Number(schedule.id),
      name: schedule.name,
      sessions: schedule.sessions,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}
