/** Household records: their shape, and how one changes when it is saved. */

export type RecordType = 'household' | 'member' | 'caretaker' | 'baby'

export type Fields = Record<string, unknown>

export type HouseholdRecord = {
  type: RecordType
  /** Goes up by one on each save. */
  version: number
  deleted: boolean
  created_at: string
  /** The record ID of a member. */
  created_by: string
  edited_at: string
  edited_by: string
  fields: Fields
}

export type StoredRecord = { id: string; record: HouseholdRecord }

/**
 * A random UUIDv4. `crypto.randomUUID` would do, but it is missing when a real
 * iPhone loads the app from the Mac's network address during development.
 */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
  return [
    hex.slice(0, 4),
    hex.slice(4, 6),
    hex.slice(6, 8),
    hex.slice(8, 10),
    hex.slice(10),
  ]
    .map((part) => part.join(''))
    .join('-')
}

export function newRecord(
  type: RecordType,
  fields: Fields,
  memberId: string,
  now = new Date(),
): HouseholdRecord {
  const at = utcText(now)
  return {
    type,
    version: 1,
    deleted: false,
    created_at: at,
    created_by: memberId,
    edited_at: at,
    edited_by: memberId,
    fields,
  }
}

/** Anything not being changed is kept, even if this version doesn't know it. */
export function editRecord(
  record: HouseholdRecord,
  changes: Fields,
  memberId: string,
  now = new Date(),
): HouseholdRecord {
  return {
    ...record,
    version: record.version + 1,
    edited_at: utcText(now),
    edited_by: memberId,
    fields: { ...record.fields, ...changes },
  }
}

function utcText(time: Date): string {
  return time.toISOString().replace(/\.\d+Z$/, 'Z')
}
