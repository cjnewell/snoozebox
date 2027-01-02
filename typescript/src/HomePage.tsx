import SettingsIcon from '@mui/icons-material/Settings'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import HouseholdHeader from './HouseholdHeader.tsx'
import { useHousehold } from './households.ts'
import Loading from './Loading.tsx'
import { BABIES, loadPeople, sortPeople, type Person } from './people.ts'
import PersonDialog from './PersonDialog.tsx'
import SettingsDialog from './SettingsDialog.tsx'
import { useLoaded } from './useLoaded.ts'

const [NAME] = BABIES.fields

function HomePage() {
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <>
      <HouseholdHeader
        title="Baby Tracker"
        after={
          <IconButton
            aria-label="Settings"
            color="primary"
            edge="end"
            onClick={() => setSettingsOpen(true)}
          >
            <SettingsIcon />
          </IconButton>
        }
      />
      <BabyCards />
      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </>
  )
}

function BabyCards() {
  const household = useHousehold()
  const babies = useLoaded(household.id, () => loadPeople(household.id, BABIES))

  if (!babies.value) {
    return (
      <Loading
        what={BABIES.many}
        failed={babies.failed}
        onRetry={babies.retry}
      />
    )
  }
  if (babies.value.length === 0) {
    return <FirstBaby onAdded={(baby) => babies.setValue([baby])} />
  }
  return (
    <Stack spacing={2}>
      {sortPeople(babies.value, NAME, 'asc').map((baby) => (
        <Card key={baby.id}>
          <CardContent>
            <Typography
              component="h2"
              variant="subtitle1"
              sx={{ overflowWrap: 'anywhere' }}
            >
              {baby.name}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}

function FirstBaby({ onAdded }: { onAdded: (baby: Person) => void }) {
  const [adding, setAdding] = useState(false)

  return (
    <Card>
      <CardContent component={Stack} spacing={2} sx={{ textAlign: 'center' }}>
        <Typography>Add a baby to start tracking.</Typography>
        <Button variant="contained" size="large" onClick={() => setAdding(true)}>
          Add a baby
        </Button>
      </CardContent>
      {adding && (
        <PersonDialog
          kind={BABIES}
          onSaved={onAdded}
          onClose={() => setAdding(false)}
        />
      )}
    </Card>
  )
}

export default HomePage
