import { expect, test, type Page } from '@playwright/test'
import {
  add,
  breakDatabase,
  choose,
  dialog,
  expectReadable,
  HOUSEHOLD,
  names,
  openListFromHome,
  ROBIN,
  SAM,
  startHouseholdAndOpenList,
} from './helpers.ts'

// Robin started the household, so is always in the list.

async function openSam(page: Page) {
  await startHouseholdAndOpenList(page, 'Caretakers')
  await add(page, SAM)
  await page.getByRole('button', { name: SAM.Name }).click()
}

test('adds a caretaker, which is still there after a refresh', async ({
  page,
}) => {
  await startHouseholdAndOpenList(page, 'Caretakers')
  await expect(page.getByText(HOUSEHOLD)).toBeVisible()

  await page.getByRole('button', { name: 'Add caretaker' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Add caretaker')
  await dialog(page).getByLabel('Name').fill('Alex Example')
  await choose(dialog(page), 'Type', 'Father')
  await dialog(page).getByLabel('Date of birth').fill('1992-04-17')
  await choose(dialog(page), 'Gender', 'Male')
  await dialog(page).getByRole('button', { name: 'Save' }).click()

  await expect(dialog(page)).toBeHidden()
  const row = page.getByRole('row', { name: 'Alex Example Father' })
  await expect(row).toBeVisible()
  await page.reload()
  await expect(row).toBeVisible()
})

test('shows every detail of a caretaker, then closes', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Caretakers')
  await add(page, SAM)

  // Anywhere on the row works, not only the name.
  await page.getByRole('cell', { name: 'Grandparent' }).click()

  await expect(dialog(page)).toHaveAccessibleName('Sam Example')
  await expect(dialog(page).getByRole('term')).toHaveText([
    'Type',
    'Date of birth',
    'Gender',
  ])
  await expect(dialog(page).getByRole('definition')).toHaveText([
    'Grandparent',
    '14 March 1958',
    'Other',
  ])

  await dialog(page).getByRole('button', { name: 'Close' }).click()
  await expect(dialog(page)).toBeHidden()
})

test('can be opened and closed with only a keyboard', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Caretakers')
  await add(page, SAM)
  const sam = page.getByRole('button', { name: SAM.Name })

  await sam.focus()
  await page.keyboard.press('Enter')
  await expect(dialog(page)).toBeVisible()
  await page.keyboard.press('Escape')

  await expect(dialog(page)).toBeHidden()
  await expect(sam).toBeFocused()
})

test('edits a caretaker in the same dialog', async ({ page }) => {
  await openSam(page)
  await dialog(page).getByRole('button', { name: 'Edit' }).click()

  await expect(dialog(page)).toHaveAccessibleName('Edit caretaker')
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Sam Example')
  await expect(dialog(page).getByLabel('Type')).toHaveText('Grandparent')
  await expect(dialog(page).getByLabel('Date of birth')).toHaveValue('1958-03-14')
  await expect(dialog(page).getByLabel('Gender')).toHaveText('Other')

  await dialog(page).getByLabel('Name').fill('Sam Changed')
  await choose(dialog(page), 'Type', 'Guardian')
  await dialog(page).getByLabel('Date of birth').fill('1960-01-02')
  await choose(dialog(page), 'Gender', 'Female')
  await dialog(page).getByRole('button', { name: 'Save' }).click()

  await expect(dialog(page)).toHaveAccessibleName('Sam Changed')
  await expect(dialog(page).getByRole('definition')).toHaveText([
    'Guardian',
    '2 January 1960',
    'Female',
  ])
  await dialog(page).getByRole('button', { name: 'Close' }).click()
  await page.reload()
  await expect(page.locator('tbody tr')).toHaveText([
    'Robin ExampleMother',
    'Sam ChangedGuardian',
  ])
})

test('cancelling an edit changes nothing', async ({ page }) => {
  await openSam(page)
  await dialog(page).getByRole('button', { name: 'Edit' }).click()
  await dialog(page).getByLabel('Name').fill('Someone Else')
  await dialog(page).getByRole('button', { name: 'Cancel' }).click()

  await expect(dialog(page)).toHaveAccessibleName('Sam Example')
  await dialog(page).getByRole('button', { name: 'Close' }).click()
  await expect(names(page)).toHaveText([ROBIN.name, SAM.Name])
})

