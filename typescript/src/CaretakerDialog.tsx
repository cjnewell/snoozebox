import CloseIcon from '@mui/icons-material/Close'
import EditIcon from '@mui/icons-material/Edit'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import CaretakerForm from './CaretakerForm.tsx'
import { GENDER_LABELS, TYPE_LABELS, type Caretaker } from './caretakers.ts'

const TITLE_ID = 'caretaker-dialog-title'

/** Shows a caretaker, with a pencil to edit it. With no caretaker, adds one. */
function CaretakerDialog({
  caretaker,
  onSaved,
  onClose,
}: {
  caretaker?: Caretaker
  onSaved: (saved: Caretaker) => void
  onClose: () => void
}) {
  const [editing, setEditing] = useState(!caretaker)
  const [saving, setSaving] = useState(false)

  // Leaving the form returns to the details, or closes if there are none yet.
  function leaveForm() {
    if (caretaker) setEditing(false)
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
          {!caretaker
            ? 'Add caretaker'
            : editing
              ? 'Edit caretaker'
              : caretaker.name}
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
        {caretaker && !editing ? (
          <CaretakerDetails caretaker={caretaker} />
        ) : (
          <CaretakerForm
            caretaker={caretaker}
            saving={saving}
            onSaving={setSaving}
            onSaved={(saved) => {
              onSaved(saved)
              leaveForm()
            }}
            onCancel={leaveForm}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function CaretakerDetails({ caretaker }: { caretaker: Caretaker }) {
  // Without a time, JavaScript would read the date as UTC and could show the
  // day before.
  const dateOfBirth = new Date(`${caretaker.date_of_birth}T00:00`)
  const details = [
    ['Type', TYPE_LABELS[caretaker.caretaker_type]],
    ['Date of birth', dateOfBirth.toLocaleDateString(undefined, { dateStyle: 'long' })],
    ['Gender', GENDER_LABELS[caretaker.gender]],
  ]

  return (
    <Stack component="dl" spacing={2} sx={{ m: 0 }}>
      {details.map(([label, value]) => (
        <div key={label}>
          <Typography component="dt" variant="body2" color="textSecondary">
            {label}
          </Typography>
          <Typography component="dd" sx={{ m: 0 }}>
            {value}
          </Typography>
        </div>
      ))}
    </Stack>
  )
}

export default CaretakerDialog
