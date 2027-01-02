import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ChildCareIcon from '@mui/icons-material/ChildCare'
import GroupIcon from '@mui/icons-material/Group'
import Card from '@mui/material/Card'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import { Link } from 'react-router'
import HouseholdHeader from './HouseholdHeader.tsx'
import { useHousehold } from './households.ts'
import ThemeMenu from './ThemeMenu.tsx'

const ITEMS = [
  { label: 'Babies', path: 'babies', Icon: ChildCareIcon },
  { label: 'Caretakers', path: 'caretakers', Icon: GroupIcon },
]

function HomePage() {
  const household = useHousehold()
  return (
    <>
      <HouseholdHeader title="Baby Tracker" after={<ThemeMenu />} />
      <Card sx={{ flexShrink: 0 }}>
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

export default HomePage
