import { NextRequest, NextResponse } from 'next/server';
import { findEventById, setSchedulePublished } from '@/lib/events';
import { findSessionsByEvent } from '@/lib/sessions';
import { generalValidationErrorResponse, notFoundResponse, internalErrorResponse } from '@/lib/errors';
import { parseEventId } from '@/lib/validation';

/** Makes the schedule visible to attendees (use case: Manage Sessions, step 5). */
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const id = parseEventId(eventId);
    if (id === null) {
      return notFoundResponse(`Event ${eventId} does not exist.`);
    }

    const event = await findEventById(id);
    if (!event) {
      return notFoundResponse(`Event ${eventId} does not exist.`);
    }

    const sessions = await findSessionsByEvent(id);
    if (sessions.length === 0) {
      return generalValidationErrorResponse('An event needs at least one session before its schedule can be published');
    }

    await setSchedulePublished(id, true);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}
