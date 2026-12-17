# Events Companion (TypeScript monolith)

Next.js application with server-side rendering. A coordinator creates an event,
adds sessions and publishes its schedule; attendees pick sessions and subscribe
to their personal schedule as a calendar feed.

## Instructions

Ensure you have Node.js 22 installed

```shell
node --version
```

Install dependencies

```shell
npm install
```

Build the application

```shell
npm run build
```

Run the application in development mode

```shell
npm run dev
```

Run the application in production mode

```shell
npm run build && npm start
```

App should now be running on:
http://localhost:3000/

## Checks

```shell
npm run typecheck   # production + test sources
npm run lint        # eslint, zero warnings
npm test            # unit tests
npm run test:integration  # DB adapter against Testcontainers Postgres
```

## Layout

| Path | Purpose |
| --- | --- |
| `src/app/**/page.tsx` | Server-rendered UI pages |
| `src/app/api/**/route.ts` | JSON API route handlers |
| `src/lib/db.ts` | Connection pool and shared row types |
| `src/lib/events.ts` | Event persistence |
| `src/lib/sessions.ts` | Session persistence |
| `src/lib/picks.ts` | An attendee's personal schedule |
| `src/lib/calendar.ts` | RFC 5545 (`.ics`) rendering |
| `src/lib/external.ts` | Clock client (stub/real) |
