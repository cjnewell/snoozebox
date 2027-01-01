import CheckIcon from '@mui/icons-material/Check'
import ContrastIcon from '@mui/icons-material/Contrast'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import IconButton from '@mui/material/IconButton'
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
  // MUI remembers the choice in this browser.
  const { mode, setMode } = useColorScheme()
  const [button, setButton] = useState<HTMLElement | null>(null)

  return (
    <>
      <IconButton
        aria-label="Theme"
        aria-haspopup="menu"
        aria-expanded={button !== null}
        edge="end"
        onClick={(event) => setButton(event.currentTarget)}
      >
        <ContrastIcon />
      </IconButton>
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
