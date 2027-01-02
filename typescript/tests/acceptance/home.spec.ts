import { expect, test, type Page } from '@playwright/test'
import {
  dialog,
  expectReadable,
  heading,
  HOUSEHOLD,
  openListFromHome,
  openThemeMenuFromHome,
  startHousehold,
  type List,
} from './helpers.ts'

const LISTS: List[] = ['Babies', 'Caretakers']

test.beforeEach(({ page }) => startHousehold(page))

async function chooseTheme(page: Page, name: string) {
  await openThemeMenuFromHome(page)
  await page.getByRole('menuitemradio', { name }).click()
  await expect(page.getByRole('menu')).toBeHidden()
  await dialog(page).getByRole('button', { name: 'Close' }).click()
}

for (const list of LISTS) {
  test(`opens ${list} from home, and goes back`, async ({ page }) => {
    const home = page.url()
    await openListFromHome(page, list)
    await expect(page).toHaveURL(`${home}/${list.toLowerCase()}`)

    await page.getByRole('link', { name: 'Back to home' }).click()
    await expect(page).toHaveURL(home)
    await expect(heading(page)).toHaveText('Baby Tracker')
  })
}

test('every screen shows which household it is (H2)', async ({ page }) => {
  await expect(page.getByText(HOUSEHOLD)).toBeVisible()
  for (const list of LISTS) {
    await openListFromHome(page, list)
    await expect(page.getByText(HOUSEHOLD)).toBeVisible()
    await page.getByRole('link', { name: 'Back to home' }).click()
  }
})

test('the browser back button and refresh work', async ({ page }) => {
  await openListFromHome(page, 'Caretakers')
  await page.reload()
  await expect(heading(page)).toHaveText('Caretakers')

  await page.goBack()
  await expect(heading(page)).toHaveText('Baby Tracker')
})

for (const address of [
  '/nowhere',
  '/households/00000000-0000-4000-8000-000000000000/babies',
]) {
  test(`${address} goes home`, async ({ page }) => {
    const home = page.url()
    await page.goto(address)
    await expect(page).toHaveURL(home)
    await expect(heading(page)).toHaveText('Baby Tracker')
  })
}

test('starts on System and follows the device as it changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await expectReadable(heading(page), 'light')

  await page.emulateMedia({ colorScheme: 'dark' })
  await expectReadable(heading(page), 'dark')

  await openThemeMenuFromHome(page)
  await expect(page.getByRole('menuitemradio')).toHaveText([
    'Light',
    'Dark',
    'System',
  ])
  await expect(page.getByRole('menuitemradio', { checked: true })).toHaveText(
    'System',
  )
})

for (const [device, choice] of [
  ['light', 'Dark'],
  ['dark', 'Light'],
] as const) {
  test(`${choice} overrides a ${device} device everywhere, and is remembered`, async ({
    page,
  }) => {
    const chosen = choice === 'Dark' ? 'dark' : 'light'
    await page.emulateMedia({ colorScheme: device })
    await page.goto('/')
    await chooseTheme(page, choice)
    await expectReadable(heading(page), chosen)

    await openListFromHome(page, 'Caretakers')
    await expectReadable(heading(page), chosen)

    await page.reload()
    await expectReadable(heading(page), chosen)

    await page.goto('/')
    await chooseTheme(page, 'System')
    await expectReadable(heading(page), device)
  })
}
