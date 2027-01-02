import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import FieldsForm from './FieldsForm.tsx'
import { startHousehold, WELCOME_FIELDS } from './households.ts'

/** Asks someone new who they are, then makes their household. */
function AboutYouPage() {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)

  return (
    <Stack spacing={2} sx={{ py: 2 }}>
      <Typography variant="h1">About you</Typography>
      <FieldsForm
        fields={WELCOME_FIELDS}
        saveLabel="Get started"
        cancelLabel="Back"
        saving={saving}
        onSaving={setSaving}
        onSave={async (answers) => {
          const id = await startHousehold(answers)
          await navigate(`/households/${id}`, { replace: true })
        }}
        onCancel={() => navigate('/')}
      />
    </Stack>
  )
}

export default AboutYouPage
