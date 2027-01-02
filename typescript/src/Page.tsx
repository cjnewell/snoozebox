import Container from '@mui/material/Container'
import type { ReactNode } from 'react'
import { screenHeight } from './theme.ts'

/** The space a screen sits in, as tall as the phone. */
function Page({ children }: { children: ReactNode }) {
  return (
    <Container
      component="main"
      maxWidth="sm"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: screenHeight,
      }}
    >
      {children}
    </Container>
  )
}

export default Page
