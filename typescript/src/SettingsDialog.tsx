import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ChildCareIcon from '@mui/icons-material/ChildCare'
import CloseIcon from '@mui/icons-material/Close'
import GroupIcon from '@mui/icons-material/Group'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import { Link } from 'react-router'
import { useHousehold } from './households.ts'
import ThemeMenu from './ThemeMenu.tsx'

const TITLE_ID = 'settings-dialog-title'

const LISTS = [
  { label: 'Babies', path: 'babies', Icon: ChildCareIcon },
  { label: 'Caretakers', path: 'caretakers', Icon: GroupIcon },
]

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const household = useHousehold()

  return (
    <Dialog
      open
      fullWidth
      maxWidth="xs"
      onClose={onClose}
      aria-labelledby={TITLE_ID}
    >
      <Stack direction="row" sx={{ alignItems: 'center', pr: 2 }}>
        <DialogTitle id={TITLE_ID} sx={{ flexGrow: 1 }}>
          Settings
        </DialogTitle>
        <IconButton aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Stack>
      <List>
        {LISTS.map(({ label, path, Icon }) => (
          <ListItem key={path} disablePadding divider>
            <ListItemButton
              component={Link}
              to={`/households/${household.id}/${path}`}
              sx={{ px: 3, py: 2 }}
            >
              <ListItemIcon>
                <Icon color="primary" />
              </ListItemIcon>
              <ListItemText primary={label} />
              <ChevronRightIcon color="action" />
            </ListItemButton>
          </ListItem>
        ))}
        <ListItem disablePadding>
          <ThemeMenu />
        </ListItem>
      </List>
    </Dialog>
  )
}

export default SettingsDialog
