/** The fields of a form: what each one holds, and its rules. */

const NAME_MAX_LENGTH = 100

export type Field = {
  name: string
  label: string
} & (
  | { kind: 'name' }
  /** A day with no time, as YYYY-MM-DD. It can't be in the future. */
  | { kind: 'date' }
  /** One of these values, each with the label to show for it. */
  | { kind: 'choice'; options: Record<string, string> }
)

/** What is in a form. A field with nothing in it yet is an empty string. */
export type Draft = Record<string, string>

export type DraftErrors = Record<string, string>

export function findErrors(
  fields: Field[],
  draft: Draft,
  today: string,
): DraftErrors {
  const errors: DraftErrors = {}
  for (const field of fields) {
    const error = findError(field, draft[field.name], today)
    if (error) errors[field.name] = error
  }
  return errors
}

function findError(field: Field, value: string, today: string) {
  const label = field.label.toLowerCase()
  switch (field.kind) {
    case 'name':
      if (!value.trim()) return 'Enter a name'
      if (countCodePoints(value.trim()) > NAME_MAX_LENGTH) {
        return `Use ${NAME_MAX_LENGTH} characters or fewer`
      }
      return
    case 'date':
      if (!value) return `Enter a full ${label}`
      if (value > today) return `${field.label} cannot be in the future`
      return
    case 'choice':
      if (!value) return `Choose a ${label}`
  }
}

function countCodePoints(text: string): number {
  return Array.from(text).length
}

/** What is in a field, as it should be read. */
export function showValue(field: Field, value: string | null): string {
  if (!value) return 'Not added yet'
  if (field.kind === 'choice') return field.options[value] ?? value
  if (field.kind === 'date') {
    // Without a time, JavaScript would read the date as UTC and could show the
    // day before.
    return new Date(`${value}T00:00`).toLocaleDateString(undefined, {
      dateStyle: 'long',
    })
  }
  return value
}

/** Today in the user's time zone, as YYYY-MM-DD. */
export function todayAsText(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
