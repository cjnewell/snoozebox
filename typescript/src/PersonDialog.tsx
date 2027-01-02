import CloseIcon from '@mui/icons-material/Close'
import EditIcon from '@mui/icons-material/Edit'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { showValue } from './fields.ts'
import FieldsForm from './FieldsForm.tsx'
import { useHousehold } from './households.ts'
import { savePerson, type Kind, type Person } from './people.ts'

const TITLE_ID = 'person-dialog-title'

/** Shows a person, with a pencil to edit them. With no person, adds one. */
function PersonDialog({
  kind,
  person,
  onSaved,
  onClose,
}: {
  kind: Kind
  person?: Person
  onSaved: (saved: Person) => void
  onClose: () => void
}) {
  const household = useHousehold()
  const [editing, setEditing] = useState(!person)
  const [saving, setSaving] = useState(false)

  // Leaving the form returns to the details, or closes if there are none yet.
  function leaveForm() {
    if (person) setEditing(false)
    else onClose()
  }

  function handleClose(_event: object, reason: string) {
    if (!editing) onClose()
    // A stray tap outside the form should not throw away what was typed.
    else if (reason === 'escapeKeyDown' && !saving) leaveForm()
  }

  return (
    <Dialog
      open
      fullWidth
      maxWidth="xs"
      onClose={handleClose}
      aria-labelledby={TITLE_ID}
    >
      <Stack direction="row" sx={{ alignItems: 'center', pr: 2 }}>
        <DialogTitle
          id={TITLE_ID}
          sx={{ flexGrow: 1, overflowWrap: 'anywhere' }}
        >
          {!person
            ? `Add ${kind.one}`
            : editing
              ? `Edit ${kind.one}`
              : person.name}
        </DialogTitle>
        {!editing && (
          <>
            <IconButton
              aria-label="Edit"
              color="primary"
              onClick={() => setEditing(true)}
            >
              <EditIcon />
            </IconButton>
            <IconButton aria-label="Close" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </>
        )}
      </Stack>
      <DialogContent>
        {person && !editing ? (
          <PersonDetails kind={kind} person={person} />
        ) : (
          <FieldsForm
            fields={kind.fields}
            initial={person}
            saving={saving}
            onSaving={setSaving}
            onSave={async (draft) => {
              onSaved(await savePerson(household.id, kind, draft, person?.id))
              leaveForm()
            }}
            onCancel={leaveForm}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function PersonDetails({ kind, person }: { kind: Kind; person: Person }) {
  return (
    <Stack component="dl" spacing={2} sx={{ m: 0 }}>
      {kind.fields
        .filter(({ name }) => name !== 'name')
        .map((field) => (
          <div key={field.name}>
            <Typography component="dt" variant="body2" color="textSecondary">
              {field.label}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {showValue(field, person[field.name])}
            </Typography>
          </div>
        ))}
    </Stack>
  )
}

export default PersonDialog
