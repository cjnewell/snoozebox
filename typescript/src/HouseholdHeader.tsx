import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { useHousehold } from './households.ts'

/** The top of every household screen: its title, and which household it is. */
function HouseholdHeader({
  title,
  before,
  after,
}: {
  title: string
  before?: ReactNode
  after?: ReactNode
}) {
  const household = useHousehold()
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', py: 2 }}>
      {before}
      <Stack sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="h1">{title}</Typography>
        <Typography variant="body2" color="textSecondary" noWrap>
          {household.name}
        </Typography>
      </Stack>
      {after}
    </Stack>
  )
}

export default HouseholdHeader
