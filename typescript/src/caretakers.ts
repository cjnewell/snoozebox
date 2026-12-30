/** Caretaker data: its shape, its rules, and how to load and save it. */

const NAME_MAX_LENGTH = 100

export const GENDER_LABELS = {
  female: 'Female',
  male: 'Male',
  other: 'Other',
}

// Sorting by type follows this order.
export const TYPE_LABELS = {
  mother: 'Mother',
  father: 'Father',
  grandparent: 'Grandparent',
  guardian: 'Guardian',
  other: 'Other',
}

export type Gender = keyof typeof GENDER_LABELS
export type CaretakerType = keyof typeof TYPE_LABELS

export type NewCaretaker = {
  name: string
  /** YYYY-MM-DD */
  date_of_birth: string
  gender: Gender
  caretaker_type: CaretakerType
}

export type Caretaker = NewCaretaker & { id: string }

/** What is in the form, where nothing may have been chosen yet. */
export type CaretakerDraft = {
  name: string
  date_of_birth: string
  gender: Gender | ''
  caretaker_type: CaretakerType | ''
}

export type DraftErrors = Partial<Record<keyof CaretakerDraft, string>>

/** The same rules as the API, so mistakes show before anything is sent. */
export function findErrors(draft: CaretakerDraft, today: string): DraftErrors {
  const errors: DraftErrors = {}
  const name = draft.name.trim()
  if (!name) {
    errors.name = 'Enter a name'
  } else if ([...name].length > NAME_MAX_LENGTH) {
    errors.name = `Use ${NAME_MAX_LENGTH} characters or fewer`
  }
  if (!draft.caretaker_type) errors.caretaker_type = 'Choose a type'
  if (!draft.date_of_birth) {
    errors.date_of_birth = 'Enter a full date of birth'
  } else if (draft.date_of_birth > today) {
    errors.date_of_birth = 'Date of birth cannot be in the future'
  }
  if (!draft.gender) errors.gender = 'Choose a gender'
  return errors
}

/** Today in the user's time zone, as YYYY-MM-DD. */
export function todayAsText(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export type SortColumn = 'name' | 'caretaker_type'
export type SortDirection = 'asc' | 'desc'

/** Sort by a column. Caretakers of the same type are always in name order. */
export function sortCaretakers(
  caretakers: Caretaker[],
  column: SortColumn,
  direction: SortDirection,
): Caretaker[] {
  const sign = direction === 'asc' ? 1 : -1
  const types = Object.keys(TYPE_LABELS)
  const byName = (a: Caretaker, b: Caretaker) => a.name.localeCompare(b.name)
  const byType = (a: Caretaker, b: Caretaker) =>
    types.indexOf(a.caretaker_type) - types.indexOf(b.caretaker_type)

  return caretakers.toSorted((a, b) =>
    column === 'name' ? sign * byName(a, b) : sign * byType(a, b) || byName(a, b),
  )
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init)
  if (!response.ok) throw new Error(`The API responded ${response.status}`)
  return response.json()
}

export function loadCaretakers(): Promise<Caretaker[]> {
  return request('/caretakers')
}

/** Update the caretaker with this ID, or create one if there is no ID. */
export function saveCaretaker(
  details: NewCaretaker,
  id?: string,
): Promise<Caretaker> {
  return request(id ? `/caretakers/${id}` : '/caretakers', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(details),
  })
}
