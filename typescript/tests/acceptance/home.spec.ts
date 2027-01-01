import { expect, test, type Page } from '@playwright/test'
import { expectReadable, resetData } from './helpers.ts'

test.beforeEach(({ request }) => resetData(request))

const heading = (page: Page) => page.getByRole('heading', { level: 1 })

async function chooseTheme(page: Page, name: string) {
  await page.getByRole('button', { name: 'Theme' }).click()
  await page.getByRole('menuitemradio', { name }).click()
  await expect(page.getByRole('menu')).toBeHidden()
}

test('opens caretakers from home, and goes back', async ({ page }) => {
  await page.goto('/')
  await expect(heading(page)).toHaveText('Baby Tracker')

  await page.getByRole('link', { name: 'Caretakers' }).click()
  await expect(page).toHaveURL('/caretakers')
  await expect(heading(page)).toHaveText('Caretakers')

  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(page).toHaveURL('/')
  await expect(heading(page)).toHaveText('Baby Tracker')
})

test('the browser back button and refresh work', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Caretakers' }).click()
  await page.reload()
  await expect(heading(page)).toHaveText('Caretakers')

  await page.goBack()
  await expect(heading(page)).toHaveText('Baby Tracker')
})

test('an unknown address goes home', async ({ page }) => {
  await page.goto('/nowhere')
  await expect(page).toHaveURL('/')
  await expect(heading(page)).toHaveText('Baby Tracker')
})

test('starts on System and follows the device as it changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await expectReadable(heading(page), 'light')

  await page.emulateMedia({ colorScheme: 'dark' })
  await expectReadable(heading(page), 'dark')

  await page.getByRole('button', { name: 'Theme' }).click()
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

    await page.getByRole('link', { name: 'Caretakers' }).click()
    await expect(heading(page)).toHaveText('Caretakers')
    await expectReadable(heading(page), chosen)

    await page.reload()
    await expectReadable(heading(page), chosen)

    await page.goto('/')
    await chooseTheme(page, 'System')
    await expectReadable(heading(page), device)
  })
}
