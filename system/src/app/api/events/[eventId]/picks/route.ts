import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { findEventById } from '@/lib/events';
import { sessionBelongsToEvent } from '@/lib/sessions';
import { pickSession } from '@/lib/picks';
import { badRequestResponse, validationErrorResponse, notFoundResponse, internalErrorResponse } from '@/lib/errors';
import { isRecord } from '@/lib/type-guards';
import { parseEventId } from '@/lib/validation';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const id = parseEventId(eventId);
    if (id === null) {
      return notFoundResponse(`Event ${eventId} does not exist.`);
    }

    const event = await findEventById(id);
    if (!event?.schedule_published) {
      return notFoundResponse(`Event ${eventId} does not have a published schedule.`);
    }

    const body: unknown = await request.json().catch(() => undefined);
    if (!isRecord(body)) {
      return badRequestResponse('Invalid request format');
    }

    const rawSessionId = body.sessionId;
    const sessionId = typeof rawSessionId === 'number' ? rawSessionId : Number(rawSessionId);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return validationErrorResponse([{ field: 'sessionId', message: 'Session id must be a positive integer' }]);
    }

    if (!(await sessionBelongsToEvent(sessionId, id))) {
      return validationErrorResponse([
        { field: 'sessionId', message: `Session ${sessionId} is not on the schedule of event ${id}` },
      ]);
    }

    const attendeeToken = `att-${crypto.randomUUID()}`;
    await pickSession(attendeeToken, sessionId);

    return NextResponse.json(
      {
        attendeeToken,
        sessionId,
        calendarFeedPath: `/api/schedules/${attendeeToken}.ics`,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}
