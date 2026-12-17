import { FieldError } from './errors';

function isBlank(value: unknown): boolean {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

function isIsoDate(value: unknown): boolean {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim());
}

function isIsoTimestamp(value: unknown): boolean {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

export function validateCreateEventRequest(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];

  if (isBlank(body.name)) {
    errors.push({ field: 'name', message: 'Event name must not be empty' });
  }
  if (isBlank(body.startsOn)) {
    errors.push({ field: 'startsOn', message: 'Start date must not be empty' });
  } else if (!isIsoDate(body.startsOn)) {
    errors.push({ field: 'startsOn', message: 'Start date must be a date (YYYY-MM-DD)' });
  }
  if (isBlank(body.endsOn)) {
    errors.push({ field: 'endsOn', message: 'End date must not be empty' });
  } else if (!isIsoDate(body.endsOn)) {
    errors.push({ field: 'endsOn', message: 'End date must be a date (YYYY-MM-DD)' });
  }
  if (isIsoDate(body.startsOn) && isIsoDate(body.endsOn)
      && (body.endsOn as string) < (body.startsOn as string)) {
    errors.push({ field: 'endsOn', message: 'End date must not be before the start date' });
  }
  if (isBlank(body.place)) {
    errors.push({ field: 'place', message: 'Place must not be empty' });
  }

  return errors;
}

export function validateAddSessionRequest(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];

  if (isBlank(body.title)) {
    errors.push({ field: 'title', message: 'Session title must not be empty' });
  }
  if (isBlank(body.startsAt)) {
    errors.push({ field: 'startsAt', message: 'Start time must not be empty' });
  } else if (!isIsoTimestamp(body.startsAt)) {
    errors.push({ field: 'startsAt', message: 'Start time must be a timestamp' });
  }
  if (isBlank(body.endsAt)) {
    errors.push({ field: 'endsAt', message: 'End time must not be empty' });
  } else if (!isIsoTimestamp(body.endsAt)) {
    errors.push({ field: 'endsAt', message: 'End time must be a timestamp' });
  }
  if (isIsoTimestamp(body.startsAt) && isIsoTimestamp(body.endsAt)
      && Date.parse(body.endsAt as string) <= Date.parse(body.startsAt as string)) {
    errors.push({ field: 'endsAt', message: 'End time must be after the start time' });
  }
  if (isBlank(body.room)) {
    errors.push({ field: 'room', message: 'Room must not be empty' });
  }

  return errors;
}

export function parseEventId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}
