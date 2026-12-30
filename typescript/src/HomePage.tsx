import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import GroupIcon from '@mui/icons-material/Group'
import Card from '@mui/material/Card'
import Container from '@mui/material/Container'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import ThemeMenu from './ThemeMenu.tsx'

function HomePage() {
  return (
    <Container component="main" maxWidth="sm">
      <Stack direction="row" sx={{ alignItems: 'center', py: 2 }}>
        <Typography variant="h1" sx={{ flexGrow: 1 }}>
          Baby Tracker
        </Typography>
        <ThemeMenu />
      </Stack>
      <Card>
        <List disablePadding>
          <ListItem disablePadding>
            <ListItemButton component={Link} to="/caretakers" sx={{ py: 2 }}>
              <ListItemIcon>
                <GroupIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="Caretakers"
                slotProps={{ primary: { variant: 'subtitle1' } }}
              />
              <ChevronRightIcon color="action" />
            </ListItemButton>
          </ListItem>
        </List>
      </Card>
    </Container>
  )
}

export default HomePage
