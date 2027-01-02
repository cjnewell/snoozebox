import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import AboutYouPage from './AboutYouPage.tsx'
import HomePage from './HomePage.tsx'
import HouseholdScreens from './HouseholdScreens.tsx'
import { BABIES, CARETAKERS } from './people.ts'
import PeoplePage from './PeoplePage.tsx'
import StartScreens from './StartScreens.tsx'
import SystemBarsColor from './SystemBarsColor.tsx'
import { theme } from './theme.ts'
import WelcomePage from './WelcomePage.tsx'

function App() {
  return (
    <ThemeProvider theme={theme} defaultMode="system" noSsr>
      <CssBaseline />
      <SystemBarsColor />
      <BrowserRouter>
        <Routes>
          <Route element={<StartScreens />}>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/about-you" element={<AboutYouPage />} />
          </Route>
          <Route path="/households/:householdId" element={<HouseholdScreens />}>
            <Route index element={<HomePage />} />
            <Route
              path="babies"
              element={<PeoplePage key="babies" kind={BABIES} />}
            />
            <Route
              path="caretakers"
              element={<PeoplePage key="caretakers" kind={CARETAKERS} />}
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
