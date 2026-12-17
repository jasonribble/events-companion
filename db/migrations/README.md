# Database migrations

Single ordered Flyway migration set, applied by a `db-migrate` sidecar before the
app starts. The application reads this schema; it never creates its own tables.

## Conventions

- **Naming:** `V{YYYYMMDDHHMMSS}__{description}.sql` — timestamped to avoid merge conflicts between parallel branches.
- **Forward-only:** no `U__*.sql` undo files. `FLYWAY_CLEAN_DISABLED=true` on the sidecar. Recovery from a bad migration is a new forward migration.
- **Rollback-safe:** every migration must preserve the previous app version's invariants (expand → migrate → contract).

## Schema

| Table | Purpose |
| --- | --- |
| `events` | An event's name, dates, place and whether its schedule is published |
| `sessions` | A talk on an event's schedule: title, start, end, room |
| `picks` | The sessions an attendee has chosen for their personal schedule |

## Testing

`system/src/__tests__/db.integration.spec.ts` applies every migration in order to
a throwaway Testcontainers PostgreSQL, so the tests exercise the real DDL rather
than a hand-maintained copy.
