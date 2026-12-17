import { NextRequest, NextResponse } from 'next/server';
import { findPickedSessions } from '@/lib/picks';
import { getCurrentTime } from '@/lib/external';
import { buildCalendarFeed } from '@/lib/calendar';
import { notFoundResponse, internalErrorResponse } from '@/lib/errors';

const TOKEN_PATTERN = /^(att-[0-9a-f-]{36})(?:\.ics)?$/i;

/**
 * The subscription link from the use case: a calendar app fetches this on a
 * schedule, so the attendee's personal schedule stays current with no push
 * integration. Deliberately not cached — the feed must reflect fresh picks.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ scheduleId: string }> }
) {
  try {
    const { scheduleId } = await params;
    const match = TOKEN_PATTERN.exec(scheduleId);
    if (!match) {
      return notFoundResponse('Schedule does not exist.');
    }
    const attendeeToken = match[1];

    const sessions = await findPickedSessions(attendeeToken);
    if (sessions.length === 0) {
      return notFoundResponse('Schedule does not exist.');
    }

    const generatedAt = await getCurrentTime();
    const feed = buildCalendarFeed('My schedule', sessions, generatedAt);

    return new NextResponse(feed, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'inline; filename="schedule.ics"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}
