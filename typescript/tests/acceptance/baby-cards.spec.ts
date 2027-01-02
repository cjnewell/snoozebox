import { expect, test } from '@playwright/test'
import {
  ADA,
  add,
  babyCards,
  breakDatabase,
  expectReadable,
  MILO,
  requestForFirstBaby,
  returnHome,
  startHouseholdAndOpenList,
} from './helpers.ts'

test.beforeEach(({ page }) => startHouseholdAndOpenList(page, 'Babies'))

test('one baby has one card (N1, N2)', async ({ page }) => {
  await add(page, MILO)
  await returnHome(page)
  await expect(babyCards(page)).toHaveText([MILO.Name])
})

test('several babies have a card each, in name order (N1, N2)', async ({
  page,
}) => {
  await add(page, MILO)
  await add(page, ADA)
  await returnHome(page)
  await expect(babyCards(page)).toHaveText([ADA.Name, MILO.Name])
})

test('offers a retry when the babies cannot be loaded', async ({ page }) => {
  await add(page, MILO)
  const mend = await breakDatabase(page, 'query')
  await returnHome(page)
  await expect(page.getByRole('alert')).toContainText('Couldn’t load babies.')
  await expect(babyCards(page)).toHaveCount(0)
  await expect(requestForFirstBaby(page)).toBeHidden()

  await mend()
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(babyCards(page)).toHaveText([MILO.Name])
})

for (const mode of ['light', 'dark'] as const) {
  test(`the cards are readable in ${mode} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode })
    await add(page, MILO)
    await returnHome(page)
    await expectReadable(babyCards(page), mode)
  })
}
