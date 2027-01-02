import { expect, test } from '@playwright/test'
import {
  add,
  breakDatabase,
  dialog,
  expectReadable,
  fillIn,
  HOUSEHOLD,
  MILO,
  names,
  openListFromHome,
  startHouseholdAndOpenList,
} from './helpers.ts'

test('adds, views and edits several babies (H3)', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Babies')
  await expect(page.getByText('No babies yet')).toBeVisible()
  await expect(page.getByText(HOUSEHOLD)).toBeVisible()

  await add(page, MILO)
  await add(page, { Name: 'Ada Example', 'Date of birth': '2024-11-02' })
  await expect(names(page)).toHaveText(['Ada Example', 'Milo Example'])

  await page.getByRole('button', { name: MILO.Name }).click()
  await expect(dialog(page)).toHaveAccessibleName('Milo Example')
  await expect(dialog(page).getByRole('term')).toHaveText(['Date of birth'])
  await expect(dialog(page).getByRole('definition')).toHaveText(['14 March 2026'])

  await dialog(page).getByRole('button', { name: 'Edit' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Edit baby')
  await fillIn(page, { Name: 'Miles Example', 'Date of birth': '2026-03-15' })
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Miles Example')
  await dialog(page).getByRole('button', { name: 'Close' }).click()

  await page.reload()
  await expect(page.locator('tbody tr')).toHaveText([
    'Ada Example2 November 2024',
    'Miles Example15 March 2026',
  ])
})

test('sorts babies by date of birth', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Babies')
  await add(page, MILO)
  await add(page, { Name: 'Zoe Example', 'Date of birth': '2024-11-02' })
  const header = page.getByRole('columnheader', { name: 'Date of birth' })

  await header.getByRole('button').click()
  await expect(names(page)).toHaveText(['Zoe Example', 'Milo Example'])
  await header.getByRole('button').click()
  await expect(names(page)).toHaveText(['Milo Example', 'Zoe Example'])
})

test('explains a missing name and a future birth date', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Babies')
  await page.getByRole('button', { name: 'Add baby' }).click()
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page).getByText('Enter a name')).toBeVisible()
  await expect(dialog(page).getByText('Enter a full date of birth')).toBeVisible()

  await fillIn(page, { Name: 'Milo Example', 'Date of birth': '2999-01-01' })
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(
    dialog(page).getByText('Date of birth cannot be in the future'),
  ).toBeVisible()
})

test('works with the network off (S1)', async ({ page, context }) => {
  await startHouseholdAndOpenList(page, 'Babies')
  await context.setOffline(true)

  await add(page, MILO)
  await page.getByRole('link', { name: 'Back to home' }).click()
  await openListFromHome(page, 'Caretakers')
  await add(page, {
    Name: 'Sam Example',
    Type: 'Grandparent',
    'Date of birth': '1958-03-14',
    Gender: 'Other',
  })

  await context.setOffline(false)
  await page.reload()
  await expect(names(page)).toHaveText(['Robin Example', 'Sam Example'])
  await page.getByRole('link', { name: 'Back to home' }).click()
  await openListFromHome(page, 'Babies')
  await expect(names(page)).toHaveText(['Milo Example'])
})

test('asks no server for anything', async ({ page, baseURL }) => {
  const elsewhere: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    const local = url.origin === baseURL && !url.pathname.startsWith('/api')
    if (!local && url.protocol.startsWith('http')) elsewhere.push(url.href)
  })
  await startHouseholdAndOpenList(page, 'Babies')
  await add(page, MILO)
  expect(elsewhere).toEqual([])
})

test('a failed save adds nothing, and can be tried again', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Babies')
  await page.getByRole('button', { name: 'Add baby' }).click()
  await fillIn(page, MILO)

  const mend = await breakDatabase(page, 'executeSet')
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page).getByRole('alert')).toContainText('save')

  await mend()
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page)).toBeHidden()
  await page.reload()
  await expect(names(page)).toHaveText(['Milo Example'])
})

for (const timezoneId of ['Pacific/Auckland', 'America/Los_Angeles']) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId })

    test('a birth date is the day that was entered (S9)', async ({ page }) => {
      await startHouseholdAndOpenList(page, 'Babies')
      await add(page, MILO)
      await expect(page.getByRole('cell', { name: '14 March 2026' })).toBeVisible()

      await page.reload()
      await page.getByRole('button', { name: MILO.Name }).click()
      await expect(dialog(page).getByRole('definition')).toHaveText([
        '14 March 2026',
      ])
      await dialog(page).getByRole('button', { name: 'Edit' }).click()
      await expect(dialog(page).getByLabel('Date of birth')).toHaveValue(
        '2026-03-14',
      )
    })
  })
}

for (const mode of ['light', 'dark'] as const) {
  test(`babies are readable in ${mode} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode })
    await startHouseholdAndOpenList(page, 'Babies')
    await expectReadable(page.getByText('No babies yet'), mode)
    await expectReadable(page.getByText(HOUSEHOLD), mode)

    await add(page, MILO)
    await expectReadable(page.getByRole('button', { name: MILO.Name }), mode)
    await expectReadable(page.getByRole('cell', { name: '14 March 2026' }), mode)

    await page.getByRole('button', { name: MILO.Name }).click()
    await expectReadable(dialog(page).getByText('14 March 2026'), mode)
  })
}
