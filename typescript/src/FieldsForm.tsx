import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useState, type SubmitEvent } from 'react'
import {
  findErrors,
  todayAsText,
  type Draft,
  type DraftErrors,
  type Field,
} from './fields.ts'

/** A form for any set of fields, which checks them before saving. */
function FieldsForm({
  fields,
  initial = {},
  saveLabel = 'Save',
  cancelLabel = 'Cancel',
  saving,
  onSaving,
  onSave,
  onCancel,
}: {
  fields: Field[]
  initial?: Record<string, string | null>
  saveLabel?: string
  cancelLabel?: string
  saving: boolean
  onSaving: (saving: boolean) => void
  onSave: (draft: Draft) => Promise<void>
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<Draft>(() =>
    Object.fromEntries(fields.map(({ name }) => [name, initial[name] ?? ''])),
  )
  const [errors, setErrors] = useState<DraftErrors>({})
  const [saveFailed, setSaveFailed] = useState(false)

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (saving) return
    setSaveFailed(false)
    const found = findErrors(fields, draft, todayAsText())
    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSaving(true)
    try {
      await onSave(draft)
    } catch {
      setSaveFailed(true)
    } finally {
      onSaving(false)
    }
  }

  function common({ name, label }: Field) {
    return {
      id: `field-${name}`,
      name,
      label,
      value: draft[name],
      error: name in errors,
      helperText: errors[name],
      fullWidth: true,
      onChange: (event: { target: { value: string } }) => {
        setDraft({ ...draft, [name]: event.target.value })
        const { [name]: _fixed, ...others } = errors
        setErrors(others)
      },
    }
  }

  return (
    // The top padding leaves room for the first field's floating label.
    <Stack
      component="form"
      noValidate
      spacing={2.5}
      onSubmit={handleSubmit}
      sx={{ pt: 1 }}
    >
      {fields.map((field, index) => {
        switch (field.kind) {
          case 'name':
            return (
              <TextField
                key={field.name}
                {...common(field)}
                autoFocus={index === 0}
                autoComplete="off"
              />
            )
          case 'date':
            return (
              <TextField
                key={field.name}
                {...common(field)}
                type="date"
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { max: todayAsText() },
                }}
              />
            )
          case 'choice':
            return (
              <TextField key={field.name} {...common(field)} select>
                {Object.entries(field.options).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            )
        }
      })}
      {saveFailed && (
        <Alert severity="error">
          Couldn’t save. What you entered is still here, so you can try again.
        </Alert>
      )}
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
        <Button onClick={onCancel} disabled={saving}>
          {cancelLabel}
        </Button>
        <Button type="submit" variant="contained" loading={saving}>
          {saveLabel}
        </Button>
      </Stack>
    </Stack>
  )
}

export default FieldsForm
