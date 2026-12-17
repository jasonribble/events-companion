# Events Companion — System Architecture

## Overview

Events Companion is a single TypeScript application. A coordinator creates an
event, fills its schedule with sessions and publishes it; an attendee opens the
published schedule, picks the sessions they want, and subscribes to a calendar
feed that keeps their personal schedule up to date.

There is no payment, billing or inventory concern in the system. The only
external dependency is a Clock, used so time-dependent behaviour can be pinned
in tests.

## System context

```mermaid
graph LR
    Coordinator([Coordinator]) -->|HTTPS| UI[Web UI<br/>Next.js SSR]
    Attendee([Attendee]) -->|HTTPS| UI
    Coordinator -->|REST /api| API[API Channel<br/>Next.js route handlers]
    Attendee -->|REST /api| API

    UI --> System[Events Companion<br/>Monolith — Next.js]
    API --> System

    System -->|SQL / Flyway| DB[(PostgreSQL)]
    System -->|HTTP /api/time<br/>stub mode only| Clock[Clock API]

    CalendarApp[Calendar App] -->|HTTP GET .ics| System
```

## Channels

| Channel | Entry point | Notes |
| --- | --- | --- |
| Web UI | `system/src/app/**/page.tsx` | Server-rendered Next.js pages; event list is read-only for now |
| API | `system/src/app/api/**/route.ts` | JSON over HTTP; problem-detail errors |

Both channels sit in the same process — this is a monolith, not a split
frontend/backend.

## Domain model

| Entity | Meaning | Stored in |
| --- | --- | --- |
| Event | A named event with dates and a place; owns one schedule | `events` |
| Session | A talk on an event's schedule: title, start, end, room | `sessions` |
| Pick | An attendee's selection of a session, keyed by a bearer token | `picks` |

An event's schedule must be **published** before attendees can see it. Picks are
idempotent, so re-picking a session never duplicates it in the calendar feed.

## Use cases

| Use case | Actor | API |
| --- | --- | --- |
| Create Event | Coordinator | `POST /api/events` |
| Manage Sessions (incl. publish) | Coordinator | `POST /api/events/{id}/sessions`, `POST /api/events/{id}/publish` |
| Build a Personal Schedule | Attendee | `POST /api/events/{id}/picks` → token + feed path |
| Calendar subscription | Calendar app | `GET /api/schedules/{token}.ics` |

The calendar feed is an RFC 5545 (`.ics`) document. The calendar application
polls the subscription URL, so no push integration is required.

## Data

- PostgreSQL 16, schema managed forward-only by Flyway migrations in
  `db/migrations`.
- A `db-migrate` sidecar applies migrations before the app starts; the app never
  creates its own schema.
- Integration tests apply the same migrations to a throwaway Testcontainers
  Postgres, so the real DDL is exercised.

## External systems

| System | Protocol | Used for | Modes |
| --- | --- | --- | --- |
| Clock | HTTP, `GET /clock/api/time` | Source of "now" so tests can pin time | `stub` (WireMock) / `real` (simulator) |

In `real` mode the system uses the machine clock and the Clock API is not
called; in `stub` mode it is read from the Clock stub/simulator. This keeps
time-dependent rules deterministic without a database round-trip.

## Test topology

The test kit (`system-test/`) is organised as ports and adapters:

- `driver/port` — channel-agnostic driver interfaces and DTOs.
- `driver/adapter/api` and `driver/adapter/ui` — one adapter per channel.
- `dsl/core/usecase` — use-case DSL; the Events Companion use cases are isolated
  behind `event-scenario.ts` so the generic core carries no domain types.
- `dsl/core/scenario` — generic Given/When/Then shell, domain-neutral.

Suite groups are declared in `system-test/tests.yaml`. The `tests/legacy`
teaching modules are retained for the course but excluded from compilation and
from every suite.

## What is deliberately absent

- No payments, coupons, pricing, tax or inventory.
- No authentication for coordinators (attendee identity is the bearer token).
- No event editing or session deletion yet.
