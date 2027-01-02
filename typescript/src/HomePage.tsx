import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ChildCareIcon from '@mui/icons-material/ChildCare'
import GroupIcon from '@mui/icons-material/Group'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router'
import HouseholdHeader from './HouseholdHeader.tsx'
import { useHousehold } from './households.ts'
import Loading from './Loading.tsx'
import { BABIES, loadPeople, sortPeople, type Person } from './people.ts'
import PersonDialog from './PersonDialog.tsx'
import ThemeMenu from './ThemeMenu.tsx'
import { useLoaded } from './useLoaded.ts'

const ITEMS = [
  { label: 'Babies', path: 'babies', Icon: ChildCareIcon },
  { label: 'Caretakers', path: 'caretakers', Icon: GroupIcon },
]

const [NAME] = BABIES.fields

function HomePage() {
  const household = useHousehold()
  return (
    <>
      <HouseholdHeader title="Baby Tracker" after={<ThemeMenu />} />
      <BabyCards />
      <Card sx={{ flexShrink: 0, my: 2 }}>
        <List disablePadding>
          {ITEMS.map(({ label, path, Icon }, index) => (
            <ListItem
              key={path}
              disablePadding
              divider={index < ITEMS.length - 1}
            >
              <ListItemButton
                component={Link}
                to={`/households/${household.id}/${path}`}
                sx={{ py: 2 }}
              >
                <ListItemIcon>
                  <Icon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={label}
                  slotProps={{ primary: { variant: 'subtitle1' } }}
                />
                <ChevronRightIcon color="action" />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Card>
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
