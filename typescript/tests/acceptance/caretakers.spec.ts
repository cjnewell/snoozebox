import { expect, test, type Page } from '@playwright/test'
import { addCaretaker, expectReadable, resetData, SAM } from './helpers.ts'

test.beforeEach(({ request }) => resetData(request))

const dialog = (page: Page) => page.getByRole('dialog')
const names = (page: Page) => page.locator('tbody td:first-child')

async function choose(page: Page, field: string, option: string) {
  await dialog(page).getByRole('combobox', { name: field }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

async function openSam(page: Page) {
  await page.goto('/caretakers')
  await page.getByRole('button', { name: SAM.name }).click()
}

test('adds the first caretaker, which is still there after a refresh', async ({
  page,
}) => {
  await page.goto('/caretakers')
  await expect(page.getByText('No caretakers yet')).toBeVisible()

  await page.getByRole('button', { name: 'Add caretaker' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Add caretaker')
  await dialog(page).getByLabel('Name').fill('Alex Example')
  await choose(page, 'Type', 'Father')
  await dialog(page).getByLabel('Date of birth').fill('1992-04-17')
  await choose(page, 'Gender', 'Male')
  await dialog(page).getByRole('button', { name: 'Save' }).click()

  await expect(dialog(page)).toBeHidden()
  const row = page.getByRole('row', { name: 'Alex Example Father' })
  await expect(row).toBeVisible()
  await page.reload()
  await expect(row).toBeVisible()
})

test('shows every detail of a caretaker, then closes', async ({
  page,
  request,
}) => {
  await addCaretaker(request)
  await page.goto('/caretakers')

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

test('can be opened and closed with only a keyboard', async ({
  page,
  request,
}) => {
  await addCaretaker(request)
  await page.goto('/caretakers')
  const sam = page.getByRole('button', { name: SAM.name })

  await sam.focus()
  await page.keyboard.press('Enter')
  await expect(dialog(page)).toBeVisible()
  await page.keyboard.press('Escape')

  await expect(dialog(page)).toBeHidden()
  await expect(sam).toBeFocused()
})

test('edits a caretaker in the same dialog', async ({ page, request }) => {
  await addCaretaker(request)
  await openSam(page)
  await dialog(page).getByRole('button', { name: 'Edit' }).click()

  await expect(dialog(page)).toHaveAccessibleName('Edit caretaker')
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Sam Example')
  await expect(dialog(page).getByLabel('Type')).toHaveText('Grandparent')
  await expect(dialog(page).getByLabel('Date of birth')).toHaveValue('1958-03-14')
  await expect(dialog(page).getByLabel('Gender')).toHaveText('Other')

  await dialog(page).getByLabel('Name').fill('Sam Changed')
  await choose(page, 'Type', 'Guardian')
  await dialog(page).getByLabel('Date of birth').fill('1960-01-02')
  await choose(page, 'Gender', 'Female')
  await dialog(page).getByRole('button', { name: 'Save' }).click()

  await expect(dialog(page)).toHaveAccessibleName('Sam Changed')
  await expect(dialog(page).getByRole('definition')).toHaveText([
    'Guardian',
    '2 January 1960',
    'Female',
  ])
  await dialog(page).getByRole('button', { name: 'Close' }).click()
  await page.reload()
  await expect(page.locator('tbody tr')).toHaveText(['Sam ChangedGuardian'])
})

test('cancelling an edit changes nothing', async ({ page, request }) => {
  await addCaretaker(request)
  await openSam(page)
  await dialog(page).getByRole('button', { name: 'Edit' }).click()
  await dialog(page).getByLabel('Name').fill('Someone Else')
  await dialog(page).getByRole('button', { name: 'Cancel' }).click()

  await expect(dialog(page)).toHaveAccessibleName('Sam Example')
  await dialog(page).getByRole('button', { name: 'Close' }).click()
  await expect(names(page)).toHaveText(['Sam Example'])
})

test('cancelling an add changes nothing', async ({ page }) => {
  await page.goto('/caretakers')
  await page.getByRole('button', { name: 'Add caretaker' }).click()
  await dialog(page).getByLabel('Name').fill('Someone Else')

  // A click outside keeps the form open, so nothing typed is lost by accident.
  await page.mouse.click(5, 5)
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Someone Else')

  await dialog(page).getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog(page)).toBeHidden()
  await expect(page.getByText('No caretakers yet')).toBeVisible()
})

test('explains what is wrong before saving', async ({ page }) => {
  await page.goto('/caretakers')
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

test('sorts by clicking a column, and reverses on a second click', async ({
  page,
  request,
}) => {
  await addCaretaker(request, { name: 'Casey', caretaker_type: 'father' })
  await addCaretaker(request, { name: 'Alex', caretaker_type: 'other' })
  await addCaretaker(request, { name: 'Drew', caretaker_type: 'mother' })
  await addCaretaker(request, { name: 'Blake', caretaker_type: 'father' })
  await page.goto('/caretakers')
  const header = (name: string) => page.getByRole('columnheader', { name })

  await expect(names(page)).toHaveText(['Alex', 'Blake', 'Casey', 'Drew'])
  await expect(header('Name')).toHaveAttribute('aria-sort', 'ascending')

  await header('Name').getByRole('button').click()
  await expect(names(page)).toHaveText(['Drew', 'Casey', 'Blake', 'Alex'])
  await expect(header('Name')).toHaveAttribute('aria-sort', 'descending')

  await header('Type').getByRole('button').click()
  await expect(names(page)).toHaveText(['Drew', 'Blake', 'Casey', 'Alex'])
  await expect(header('Type')).toHaveAttribute('aria-sort', 'ascending')

  await header('Type').getByRole('button').click()
  await expect(names(page)).toHaveText(['Alex', 'Blake', 'Casey', 'Drew'])
})

// These two cut the connection to the API. Nothing stands in for its answers.

test('offers a retry when the list cannot be loaded', async ({
  page,
  request,
}) => {
  await addCaretaker(request)
  await page.route('**/api/**', (route) => route.abort())
  await page.goto('/caretakers')
  await expect(page.getByRole('alert')).toContainText('load caretakers')

  await page.unroute('**/api/**')
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(names(page)).toHaveText(['Sam Example'])
})

test('keeps what was typed when saving fails', async ({ page, request }) => {
  await addCaretaker(request)
  await openSam(page)
  await dialog(page).getByRole('button', { name: 'Edit' }).click()
  await dialog(page).getByLabel('Name').fill('Sam Changed')

  await page.route('**/api/**', (route) => route.abort())
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page).getByRole('alert')).toContainText('save')
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Sam Changed')

  await page.unroute('**/api/**')
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Sam Changed')
})

for (const mode of ['light', 'dark'] as const) {
  test(`the list, dialog and form are readable in ${mode} mode`, async ({
    page,
    request,
  }) => {
    await page.emulateMedia({ colorScheme: mode })
    await addCaretaker(request)
    await page.goto('/caretakers')
    await expectReadable(page.getByRole('heading', { level: 1 }), mode)
    await expectReadable(page.getByText('Type'), mode)
    await expectReadable(page.getByRole('button', { name: SAM.name }), mode)
    await expectReadable(page.getByRole('cell', { name: 'Grandparent' }), mode)

    await page.getByRole('button', { name: SAM.name }).click()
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
