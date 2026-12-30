import { describe, expect, test } from 'vitest'
import {
  findErrors,
  sortCaretakers,
  todayAsText,
  type Caretaker,
  type CaretakerDraft,
  type CaretakerType,
} from '../../src/caretakers.ts'

function caretaker(name: string, caretaker_type: CaretakerType): Caretaker {
  return {
    id: name,
    name,
    caretaker_type,
    date_of_birth: '1990-01-01',
    gender: 'other',
  }
}

describe('sortCaretakers', () => {
  const caretakers = [
    caretaker('Casey', 'other'),
    caretaker('blake', 'mother'),
    caretaker('Drew', 'father'),
    caretaker('Alex', 'other'),
  ]
  const names = (sorted: Caretaker[]) => sorted.map(({ name }) => name)

  test('sorts by name, ignoring upper and lower case', () => {
    expect(names(sortCaretakers(caretakers, 'name', 'asc'))).toEqual([
      'Alex',
      'blake',
      'Casey',
      'Drew',
    ])
    expect(names(sortCaretakers(caretakers, 'name', 'desc'))).toEqual([
      'Drew',
      'Casey',
      'blake',
      'Alex',
    ])
  })

  test('groups by type, in name order within each type', () => {
    expect(names(sortCaretakers(caretakers, 'caretaker_type', 'asc'))).toEqual([
      'blake',
      'Drew',
      'Alex',
      'Casey',
    ])
    expect(names(sortCaretakers(caretakers, 'caretaker_type', 'desc'))).toEqual([
      'Alex',
      'Casey',
      'Drew',
      'blake',
    ])
  })
})

describe('findErrors', () => {
  const today = '2026-06-15'
  const valid: CaretakerDraft = {
    name: 'Sam Example',
    date_of_birth: '1992-04-17',
    gender: 'female',
    caretaker_type: 'mother',
  }

  test('accepts valid details', () => {
    expect(findErrors(valid, today)).toEqual({})
    expect(findErrors({ ...valid, date_of_birth: today }, today)).toEqual({})
    expect(findErrors({ ...valid, name: 'a'.repeat(100) }, today)).toEqual({})
  })

  test.each([
    ['name', '   '],
    ['name', 'a'.repeat(101)],
    ['date_of_birth', ''],
    ['date_of_birth', '2026-06-16'],
    ['gender', ''],
    ['caretaker_type', ''],
  ])('rejects %s "%s"', (field, value) => {
    const errors = findErrors({ ...valid, [field]: value }, today)
    expect(Object.keys(errors)).toEqual([field])
  })
})

test('todayAsText uses the local date', () => {
  expect(todayAsText(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
})
