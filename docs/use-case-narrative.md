# Events Companion — Use Case Narrative

## Use Case: Build a Personal Schedule

### Primary Actor

Attendee

### Goal

To keep a personal list of the sessions they want to attend, and get that list into their own calendar.

### Preconditions

- The coordinator has created the event and published its schedule.
- The attendee can open the event schedule.

### Main Success Scenario

1. The attendee opens the event schedule.
2. The system shows the sessions with their titles, times and rooms.
3. The attendee selects a session.
4. The system adds the session to their personal schedule and marks it as selected on the event schedule.
5. The attendee asks for a subscription link to their personal schedule.
6. The system creates a link that serves their personal schedule as a calendar feed.
7. The system shows the link with a short instruction for adding it to a calendar app.
8. The attendee adds the link to their calendar app, which fetches the personal schedule.

### Extensions

TBD

### Postconditions

- The attendee's personal schedule is stored.
- The attendee holds a link that serves their personal schedule as a calendar feed.
  Attendees can open the event and select its sessions.

## Use Case: Create Event

### Primary Actor

Coordinator

### Goal

To register a new event.

### Preconditions

- The coordinator can reach the app.

### Main Success Scenario

1. The coordinator starts a new event.
2. The system asks for the event's name, dates and place.
3. The coordinator enters the event details.
4. The system creates the event.

### Extensions

Left for later, as agreed.

### Postconditions

- The event exists.

## Use Case: Manage Sessions

### Primary Actor

Coordinator

### Goal

To fill an event's schedule with sessions.

### Preconditions

- The event exists.
- The coordinator can edit the event.

### Main Success Scenario

1. The coordinator opens the event's sessions.
2. The system shows the sessions already on the event.
3. The coordinator adds or changes a session, giving its title, time and room.
4. The system saves the session to the event's schedule.
5. The coordinator publishes the schedule.
6. The system makes the schedule visible to attendees.

### Extensions

TBD

### Postconditions

- The event's schedule holds the sessions.
- Attendees can open the event and select its sessions.
