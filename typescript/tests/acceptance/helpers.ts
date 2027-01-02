import { expect, type Locator, type Page } from '@playwright/test'

/** The person who starts the household in every test. */
export const ROBIN = { name: 'Robin Example', relationship: 'Mother' }
export const HOUSEHOLD = 'The Examples'

export const SAM = {
  Name: 'Sam Example',
  Type: 'Grandparent',
  'Date of birth': '1958-03-14',
  Gender: 'Other',
}

export const MILO = { Name: 'Milo Example', 'Date of birth': '2026-03-14' }

export const ADA = { Name: 'Ada Example', 'Date of birth': '2024-11-02' }

export const dialog = (page: Page) => page.getByRole('dialog')
export const names = (page: Page) => page.locator('tbody td:first-child')
export const heading = (page: Page) => page.getByRole('heading', { level: 1 })
export const babyCards = (page: Page) => page.getByRole('heading', { level: 2 })

export async function choose(form: Locator, field: string, option: string) {
  await form.getByRole('combobox', { name: field }).click()
  await form.page().getByRole('option', { name: option, exact: true }).click()
}

/** Go through the welcome screens, ending on the home screen. */
export async function startHousehold(page: Page) {
  await page.goto('/')
  await page.getByRole('link', { name: 'I’m new here' }).click()
  const form = page.locator('form')
  await form.getByLabel('Your name').fill(ROBIN.name)
  await choose(form, 'Relationship to the child', ROBIN.relationship)
  await form.getByLabel('Household name').fill(HOUSEHOLD)
  await form.getByRole('button', { name: 'Get started' }).click()
  await expect(heading(page)).toHaveText('Baby Tracker')
}

export type List = 'Babies' | 'Caretakers'

export const requestForFirstBaby = (page: Page) =>
  page.getByText('Add a baby to start tracking.')

export async function openSettings(page: Page) {
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Settings')
}

export const themeSetting = (page: Page) =>
  dialog(page).getByRole('button', { name: 'Light or dark' })

export async function openListFromHome(page: Page, list: List) {
  await openSettings(page)
  await dialog(page).getByRole('link', { name: list }).click()
  await expect(heading(page)).toHaveText(list)
}

export async function returnHome(page: Page) {
  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(heading(page)).toHaveText('Baby Tracker')
}

export async function startHouseholdAndOpenList(page: Page, list: List) {
  await startHousehold(page)
  await openListFromHome(page, list)
}

export async function openThemeMenuFromHome(page: Page) {
  await openSettings(page)
  await themeSetting(page).click()
  await expect(page.getByRole('menu')).toBeVisible()
}

/** Fill in the open form. Fields with options are chosen, others typed. */
export async function fillIn(page: Page, details: Record<string, string>) {
  for (const [field, value] of Object.entries(details)) {
    if (field === 'Type' || field === 'Gender') {
      await choose(dialog(page), field, value)
    } else {
      await dialog(page).getByLabel(field).fill(value)
    }
  }
}

/** Add someone to the list that is open. */
export async function add(page: Page, details: Record<string, string>) {
  await page.getByRole('button', { name: /^Add / }).click()
  await fillIn(page, details)
  await dialog(page).getByRole('button', { name: 'Save' }).click()
  await expect(dialog(page)).toBeHidden()
}

/** Do what Android does when someone makes its back gesture. */
export async function goBack(page: Page) {
  await page.evaluate(() => {
    const { Capacitor } = window as unknown as {
      Capacitor: {
        Plugins: { App: { notifyListeners(event: string, data: object): void } }
      }
    }
    Capacitor.Plugins.App.notifyListeners('backButton', { canGoBack: true })
  })
}

/**
 * Make one operation of the on-phone database fail, until the returned function
 * is called. The rest of the database stays real.
 */
export async function breakDatabase(page: Page, operation: 'query' | 'executeSet') {
  await page.evaluate((name) => {
    Object.defineProperty(document.querySelector('jeep-sqlite'), name, {
      configurable: true,
      value: () => Promise.reject(new Error('Broken by the test')),
    })
  }, operation)
  return () =>
    page.evaluate((name) => {
      Reflect.deleteProperty(document.querySelector('jeep-sqlite')!, name)
    }, operation)
}

const WCAG_AA_CONTRAST = 4.5

export async function expectReadable(text: Locator, mode: 'light' | 'dark') {
  await expect
    .poll(async () => {
      const { color, layersBehind } = await readDrawnColors(text)
      const removedFromPage = color === ''
      if (removedFromPage) return 'removed from the page while being checked'
      const background = flatten(layersBehind)
      const front = luminance(flatten([color, ...layersBehind]))
      const back = luminance(background)
      const contrast =
        (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05)
      return {
        readable: contrast >= WCAG_AA_CONTRAST,
        background: back > 0.5 ? 'light' : 'dark',
      }
    })
    .toEqual({ readable: true, background: mode })
}

function readDrawnColors(text: Locator) {
  return text.evaluate((element) => {
    const layersBehind: string[] = []
    for (let at: Element | null = element; at; at = at.parentElement) {
      layersBehind.push(getComputedStyle(at).backgroundColor)
    }
    return { color: getComputedStyle(element).color, layersBehind }
  })
}

type Rgb = [number, number, number]

const WHITE_PAGE: Rgb = [255, 255, 255]

function flatten(layersFromTheTop: string[]): Rgb {
  return layersFromTheTop.reduceRight<Rgb>((below, layer) => {
    const [r, g, b, opacity = 1] = layer.match(/[\d.]+/g)!.map(Number)
    const blend = (above: number, under: number) =>
      above * opacity + under * (1 - opacity)
    return [blend(r, below[0]), blend(g, below[1]), blend(b, below[2])]
  }, WHITE_PAGE)
}

function luminance(color: Rgb): number {
  const [r, g, b] = color.map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
