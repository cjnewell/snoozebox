import { expect, test } from 'vitest'
import {
  BABIES,
  CARETAKERS,
  sortPeople,
  type Person,
} from '../../src/people.ts'

const names = (people: Person[]) => people.map(({ name }) => name)
const [name, type] = CARETAKERS.fields

const caretakers: Person[] = [
  { id: '1', name: 'Casey', caretaker_type: 'other' },
  { id: '2', name: 'blake', caretaker_type: 'mother' },
  { id: '3', name: 'Drew', caretaker_type: 'father' },
  { id: '4', name: 'Alex', caretaker_type: 'other' },
]

test('sorts by name, ignoring upper and lower case', () => {
  expect(names(sortPeople(caretakers, name, 'asc'))).toEqual([
    'Alex',
    'blake',
    'Casey',
    'Drew',
  ])
  expect(names(sortPeople(caretakers, name, 'desc'))).toEqual([
    'Drew',
    'Casey',
    'blake',
    'Alex',
  ])
})

test('groups by type, in name order within each type', () => {
  expect(names(sortPeople(caretakers, type, 'asc'))).toEqual([
    'blake',
    'Drew',
    'Alex',
    'Casey',
  ])
  expect(names(sortPeople(caretakers, type, 'desc'))).toEqual([
    'Alex',
    'Casey',
    'Drew',
    'blake',
  ])
})

test('sorts by date, in name order for twins', () => {
  const babies: Person[] = [
    { id: '1', name: 'Milo', date_of_birth: '2026-03-14' },
    { id: '2', name: 'Ada', date_of_birth: '2026-03-14' },
    { id: '3', name: 'Zoe', date_of_birth: '2024-11-02' },
  ]
  const dateOfBirth = BABIES.fields[1]
  expect(names(sortPeople(babies, dateOfBirth, 'asc'))).toEqual([
    'Zoe',
    'Ada',
    'Milo',
  ])
  expect(names(sortPeople(babies, dateOfBirth, 'desc'))).toEqual([
    'Ada',
    'Milo',
    'Zoe',
  ])
})
