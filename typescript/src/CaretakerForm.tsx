import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useState, type SubmitEvent } from 'react'
import {
  findErrors,
  GENDER_LABELS,
  saveCaretaker,
  todayAsText,
  TYPE_LABELS,
  type Caretaker,
  type CaretakerDraft,
  type DraftErrors,
  type NewCaretaker,
} from './caretakers.ts'

const EMPTY: CaretakerDraft = {
  name: '',
  date_of_birth: '',
  gender: '',
  caretaker_type: '',
}

function CaretakerForm({
  caretaker,
  saving,
  onSaving,
  onSaved,
  onCancel,
}: {
  caretaker?: Caretaker
  saving: boolean
  onSaving: (saving: boolean) => void
  onSaved: (saved: Caretaker) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<CaretakerDraft>(caretaker ?? EMPTY)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [saveFailed, setSaveFailed] = useState(false)

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (saving) return
    setSaveFailed(false)
    const found = findErrors(draft, todayAsText())
    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSaving(true)
    try {
      // With no errors found, every field has a value.
      onSaved(await saveCaretaker(draft as NewCaretaker, caretaker?.id))
    } catch {
      setSaveFailed(true)
    } finally {
      onSaving(false)
    }
  }

  function field(name: keyof CaretakerDraft, label: string) {
    return {
      id: `caretaker-${name}`,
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
      <TextField {...field('name', 'Name')} autoFocus autoComplete="off" />
      <TextField {...field('caretaker_type', 'Type')} select>
        {options(TYPE_LABELS)}
      </TextField>
      <TextField
        {...field('date_of_birth', 'Date of birth')}
        type="date"
        slotProps={{
          inputLabel: { shrink: true },
          htmlInput: { max: todayAsText() },
        }}
      />
      <TextField {...field('gender', 'Gender')} select>
        {options(GENDER_LABELS)}
      </TextField>
      {saveFailed && (
        <Alert severity="error">
          Couldn’t save. What you entered is still here, so you can try again.
        </Alert>
      )}
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
        <Button onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" loading={saving}>
          Save
        </Button>
      </Stack>
    </Stack>
  )
}

function options(labels: Record<string, string>) {
  return Object.entries(labels).map(([value, label]) => (
    <MenuItem key={value} value={value}>
      {label}
    </MenuItem>
  ))
}

export default CaretakerForm
