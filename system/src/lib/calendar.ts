import { SessionRow } from './db';

/** Folds line breaks and escape sequences so they are legal in an ICS field. */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function utcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/**
 * Renders picked sessions as an iCalendar (RFC 5545) feed. A calendar app
 * subscribes to this URL and re-fetches it, so the attendee's schedule stays in
 * sync without any push integration.
 */
export function buildCalendarFeed(eventName: string, sessions: SessionRow[], generatedAt: Date): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Events Companion//Personal Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(eventName)} — my schedule`,
  ];

  for (const session of sessions) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:session-${session.id}@events-companion`,
      `DTSTAMP:${utcStamp(generatedAt)}`,
      `DTSTART:${utcStamp(session.starts_at)}`,
      `DTEND:${utcStamp(session.ends_at)}`,
      `SUMMARY:${escapeText(session.title)}`,
      `LOCATION:${escapeText(session.room)}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  // RFC 5545 mandates CRLF line endings.
  return lines.join('\r\n') + '\r\n';
}