test('cancelling an add changes nothing', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Caretakers')
  await page.getByRole('button', { name: 'Add caretaker' }).click()
  await dialog(page).getByLabel('Name').fill('Someone Else')

  // A click outside keeps the form open, so nothing typed is lost by accident.
  await page.mouse.click(5, 5)
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Someone Else')

  await dialog(page).getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog(page)).toBeHidden()
  await expect(names(page)).toHaveText([ROBIN.name])
})

test('explains what is wrong before saving', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Caretakers')
  await page.getByRole('button', { name: 'Add caretaker' }).click()
  await dialog(page).getByRole('button', { name: 'Save' }).click()

  for (const message of [
    'Enter a name',
    'Choose a type',
    'Enter a full date of birth',
    'Choose a gender',
  ]) {
    await expect(dialog(page).getByText(message)).toBeVisible()
  }

  await dialog(page).getByLabel('Name').fill('   ')
  await dialog(page).getByLabel('Date of birth').fill('2999-01-01')
  await expect(dialog(page).getByText('Enter a name')).toBeHidden()
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page).getByText('Enter a name')).toBeVisible()
  await expect(
    dialog(page).getByText('Date of birth cannot be in the future'),
  ).toBeVisible()
})

test('sorts by clicking a column, and reverses on a second click', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Caretakers')
  const others = { 'Date of birth': '1990-01-01', Gender: 'Other' }
  await add(page, { ...others, Name: 'Casey', Type: 'Father' })
  await add(page, { ...others, Name: 'Alex', Type: 'Other' })
  await add(page, { ...others, Name: 'Blake', Type: 'Father' })
  const header = (name: string) => page.getByRole('columnheader', { name })

  await expect(names(page)).toHaveText(['Alex', 'Blake', 'Casey', ROBIN.name])
  await expect(header('Name')).toHaveAttribute('aria-sort', 'ascending')

  await header('Name').getByRole('button').click()
  await expect(names(page)).toHaveText([ROBIN.name, 'Casey', 'Blake', 'Alex'])
  await expect(header('Name')).toHaveAttribute('aria-sort', 'descending')

  await header('Type').getByRole('button').click()
  await expect(names(page)).toHaveText([ROBIN.name, 'Blake', 'Casey', 'Alex'])
  await expect(header('Type')).toHaveAttribute('aria-sort', 'ascending')

  await header('Type').getByRole('button').click()
  await expect(names(page)).toHaveText(['Alex', 'Blake', 'Casey', ROBIN.name])
})

test('offers a retry when the list cannot be loaded', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Caretakers')
  await page.getByRole('link', { name: 'Back to home' }).click()

  const mend = await breakDatabase(page, 'query')
  await openListFromHome(page, 'Caretakers')
  await expect(page.getByRole('alert')).toContainText('load caretakers')

  await mend()
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(names(page)).toHaveText([ROBIN.name])
})

test('keeps what was typed when saving fails', async ({ page }) => {
  await openSam(page)
  await dialog(page).getByRole('button', { name: 'Edit' }).click()
  await dialog(page).getByLabel('Name').fill('Sam Changed')

  const mend = await breakDatabase(page, 'executeSet')
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page).getByRole('alert')).toContainText('save')
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Sam Changed')

  await mend()
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Sam Changed')
})

for (const mode of ['light', 'dark'] as const) {
  test(`the list, dialog and form are readable in ${mode} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: mode })
    await startHouseholdAndOpenList(page, 'Caretakers')
    await add(page, SAM)
    await expectReadable(page.getByRole('heading', { level: 1 }), mode)
    await expectReadable(page.getByText('Type', { exact: true }), mode)
    await expectReadable(page.getByRole('button', { name: SAM.Name }), mode)
    await expectReadable(page.getByRole('cell', { name: 'Grandparent' }), mode)

    await page.getByRole('button', { name: SAM.Name }).click()
    await expectReadable(dialog(page).getByRole('heading'), mode)
    await expectReadable(dialog(page).getByText('Date of birth'), mode)
    await expectReadable(dialog(page).getByText('14 March 1958'), mode)

    await dialog(page).getByRole('button', { name: 'Edit' }).click()
    await dialog(page).getByLabel('Name').fill('')
    await dialog(page).getByRole('button', { name: 'Save' }).click()
    await expectReadable(dialog(page).getByText('Enter a name'), mode)
    await expectReadable(dialog(page).getByLabel('Date of birth'), mode)
    await expectReadable(dialog(page).getByRole('button', { name: 'Cancel' }), mode)
  })
}
