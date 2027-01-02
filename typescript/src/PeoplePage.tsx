import AddIcon from '@mui/icons-material/Add'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Fab from '@mui/material/Fab'
import IconButton from '@mui/material/IconButton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router'
import { showValue, type Field } from './fields.ts'
import HouseholdHeader from './HouseholdHeader.tsx'
import { useHousehold } from './households.ts'
import Loading from './Loading.tsx'
import {
  loadPeople,
  sortPeople,
  type Kind,
  type Person,
  type SortDirection,
} from './people.ts'
import PersonDialog from './PersonDialog.tsx'
import { aboveBottomEdge } from './theme.ts'
import { useLoaded } from './useLoaded.ts'

/** A list of caretakers or babies, to add to, view and edit. */
function PeoplePage({ kind }: { kind: Kind }) {
  const household = useHousehold()
  const people = useLoaded(household.id, () => loadPeople(household.id, kind))
  // The ID of the person in the dialog, or 'new' to add one.
  const [openId, setOpenId] = useState<string>()

  function showSaved(saved: Person) {
    const others = people.value?.filter(({ id }) => id !== saved.id) ?? []
    people.setValue([...others, saved])
  }

  return (
    <>
      <HouseholdHeader
        title={kind.many.charAt(0).toUpperCase() + kind.many.slice(1)}
        before={
          <IconButton
            component={Link}
            to={`/households/${household.id}`}
            aria-label="Back to home"
            color="inherit"
            edge="start"
          >
            <ArrowBackIcon />
          </IconButton>
        }
      />

      {people.value ? (
        <>
          {people.value.length === 0 ? (
            <Typography color="textSecondary" sx={{ m: 'auto' }}>
              No {kind.many} yet. Use + to add one.
            </Typography>
          ) : (
            <PeopleTable
              kind={kind}
              people={people.value}
              onOpen={(person) => setOpenId(person.id)}
            />
          )}
          <Fab
            aria-label={`Add ${kind.one}`}
            onClick={() => setOpenId('new')}
            sx={{
              position: 'sticky',
              bottom: aboveBottomEdge,
              alignSelf: 'flex-end',
              flexShrink: 0,
              mt: 'auto',
              mb: 2,
            }}
          >
            <AddIcon />
          </Fab>
        </>
      ) : (
        <Loading what={kind.many} failed={people.failed} onRetry={people.retry} />
      )}

      {openId && (
        <PersonDialog
          kind={kind}
          person={people.value?.find(({ id }) => id === openId)}
          onSaved={showSaved}
          onClose={() => setOpenId(undefined)}
        />
      )}
    </>
  )
}

function PeopleTable({
  kind,
  people,
  onOpen,
}: {
  kind: Kind
  people: Person[]
  onOpen: (person: Person) => void
}) {
  const columns = kind.fields.filter(({ name }) => kind.columns.includes(name))
  const [sort, setSort] = useState<{ field: Field; direction: SortDirection }>({
    field: columns[0],
    direction: 'asc',
  })

  function sortBy(field: Field) {
    const reverse = sort.field === field && sort.direction === 'asc'
    setSort({ field, direction: reverse ? 'desc' : 'asc' })
  }

  return (
    <Card sx={{ flexShrink: 0, mb: 2 }}>
      <Table sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
            {columns.map((field) => (
              <TableCell
                key={field.name}
                sortDirection={sort.field === field && sort.direction}
              >
                <TableSortLabel
                  active={sort.field === field}
                  direction={sort.field === field ? sort.direction : 'asc'}
                  onClick={() => sortBy(field)}
                >
                  {field.label}
                </TableSortLabel>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody
          sx={{ '& tr:last-child td': { borderBottom: 'none' } }}
        >
          {sortPeople(people, sort.field, sort.direction).map((person) => (
            // The whole row can be clicked. The button inside it makes the
            // row reachable by keyboard, and its clicks bubble up to here.
            <TableRow
              key={person.id}
              hover
              onClick={() => onOpen(person)}
              sx={{ cursor: 'pointer' }}
            >
              {columns.map((field) =>
                field.name === 'name' ? (
                  <TableCell key={field.name} sx={{ overflowWrap: 'anywhere' }}>
                    <ButtonBase
                      sx={{ typography: 'subtitle1', textAlign: 'start' }}
                    >
                      {person.name}
                    </ButtonBase>
                  </TableCell>
                ) : (
                  <TableCell key={field.name} sx={{ color: 'text.secondary' }}>
                    {showValue(field, person[field.name])}
                  </TableCell>
                ),
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

export default PeoplePage
