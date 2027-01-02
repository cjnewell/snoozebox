/** The people in a household: caretakers and babies. */
import type { Draft, Field } from './fields.ts'
import type { StoredRecord } from './household/records.ts'
import { getRecords, saveFields } from './household/store.ts'

/** Any field but the name can be missing. The welcome screen asks for few. */
export type Person = { id: string; name: string } & Record<string, string | null>

/** A kind of person: what to call them, and what is kept about them. */
export type Kind = {
  type: 'caretaker' | 'baby'
  one: string
  many: string
  fields: Field[]
  /** The names of the fields shown in the list. */
  columns: string[]
}

// Sorting by type follows this order.
export const CARETAKER_TYPES = {
  mother: 'Mother',
  father: 'Father',
  grandparent: 'Grandparent',
  guardian: 'Guardian',
  other: 'Other',
}

const GENDERS = { female: 'Female', male: 'Male', other: 'Other' }

const NAME: Field = { name: 'name', label: 'Name', kind: 'name' }
const DATE_OF_BIRTH: Field = {
  name: 'date_of_birth',
  label: 'Date of birth',
  kind: 'date',
}

export const CARETAKERS: Kind = {
  type: 'caretaker',
  one: 'caretaker',
  many: 'caretakers',
  fields: [
    NAME,
    {
      name: 'caretaker_type',
      label: 'Type',
      kind: 'choice',
      options: CARETAKER_TYPES,
    },
    DATE_OF_BIRTH,
    { name: 'gender', label: 'Gender', kind: 'choice', options: GENDERS },
  ],
  columns: ['name', 'caretaker_type'],
}

export const BABIES: Kind = {
  type: 'baby',
  one: 'baby',
  many: 'babies',
  fields: [NAME, DATE_OF_BIRTH],
  columns: ['name', 'date_of_birth'],
}

export type SortDirection = 'asc' | 'desc'

/**
 * Sort by a field. Choices follow the order of their options, and people with
 * the same value are always in name order.
 */
export function sortPeople(
  people: Person[],
  field: Field,
  direction: SortDirection,
): Person[] {
  const sign = direction === 'asc' ? 1 : -1
  const byName = (a: Person, b: Person) => a.name.localeCompare(b.name)
  const options = field.kind === 'choice' ? Object.keys(field.options) : []
  const byField = (a: Person, b: Person) => {
    const [first, second] = [a[field.name] ?? '', b[field.name] ?? '']
    return field.kind === 'choice'
      ? options.indexOf(first) - options.indexOf(second)
      : first.localeCompare(second)
  }
  return people.toSorted((a, b) => sign * byField(a, b) || byName(a, b))
}

export async function loadPeople(
  householdId: string,
  kind: Kind,
): Promise<Person[]> {
  return (await getRecords(householdId, kind.type)).map(toPerson)
}

/** Update the person with this ID, or add one if there is no ID. */
export async function savePerson(
  householdId: string,
  kind: Kind,
  draft: Draft,
  id?: string,
): Promise<Person> {
  const fields = Object.fromEntries(
    kind.fields.map(({ name }) => [name, draft[name].trim()]),
  )
  return toPerson(await saveFields(householdId, kind.type, fields, id))
}

function toPerson({ id, record }: StoredRecord): Person {
  return { ...record.fields, id } as Person
}
