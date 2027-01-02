import { Navigate, Outlet, useParams } from 'react-router'
import { loadHousehold } from './households.ts'
import Loading from './Loading.tsx'
import Page from './Page.tsx'
import { useLoaded } from './useLoaded.ts'

/** Finds the household in the address, for the screens inside it to use. */
function HouseholdScreens() {
  const { householdId = '' } = useParams()
  const household = useLoaded(householdId, () => loadHousehold(householdId))

  if (household.value === null) return <Navigate to="/" replace />
  return (
    <Page>
      {household.value ? (
        <Outlet context={household.value} />
      ) : (
        <Loading
          what="your household"
          failed={household.failed}
          onRetry={household.retry}
        />
      )}
    </Page>
  )
}

export default HouseholdScreens
