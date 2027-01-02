import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'

/** The first screen anyone sees. */
function WelcomePage() {
  return (
    <Stack spacing={3} sx={{ my: 'auto', py: 2, textAlign: 'center' }}>
      <Typography variant="h1">Welcome to Baby Tracker</Typography>
      <Typography color="textSecondary">
        Keep your family’s records on your phone.
      </Typography>
      <Button component={Link} to="/about-you" variant="contained" size="large">
        I’m new here
      </Button>
    </Stack>
  )
}

export default WelcomePage
