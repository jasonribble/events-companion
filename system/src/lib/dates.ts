/**
 * PostgreSQL `date` columns come back from node-postgres as a JS Date at UTC
 * midnight. The API contract is a plain calendar date (`YYYY-MM-DD`), so render
 * it back to that rather than leaking a timestamp into JSON.
 */
export function toIsoDate(value: Date | string): string {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}
