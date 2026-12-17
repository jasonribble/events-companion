import { buildCalendarFeed } from '../lib/calendar';
import type { SessionRow } from '../lib/db';

function session(overrides: Partial<SessionRow> = {}): SessionRow {
  return {
    id: 1,
    event_id: 7,
    title: 'Opening Keynote',
    starts_at: new Date('2026-09-01T09:00:00Z'),
    ends_at: new Date('2026-09-01T10:00:00Z'),
    room: 'Main Hall',
    ...overrides,
  };
}

describe('buildCalendarFeed', () => {
  it('renders a valid VCALENDAR envelope with CRLF line endings', () => {
    const feed = buildCalendarFeed('Developer Summit', [session()], new Date('2026-01-01T00:00:00Z'));

    expect(feed.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(feed.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(feed).toContain('VERSION:2.0');
    // No bare newlines: RFC 5545 requires CRLF.
    expect(/[^\r]\n/.test(feed)).toBe(false);
  });

  it('renders one VEVENT per session with UTC timestamps', () => {
    const feed = buildCalendarFeed('Summit', [session()], new Date('2026-01-01T00:00:00Z'));

    expect(feed).toContain('DTSTART:20260901T090000Z');
    expect(feed).toContain('DTEND:20260901T100000Z');
    expect(feed).toContain('SUMMARY:Opening Keynote');
    expect(feed).toContain('LOCATION:Main Hall');
    expect(feed).toContain('UID:session-1@events-companion');
  });

  it('escapes commas, semicolons and newlines in text fields', () => {
    const feed = buildCalendarFeed(
      'Summit',
      [session({ title: 'Rust, Go and more; really\nline two', room: 'Room A, Floor 2' })],
      new Date('2026-01-01T00:00:00Z'),
    );

    expect(feed).toContain('SUMMARY:Rust\\, Go and more\\; really\\nline two');
    expect(feed).toContain('LOCATION:Room A\\, Floor 2');
  });

  it('emits no VEVENT when the attendee has no picks', () => {
    const feed = buildCalendarFeed('Summit', [], new Date('2026-01-01T00:00:00Z'));

    expect(feed).not.toContain('BEGIN:VEVENT');
    expect(feed).toContain('END:VCALENDAR');
  });
});
