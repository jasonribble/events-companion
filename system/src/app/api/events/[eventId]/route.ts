import { NextRequest, NextResponse } from 'next/server';
import { findEventById } from '@/lib/events';
import { findSessionsByEvent } from '@/lib/sessions';
import { notFoundResponse, internalErrorResponse } from '@/lib/errors';
import { parseEventId } from '@/lib/validation';
import { toIsoDate } from '@/lib/dates';

/**
 * The public schedule. Attendees can only open it once the coordinator has
 * published it; an unpublished schedule is treated as not existing so that a
 * draft never leaks to attendees.
 */
export async function GET(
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
    if (!event?.schedule_published) {
      return notFoundResponse(`Event ${eventId} does not have a published schedule.`);
    }

    const sessions = await findSessionsByEvent(id);

    return NextResponse.json({
      id: event.id,
      name: event.name,
      startsOn: toIsoDate(event.starts_on),
      endsOn: toIsoDate(event.ends_on),
      place: event.place,
      sessions: sessions.map((s) => ({
        id: s.id,
        title: s.title,
        startsAt: s.starts_at.toISOString(),
        endsAt: s.ends_at.toISOString(),
        room: s.room,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}
