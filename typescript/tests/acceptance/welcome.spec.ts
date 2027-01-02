import { expect, test } from '@playwright/test'
import {
  choose,
  dialog,
  expectReadable,
  heading,
  HOUSEHOLD,
  openListFromHome,
  ROBIN,
  startHousehold,
} from './helpers.ts'

test('someone new makes a household, and is its first caretaker', async ({
  page,
}) => {
  await page.goto('/')
  await expect(heading(page)).toHaveText('Welcome to Baby Tracker')

  await startHousehold(page)
  await expect(page).toHaveURL(/\/households\/[0-9a-f-]{36}$/)
  await expect(page.getByText(HOUSEHOLD)).toBeVisible()

  await openListFromHome(page, 'Caretakers')
  await page.getByRole('button', { name: ROBIN.name }).click()
  // The welcome screen doesn't ask for the last two.
  await expect(dialog(page).getByRole('definition')).toHaveText([
    ROBIN.relationship,
    'Not added yet',
    'Not added yet',
  ])
})

test('the welcome is only shown once', async ({ page }) => {
  await startHousehold(page)
  const home = page.url()

  await page.goto('/')
  await expect(page).toHaveURL(home)
  await expect(heading(page)).toHaveText('Baby Tracker')
})

test('explains what is missing, and can go back', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'I’m new here' }).click()
  await page.getByRole('button', { name: 'Get started' }).click()
  await expect(page.getByText('Enter a name')).toHaveCount(2)
  await expect(
    page.getByText('Choose a relationship to the child'),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Back' }).click()
  await expect(heading(page)).toHaveText('Welcome to Baby Tracker')
  await page.reload()
  await expect(heading(page)).toHaveText('Welcome to Baby Tracker')
})

test('offers a retry when the on-phone database cannot be opened', async ({
  page,
}) => {
  await startHousehold(page)
  // Break it as soon as it appears, before the app can use it.
  await page.addInitScript(() => {
    new MutationObserver((_changes, observer) => {
      const database = document.querySelector('jeep-sqlite')
      if (!database) return
      observer.disconnect()
      Object.defineProperty(database, 'open', {
        configurable: true,
        value: () => Promise.reject(new Error('Broken by the test')),
      })
    }).observe(document, { childList: true, subtree: true })
  })
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('load your household')

  await page.evaluate(() =>
    Reflect.deleteProperty(document.querySelector('jeep-sqlite')!, 'open'),
  )
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByText(HOUSEHOLD)).toBeVisible()
})

for (const mode of ['light', 'dark'] as const) {
  test(`the welcome is readable in ${mode} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode })
    await page.goto('/')
    await expectReadable(heading(page), mode)
    await expectReadable(page.getByText('Keep your family’s records'), mode)

    await page.getByRole('link', { name: 'I’m new here' }).click()
    await expectReadable(heading(page), mode)
    await page.getByRole('button', { name: 'Get started' }).click()
    await expectReadable(page.getByText('Enter a name').first(), mode)
    await choose(page.locator('form'), 'Relationship to the child', 'Father')
    await expectReadable(
      page.getByRole('combobox', { name: 'Relationship to the child' }),
      mode,
    )
  })
}
