import AddIcon from '@mui/icons-material/Add'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import Fab from '@mui/material/Fab'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import CaretakerDialog from './CaretakerDialog.tsx'
import {
  loadCaretakers,
  sortCaretakers,
  TYPE_LABELS,
  type Caretaker,
  type SortColumn,
  type SortDirection,
} from './caretakers.ts'

const COLUMNS: { column: SortColumn; label: string }[] = [
  { column: 'name', label: 'Name' },
  { column: 'caretaker_type', label: 'Type' },
]

function CaretakersPage() {
  const [caretakers, setCaretakers] = useState<Caretaker[]>()
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(1)
  // The ID of the caretaker in the dialog, or 'new' to add one.
  const [openId, setOpenId] = useState<string>()

  useEffect(() => {
    let current = true
    loadCaretakers().then(
      (loaded) => current && setCaretakers(loaded),
      () => current && setLoadFailed(true),
    )
    return () => {
      current = false
    }
  }, [attempt])

  function retry() {
    setLoadFailed(false)
    setAttempt(attempt + 1)
  }

  function showSaved(saved: Caretaker) {
    setCaretakers((all = []) =>
      all.some(({ id }) => id === saved.id)
        ? all.map((caretaker) => (caretaker.id === saved.id ? saved : caretaker))
        : [...all, saved],
    )
  }

  return (
    <Container
      component="main"
      maxWidth="sm"
      sx={{ display: 'flex', flexDirection: 'column', minHeight: '100svh' }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', py: 2 }}>
        <IconButton
          component={Link}
          to="/"
          aria-label="Back to home"
          color="inherit"
          edge="start"
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h1">Caretakers</Typography>
      </Stack>

      {loadFailed ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={retry}>
              Retry
            </Button>
          }
        >
          Couldn’t load caretakers.
        </Alert>
      ) : !caretakers ? (
        <CircularProgress aria-label="Loading caretakers" sx={{ m: 'auto' }} />
      ) : (
        <>
          {caretakers.length === 0 ? (
            <Typography color="textSecondary" sx={{ m: 'auto' }}>
              No caretakers yet. Use + to add one.
            </Typography>
          ) : (
            <CaretakersTable
              caretakers={caretakers}
              onOpen={(caretaker) => setOpenId(caretaker.id)}
            />
          )}
          <Fab
            aria-label="Add caretaker"
            onClick={() => setOpenId('new')}
            sx={{
              position: 'sticky',
              bottom: (theme) => theme.spacing(2),
              alignSelf: 'flex-end',
              flexShrink: 0,
              mt: 'auto',
              mb: 2,
            }}
          >
            <AddIcon />
          </Fab>
        </>
      )}

      {openId && (
        <CaretakerDialog
          caretaker={caretakers?.find(({ id }) => id === openId)}
          onSaved={showSaved}
          onClose={() => setOpenId(undefined)}
        />
      )}
    </Container>
  )
}

function CaretakersTable({
  caretakers,
  onOpen,
}: {
  caretakers: Caretaker[]
  onOpen: (caretaker: Caretaker) => void
}) {
  const [sort, setSort] = useState<{
    column: SortColumn
    direction: SortDirection
  }>({ column: 'name', direction: 'asc' })

  function sortBy(column: SortColumn) {
    const reverse = sort.column === column && sort.direction === 'asc'
    setSort({ column, direction: reverse ? 'desc' : 'asc' })
  }

  return (
    <Card sx={{ flexShrink: 0, mb: 2 }}>
      <Table sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
            {COLUMNS.map(({ column, label }) => (
              <TableCell
                key={column}
                sortDirection={sort.column === column && sort.direction}
              >
                <TableSortLabel
                  active={sort.column === column}
                  direction={sort.column === column ? sort.direction : 'asc'}
                  onClick={() => sortBy(column)}
                >
                  {label}
                </TableSortLabel>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody
          sx={{ '& tr:last-child td': { borderBottom: 'none' } }}
        >
          {sortCaretakers(caretakers, sort.column, sort.direction).map(
            (caretaker) => (
              // The whole row can be clicked. The button inside it makes the
              // row reachable by keyboard, and its clicks bubble up to here.
              <TableRow
                key={caretaker.id}
                hover
                onClick={() => onOpen(caretaker)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell sx={{ overflowWrap: 'anywhere' }}>
                  <ButtonBase
                    sx={{ typography: 'subtitle1', textAlign: 'start' }}
                  >
                    {caretaker.name}
                  </ButtonBase>
                </TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>
                  {TYPE_LABELS[caretaker.caretaker_type]}
                </TableCell>
              </TableRow>
            ),
          )}
        </TableBody>
      </Table>
    </Card>
  )
}

export default CaretakersPage
