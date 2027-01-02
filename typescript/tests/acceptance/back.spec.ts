import { expect, test } from '@playwright/test'
import {
  add,
  choose,
  dialog,
  goBack,
  heading,
  MILO,
  openThemeMenuFromHome,
  startHousehold,
  startHouseholdAndOpenList,
} from './helpers.ts'

// Android's back gesture. The app is told of it by a plugin, which these tests
// stand in for. Leaving the app can only be seen on a phone.

test('goes back a screen', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Babies')
  await goBack(page)
  await expect(heading(page)).toHaveText('Baby Tracker')
})

test('closes a dialog, and only then goes back a screen', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Babies')
  await add(page, MILO)
  await page.getByRole('button', { name: MILO.Name }).click()
  await dialog(page).getByRole('button', { name: 'Edit' }).click()
  await dialog(page).getByLabel('Name').fill('Someone Else')

  // From the form to the details, as Cancel does.
  await goBack(page)
  await expect(dialog(page)).toHaveAccessibleName(MILO.Name)
  await goBack(page)
  await expect(dialog(page)).toBeHidden()
  await expect(heading(page)).toHaveText('Babies')
  await goBack(page)
  await expect(heading(page)).toHaveText('Baby Tracker')
})

test('closes an open list of options, and keeps the form', async ({ page }) => {
  await startHouseholdAndOpenList(page, 'Caretakers')
  await page.getByRole('button', { name: 'Add caretaker' }).click()
  await dialog(page).getByLabel('Name').fill('Sam Example')
  await dialog(page).getByRole('combobox', { name: 'Type' }).click()
  await expect(page.getByRole('listbox')).toBeVisible()

  await goBack(page)
  await expect(page.getByRole('listbox')).toBeHidden()
  await expect(dialog(page).getByLabel('Name')).toHaveValue('Sam Example')
  await choose(dialog(page), 'Type', 'Father')
})

test('closes the theme menu, then the settings', async ({ page }) => {
  await startHousehold(page)
  await openThemeMenuFromHome(page)
  await goBack(page)
  await expect(page.getByRole('menu')).toBeHidden()
  await expect(dialog(page)).toHaveAccessibleName('Settings')
  await goBack(page)
  await expect(dialog(page)).toBeHidden()
  await expect(heading(page)).toHaveText('Baby Tracker')
})

test('goes from the questions back to the welcome', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'I’m new here' }).click()
  await expect(heading(page)).toHaveText('About you')
  await goBack(page)
  await expect(heading(page)).toHaveText('Welcome to Baby Tracker')
})

test('never goes back to the questions from the home screen', async ({ page }) => {
  await startHousehold(page)
  await goBack(page)
  await page.waitForTimeout(300)
  await expect(heading(page)).toHaveText('Baby Tracker')
})
