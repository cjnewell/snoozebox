import { expect, test } from '@playwright/test'
import {
  babyCards,
  dialog,
  expectReadable,
  fillIn,
  MILO,
  requestForFirstBaby,
  startHousehold,
} from './helpers.ts'

test.beforeEach(({ page }) => startHousehold(page))

test('a new household adds its first baby from home (N6)', async ({ page }) => {
  await expect(requestForFirstBaby(page)).toBeVisible()
  await page.getByRole('button', { name: 'Add a baby' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Add baby')
  await fillIn(page, MILO)
  await dialog(page).getByRole('button', { name: 'Save' }).click()

  await expect(dialog(page)).toBeHidden()
  await expect(babyCards(page)).toHaveText([MILO.Name])
  await expect(requestForFirstBaby(page)).toBeHidden()

  await page.reload()
  await expect(babyCards(page)).toHaveText([MILO.Name])
})

test('cancelling the first baby leaves home asking for one (N6)', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Add a baby' }).click()
  await fillIn(page, MILO)
  await dialog(page).getByRole('button', { name: 'Cancel' }).click()

  await expect(dialog(page)).toBeHidden()
  await expect(requestForFirstBaby(page)).toBeVisible()
  await expect(babyCards(page)).toHaveCount(0)
})

for (const mode of ['light', 'dark'] as const) {
  test(`the request for a first baby is readable in ${mode} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: mode })
    await expectReadable(requestForFirstBaby(page), mode)
  })
}
