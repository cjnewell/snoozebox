/** Households on this phone: starting one, and finding them again. */
import { useOutletContext } from 'react-router'
import type { Draft, Field } from './fields.ts'
import { newId, newRecord } from './household/records.ts'
import { addHousehold, getHouseholds, getRecords } from './household/store.ts'
import { CARETAKER_TYPES } from './people.ts'

export type Household = { id: string; name: string }

/** What someone new is asked. */
export const WELCOME_FIELDS: Field[] = [
  { name: 'name', label: 'Your name', kind: 'name' },
  {
    name: 'caretaker_type',
    label: 'Relationship to the child',
    kind: 'choice',
    options: CARETAKER_TYPES,
  },
  { name: 'household_name', label: 'Household name', kind: 'name' },
]

/** Make a household with one person in it, and return its ID. */
export async function startHousehold(answers: Draft): Promise<string> {
  const [id, memberId, caretakerId] = [newId(), newId(), newId()]
  const name = answers.name.trim()
  await addHousehold({ id, role: 'primary', member_id: memberId }, [
    {
      id: newId(),
      record: newRecord(
        'household',
        { name: answers.household_name.trim() },
        memberId,
      ),
    },
    {
      id: memberId,
      record: newRecord(
        'member',
        // Signing in adds the account and its key.
        { name, account_id: null, public_key: null, caretaker_id: caretakerId },
        memberId,
      ),
    },
    {
      id: caretakerId,
      record: newRecord(
        'caretaker',
        {
          name,
          caretaker_type: answers.caretaker_type,
          date_of_birth: null,
          gender: null,
        },
        memberId,
      ),
    },
  ])
  return id
}

export async function loadHouseholdIds(): Promise<string[]> {
  return (await getHouseholds()).map(({ id }) => id)
}

/** Return null if the household isn't on this phone. */
export async function loadHousehold(id: string): Promise<Household | null> {
  const [stored] = await getRecords(id, 'household')
  return stored ? { id, name: String(stored.record.fields.name) } : null
}

/** The household that the current screen belongs to. */
export function useHousehold(): Household {
  return useOutletContext<Household>()
}
