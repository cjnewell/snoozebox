import { expect, test } from 'vitest'
import { editRecord, newId, newRecord } from '../../src/household/records.ts'

const MADE = new Date('2027-01-01T02:04:00.123Z')
const EDITED = new Date('2027-01-01T02:09:00.456Z')

test('IDs are random UUIDv4, never v7', () => {
  const ids = Array.from({ length: 1000 }, newId)
  expect(new Set(ids).size).toBe(1000)
  for (const id of ids) {
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    )
  }
})

test('a new record says who made it and when, in UTC (H9, S9)', () => {
  expect(newRecord('baby', { name: 'Milo' }, 'robin', MADE)).toEqual({
    type: 'baby',
    version: 1,
    deleted: false,
    created_at: '2027-01-01T02:04:00Z',
    created_by: 'robin',
    edited_at: '2027-01-01T02:04:00Z',
    edited_by: 'robin',
    fields: { name: 'Milo' },
  })
})

test('an edit says who made it, and keeps what it does not know', () => {
  const made = {
    ...newRecord('baby', { name: 'Milo', from_a_newer_app: 1 }, 'robin', MADE),
    also_newer: 2,
  }
  expect(editRecord(made, { name: 'Miles' }, 'sam', EDITED)).toEqual({
    ...made,
    version: 2,
    edited_at: '2027-01-01T02:09:00Z',
    edited_by: 'sam',
    fields: { name: 'Miles', from_a_newer_app: 1 },
  })
})
