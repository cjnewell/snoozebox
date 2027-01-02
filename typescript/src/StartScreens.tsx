import { Navigate, Outlet } from 'react-router'
import { loadHouseholdIds } from './households.ts'
import Loading from './Loading.tsx'
import Page from './Page.tsx'
import { useLoaded } from './useLoaded.ts'

/** Opens the household on this phone. Someone who has none gets a welcome. */
function StartScreens() {
  const households = useLoaded('households', loadHouseholdIds)

  if (households.value?.length) {
    return <Navigate to={`/households/${households.value[0]}`} replace />
  }
  return (
    <Page>
      {households.value ? (
        <Outlet />
      ) : (
        <Loading
          what="your household"
          failed={households.failed}
          onRetry={households.retry}
        />
      )}
    </Page>
  )
}

export default StartScreens
