import { NextRequest, NextResponse } from 'next/server';
import { findEventById } from '@/lib/events';
import { insertSession } from '@/lib/sessions';
import { badRequestResponse, validationErrorResponse, notFoundResponse, internalErrorResponse } from '@/lib/errors';
import { isRecord } from '@/lib/type-guards';
import { validateAddSessionRequest, parseEventId } from '@/lib/validation';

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
    if (!event) {
      return notFoundResponse(`Event ${eventId} does not exist.`);
    }

    const body: unknown = await request.json().catch(() => undefined);
    if (!isRecord(body)) {
      return badRequestResponse('Invalid request format');
    }

    const fieldErrors = validateAddSessionRequest(body);
    if (fieldErrors.length > 0) {
      return validationErrorResponse(fieldErrors);
    }

    const session = await insertSession({
      eventId: id,
      title: (body.title as string).trim(),
      startsAt: new Date(body.startsAt as string),
      endsAt: new Date(body.endsAt as string),
      room: (body.room as string).trim(),
    });

    return NextResponse.json(
      {
        id: session.id,
        eventId: session.event_id,
        title: session.title,
        startsAt: session.starts_at.toISOString(),
        endsAt: session.ends_at.toISOString(),
        room: session.room,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}
