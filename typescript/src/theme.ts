/**
 * The design guide: every font, text size, color, space and corner in the app.
 *
 * Change a value here and it changes everywhere. Components must refer to these
 * by role (`primary`, `h1`, `text.secondary`) and never contain their own colors,
 * fonts or sizes.
 */
import '@fontsource-variable/nunito'
import { createTheme } from '@mui/material/styles'

const fontFamily = '"Nunito Variable", system-ui, sans-serif'

const fontWeights = { regular: 400, medium: 600, bold: 700 }

// 1rem is 16px, unless the user has asked their browser for larger text.
const textSizes = {
  pageTitle: '1.5rem',
  dialogTitle: '1.25rem',
  body: '1rem',
  label: '0.875rem',
  caption: '0.8125rem',
}

const colors = {
  light: {
    primary: '#2F6F68', // things you can act on
    onPrimary: '#FFFFFF', // text and icons on top of primary
    background: '#FAF7F2', // behind everything
    surface: '#FFFFFF', // cards, menus and dialogs
    text: '#26322F',
    textSecondary: '#5C6B67',
    divider: '#E4DFD6',
    fieldBorder: '#7F8C88',
    error: '#B3261E',
    scrim: 'rgba(38, 50, 47, 0.45)', // dims the page behind a dialog
  },
  dark: {
    primary: '#8CCBBF',
    onPrimary: '#10302B',
    background: '#1B2428',
    surface: '#253035',
    text: '#E8ECEA',
    textSecondary: '#A9B7B4',
    divider: '#37444A',
    fieldBorder: '#7C8C90',
    error: '#F2B8B5',
    scrim: 'rgba(8, 12, 14, 0.6)',
  },
}

// Components space themselves in multiples of this, in pixels.
const spacing = 8

const corners = { control: 10, card: 16, dialog: 20 }

// The parts of the screen under the phone's clock, camera and home bar.
const edges = {
  top: 'env(safe-area-inset-top, 0px)',
  right: 'env(safe-area-inset-right, 0px)',
  bottom: 'env(safe-area-inset-bottom, 0px)',
  left: 'env(safe-area-inset-left, 0px)',
}

/** The height that a screen can fill without going under those parts. */
export const screenHeight = `calc(100svh - ${edges.top} - ${edges.bottom})`

/** How far something stuck to the bottom of the screen sits above it. */
export const aboveBottomEdge = `calc(${2 * spacing}px + ${edges.bottom})`

// The rest of this file hands the values above to MUI.

function palette(scheme: (typeof colors)['light']) {
  return {
    primary: { main: scheme.primary, contrastText: scheme.onPrimary },
    error: { main: scheme.error },
    background: { default: scheme.background, paper: scheme.surface },
    text: { primary: scheme.text, secondary: scheme.textSecondary },
    divider: scheme.divider,
    action: { active: scheme.textSecondary }, // icons that are not primary
  }
}

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: { palette: palette(colors.light) },
    dark: { palette: palette(colors.dark) },
  },
  spacing,
  shape: { borderRadius: corners.control },
  typography: {
    fontFamily,
    fontWeightRegular: fontWeights.regular,
    fontWeightMedium: fontWeights.medium,
    fontWeightBold: fontWeights.bold,
    h1: { fontSize: textSizes.pageTitle, fontWeight: fontWeights.bold },
    h2: { fontSize: textSizes.dialogTitle, fontWeight: fontWeights.bold },
    body1: { fontSize: textSizes.body },
    body2: { fontSize: textSizes.label },
    subtitle1: { fontSize: textSizes.body, fontWeight: fontWeights.medium },
    subtitle2: { fontSize: textSizes.label, fontWeight: fontWeights.bold },
    button: {
      fontSize: textSizes.body,
      fontWeight: fontWeights.bold,
      textTransform: 'none',
    },
    caption: { fontSize: textSizes.caption },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: (current) => ({
        body: {
          padding: `${edges.top} ${edges.right} ${edges.bottom} ${edges.left}`,
        },
        // Scrolled content passes behind this, not behind the clock.
        'body::before': {
          content: '""',
          position: 'fixed',
          inset: '0 0 auto',
          height: edges.top,
          zIndex: current.zIndex.appBar,
          backgroundColor: current.vars.palette.background.default,
        },
      }),
    },
    MuiPaper: {
      // MUI lightens raised surfaces in dark mode; use the surface color as is.
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: corners.card } },
    },
    MuiCardContent: {
      styleOverrides: {
        root: { '&:last-child': { paddingBottom: 2 * spacing } },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: corners.dialog },
        root: ({ theme: current }) => ({
          '& .MuiBackdrop-root': {
            backgroundColor: colors.light.scrim,
            ...current.applyStyles('dark', { backgroundColor: colors.dark.scrim }),
          },
        }),
      },
    },
    MuiFab: {
      defaultProps: { color: 'primary' },
      styleOverrides: { root: { borderRadius: corners.card } },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: ({ theme: current }) => ({
          borderColor: colors.light.fieldBorder,
          ...current.applyStyles('dark', { borderColor: colors.dark.fieldBorder }),
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme: current }) => ({
          fontSize: textSizes.body,
          borderColor: current.vars.palette.divider,
        }),
        head: ({ theme: current }) => ({
          fontSize: textSizes.label,
          fontWeight: fontWeights.bold,
          color: current.vars.palette.text.secondary,
        }),
      },
    },
  },
})
