/**
 * SQLite JSON helpers.
 * 
 * Since SQLite stores JSON as plain text (String in Prisma),
 * we need to serialize/deserialize when reading/writing.
 */

/** Safely parse a JSON string, returning the fallback if parsing fails. */
export function parseJsonField<T = any>(value: string | null | undefined, fallback: T | null = null): T | null {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value as T; // Already parsed (shouldn't happen but safety)
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** Stringify a value for storage in a SQLite text column. Returns null if the value is null/undefined. */
export function toJsonField(value: any): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') {
    // Check if it's already a JSON string
    try {
      JSON.parse(value);
      return value;
    } catch {
      return JSON.stringify(value);
    }
  }
  return JSON.stringify(value);
}
