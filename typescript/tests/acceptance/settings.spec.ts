import { expect, test } from '@playwright/test'
import {
  dialog,
  expectReadable,
  heading,
  openSettings,
  openThemeMenuFromHome,
  startHousehold,
  themeSetting,
} from './helpers.ts'

test.beforeEach(({ page }) => startHousehold(page))

test('the cog opens the settings, and the cross closes them (N5)', async ({
  page,
}) => {
  await openSettings(page)
  await expect(dialog(page).getByRole('listitem')).toHaveText([
    'Babies',
    'Caretakers',
    'Light or darkSystem',
  ])

  await dialog(page).getByRole('button', { name: 'Close' }).click()
  await expect(dialog(page)).toBeHidden()
  await expect(heading(page)).toHaveText('Baby Tracker')
})

test('the settings are not on home itself (N5)', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible()
  for (const setting of ['Babies', 'Caretakers', 'Light or dark']) {
    await expect(page.getByText(setting, { exact: true })).toBeHidden()
  }
  await expect(page.getByRole('button', { name: 'Theme' })).toBeHidden()
})

test('the settings show which of light or dark was chosen (N5)', async ({
  page,
}) => {
  await openThemeMenuFromHome(page)
  await page.getByRole('menuitemradio', { name: 'Dark' }).click()
  await expect(page.getByRole('menu')).toBeHidden()
  await expect(themeSetting(page)).toHaveText('Light or darkDark')
})

for (const mode of ['light', 'dark'] as const) {
  test(`the settings are readable in ${mode} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode })
    await openSettings(page)
    for (const text of ['Settings', 'Babies', 'Light or dark', 'System']) {
      await expectReadable(
        dialog(page).getByText(text, { exact: true }),
        mode,
      )
    }

    await themeSetting(page).click()
    for (const choice of ['Light', 'Dark', 'System']) {
      await expectReadable(
        page.getByRole('menuitemradio', { name: choice }),
        mode,
      )
    }
  })
}
