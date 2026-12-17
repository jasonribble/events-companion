import { NextRequest, NextResponse } from 'next/server';
import { insertEvent, findAllEvents } from '@/lib/events';
import { badRequestResponse, validationErrorResponse, internalErrorResponse } from '@/lib/errors';
import { isRecord } from '@/lib/type-guards';
import { validateCreateEventRequest } from '@/lib/validation';
import { toIsoDate } from '@/lib/dates';

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json().catch(() => undefined);
    if (!isRecord(body)) {
      return badRequestResponse('Invalid request format');
    }

    const fieldErrors = validateCreateEventRequest(body);
    if (fieldErrors.length > 0) {
      return validationErrorResponse(fieldErrors);
    }

    const event = await insertEvent({
      name: (body.name as string).trim(),
      startsOn: (body.startsOn as string).trim(),
      endsOn: (body.endsOn as string).trim(),
      place: (body.place as string).trim(),
    });

    return NextResponse.json(
      {
        id: event.id,
        name: event.name,
        startsOn: toIsoDate(event.starts_on),
        endsOn: toIsoDate(event.ends_on),
        place: event.place,
      },
      { status: 201, headers: { Location: `/api/events/${event.id}` } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}

export async function GET() {
  try {
    const events = await findAllEvents();
    return NextResponse.json({
      events: events.map((e) => ({
        id: e.id,
        name: e.name,
        startsOn: toIsoDate(e.starts_on),
        endsOn: toIsoDate(e.ends_on),
        place: e.place,
        schedulePublished: e.schedule_published,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return internalErrorResponse(message);
  }
}
