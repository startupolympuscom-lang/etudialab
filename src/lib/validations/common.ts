import { z } from "zod";

/**
 * A UUID-shaped string, without enforcing the RFC 4122 version/variant
 * nibbles that zod's built-in `.uuid()` checks. Postgres's `uuid` column type
 * accepts any 128-bit value regardless of version bits, and this project's
 * seed data intentionally uses convenience literal ids (e.g.
 * "00000000-0000-0000-0000-000000000001") that are not valid v4 UUIDs.
 * Rejecting those in form validation would be a false negative, not a real
 * safety check — the database is the actual source of truth for existence.
 */
export function uuidLike(message = "Identifiant invalide") {
  return z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, message);
}
