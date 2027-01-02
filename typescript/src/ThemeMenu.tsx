import CheckIcon from '@mui/icons-material/Check'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ContrastIcon from '@mui/icons-material/Contrast'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useColorScheme } from '@mui/material/styles'
import { useState } from 'react'

const OPTIONS = [
  { mode: 'light', label: 'Light', Icon: LightModeIcon },
  { mode: 'dark', label: 'Dark', Icon: DarkModeIcon },
  { mode: 'system', label: 'System', Icon: ContrastIcon },
] as const

function ThemeMenu() {
  const { mode, setMode } = useColorScheme()
  const [button, setButton] = useState<HTMLElement | null>(null)
  const chosen = OPTIONS.find((option) => option.mode === mode)

  return (
    <>
      <ListItemButton
        aria-haspopup="menu"
        aria-expanded={button !== null}
        onClick={(event) => setButton(event.currentTarget)}
        sx={{ px: 3, py: 2 }}
      >
        <ListItemIcon>
          <ContrastIcon color="primary" />
        </ListItemIcon>
        <ListItemText primary="Light or dark" secondary={chosen?.label} />
        <ChevronRightIcon color="action" />
      </ListItemButton>
      <Menu
        anchorEl={button}
        open={button !== null}
        onClose={() => setButton(null)}
      >
        {OPTIONS.map(({ mode: option, label, Icon }) => (
          <MenuItem
            key={option}
            role="menuitemradio"
            aria-checked={mode === option}
            selected={mode === option}
            onClick={() => {
              setMode(option)
              setButton(null)
            }}
          >
            <ListItemIcon>
              <Icon fontSize="small" />
            </ListItemIcon>
            <ListItemText sx={{ pr: 3 }}>{label}</ListItemText>
            {mode === option && <CheckIcon color="primary" fontSize="small" />}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export default ThemeMenu
