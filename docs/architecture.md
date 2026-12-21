# Events Companion — System Architecture

## Overview

Events Companion is a single TypeScript application. A coordinator creates an
event, fills its schedule with sessions and publishes it; an attendee opens the
published schedule, picks the sessions they want, and gets a subscription link
that serves their personal schedule as a calendar feed.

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
    System -->|HTTP GET /api/time<br/>base URL /clock<br/>stub mode only| Clock[Clock API]
```

## Channels

| Channel | Entry point | Notes |
| --- | --- | --- |
| Web UI | `system/src/app/**/page.tsx` | Client-side React pages over the JSON API: home, event list (`/events`), schedule list (`/schedules`), create schedule (`/schedules/new`) and schedule detail (`/schedules/[scheduleId]`) |
| API | `system/src/app/api/**/route.ts` | JSON over HTTP; problem-detail errors; plus a `GET /health` probe |

Both channels sit in the same process — this is a monolith, not a split
frontend/backend. The test kit exercises both: the acceptance and e2e specs run
each scenario once per channel (`forChannels(UI, API)`).

## Domain model

| Entity | Meaning | Stored in |
| --- | --- | --- |
| Event | A named event with dates and a place, plus a published/draft flag | `events` |
| Session | A talk on an event's schedule: title, start, end, room | `sessions` |
| Pick | An attendee's selection of a session, keyed by an attendee bearer token | `picks` (`attendee_token`, `session_id`) |
| Schedule | A named list of sessions held as free-form JSON | `schedules` (`name`, `sessions JSONB`) |

An event's schedule must be **published** before attendees can see it; the
public event resource returns `404` while the schedule is still a draft. Picks
are idempotent (a unique `(attendee_token, session_id)` pair), so re-picking a
session never duplicates it. `picks` and `schedules` are separate stores:
a schedule is identified by its own numeric id, not by an attendee token.

## Use cases

| Use case | Actor | API |
| --- | --- | --- |
| Create Event | Coordinator | `POST /api/events` (with `GET /api/events`) |
| Manage Sessions | Coordinator | `POST /api/events/{eventId}/sessions`, `POST /api/events/{eventId}/publish` (with `GET /api/events/{eventId}`) |
| Build a Personal Schedule | Attendee | `POST /api/events/{eventId}/picks` → attendee token; schedule pages (`/schedules`, `/schedules/new`, `/schedules/[scheduleId]`) backed by `GET/POST /api/schedules` and `GET /api/schedules/{scheduleId}` |

The Clock is the only external system, and the use-case model associates it with
all three use cases so that time-dependent behaviour can be pinned. In the
current code only the Clock client exists (`system/src/lib/external.ts`); no
route reads it yet. The published event resource
(`GET /api/events/{eventId}`) is what the attendee opens in step 1 of *Build a
Personal Schedule*; the same API also lists events for the roster.

## Data

- PostgreSQL 16, schema managed forward-only by Flyway migrations in
  `system/db/migrations`:
  `V20261217120000__create_events_and_sessions.sql` (events, sessions, picks)
  and `V20261217204500__create_schedules.sql` (`schedules`,
  `(id, name, sessions JSONB)`).
- A `db-migrate` sidecar applies migrations before the app starts; the app never
  creates its own schema.
- Integration tests apply the same migrations to a throwaway Testcontainers
  Postgres, so the real DDL is exercised.

## External systems

| System | Protocol | Used for | Modes |
| --- | --- | --- | --- |
| Clock | HTTP, `GET ${CLOCK_API_URL}/api/time` (base URL defaults to `http://localhost:9001/clock`) | Source of "now" so tests can pin time | `stub` (WireMock) / `real` (simulator) |

In `real` mode the system uses the machine clock and the Clock API is not
called; in `stub` mode it is read from the Clock stub/simulator. This keeps
time-dependent rules deterministic without a database round-trip.

## Test topology

The test kit (`system-test/`) is organised as ports and adapters:

- `driver/port` — channel-agnostic driver interfaces and DTOs
  (`EventsCompanionDriver`, request/response types); its other shared,
  non-driver types live in `driver/port/shared` (`AsyncCloseable`).
- `driver/adapter/api` and `driver/adapter/ui` — one adapter per channel.
- `driver/adapter/external` — Clock adapter (stub and real).
- `driver/adapter/shared` — HTTP/Playwright/WireMock plumbing used by the
  adapters.
- `dsl/core/usecase/usecases` — domain use-case DSL (`CreateSchedule`,
  `GetSchedule`, `ListSchedules`, `GoToEventsCompanion`) with one
  `*Verification` class each; the external system's Clock DSL lives under
  `dsl/core/usecase/external/clock`.
- `dsl/core/scenario` — generic Given/When/Then shell, domain-neutral
  (`scenario-dsl.ts`, `app-context.ts`, and the `given`, `when`, `then`
  stages).
- `dsl/core/shared` — reusable pieces such as the use-case
  result/verification bases.

Suite groups are declared in `system-test/tests.yaml`:
`acceptance-parallel-{api,ui}`, `acceptance-isolated-{api,ui}` (fanned out by
the `acceptance` alias), `smoke-stub`, `smoke-real`,
`contract-stub`, `contract-stub-isolated`, `contract-real`, `e2e-api` and
`e2e-ui`. The `tests/legacy` teaching modules are retained for the course but
excluded from compilation (`tsconfig.json`) and from Playwright
(`testIgnore`).

## What is deliberately absent

- No payments, coupons, pricing, tax or inventory.
- No authentication for coordinators (attendee identity is the bearer token).
- No event editing or session deletion yet.
- No calendar-feed endpoint yet: `POST /api/events/{eventId}/picks` returns a
  `calendarFeedPath`, but no `.ics` route serves it — the feed rendering lives in
  `system/src/lib/calendar.ts` and is not exposed over HTTP.
