# Events Companion — Use Case Diagram

```mermaid
graph LR
    Attendee([Attendee])
    Coordinator([Coordinator])
    Clock([Clock])

    Coordinator --> CreateEvent(Create Event)
    Coordinator --> ManageSessions(Manage Sessions)
    Attendee --> BuildSchedule(Build a Personal Schedule)

    CreateEvent --> Clock
    ManageSessions --> Clock
    BuildSchedule --> Clock
```
