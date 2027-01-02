import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'

/** Shown in place of something that is loading, or that failed to load. */
function Loading({
  what,
  failed,
  onRetry,
}: {
  what: string
  failed: boolean
  onRetry: () => void
}) {
  if (!failed) {
    return <CircularProgress aria-label={`Loading ${what}`} sx={{ m: 'auto' }} />
  }
  return (
    <Alert
      severity="error"
      action={
        <Button color="inherit" onClick={onRetry}>
          Retry
        </Button>
      }
    >
      Couldn’t load {what}.
    </Alert>
  )
}

export default Loading
