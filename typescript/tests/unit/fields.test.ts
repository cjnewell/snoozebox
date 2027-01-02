import { describe, expect, test } from 'vitest'
import { findErrors, showValue, todayAsText } from '../../src/fields.ts'
import { BABIES, CARETAKERS } from '../../src/people.ts'

describe('findErrors', () => {
  const today = '2026-06-15'
  const valid = {
    name: 'Sam Example',
    date_of_birth: '1992-04-17',
    gender: 'female',
    caretaker_type: 'mother',
  }

  test('accepts valid details', () => {
    for (const draft of [
      valid,
      { ...valid, date_of_birth: today },
      { ...valid, name: 'a'.repeat(100) },
      { ...valid, name: '🐣'.repeat(100) },
    ]) {
      expect(findErrors(CARETAKERS.fields, draft, today)).toEqual({})
      expect(findErrors(BABIES.fields, draft, today)).toEqual({})
    }
  })

  test.each([
    ['name', '   '],
    ['name', 'a'.repeat(101)],
    ['name', '🐣'.repeat(101)],
    ['date_of_birth', ''],
    ['date_of_birth', '2026-06-16'],
    ['gender', ''],
    ['caretaker_type', ''],
  ])('rejects %s "%s"', (field, value) => {
    const draft = { ...valid, [field]: value }
    const errors = findErrors(CARETAKERS.fields, draft, today)
    expect(Object.keys(errors)).toEqual([field])
  })
})

describe('showValue', () => {
  const [, type, dateOfBirth] = CARETAKERS.fields

  test('says when nothing has been added', () => {
    expect(showValue(dateOfBirth, null)).toBe('Not added yet')
  })

  test('shows an option that only a newer app knows', () => {
    expect(showValue(type, 'mother')).toBe('Mother')
    expect(showValue(type, 'nanny')).toBe('nanny')
  })
})

test('todayAsText uses the local date', () => {
  expect(todayAsText(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
})
