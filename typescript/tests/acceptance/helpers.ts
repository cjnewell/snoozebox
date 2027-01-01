import { expect, type APIRequestContext, type Locator } from '@playwright/test'

const API = 'http://127.0.0.1:8001'

export const SAM = {
  name: 'Sam Example',
  date_of_birth: '1958-03-14',
  gender: 'other',
  caretaker_type: 'grandparent',
}

export async function resetData(request: APIRequestContext) {
  expect((await request.post(`${API}/test/reset`)).ok()).toBe(true)
}

export async function addCaretaker(
  request: APIRequestContext,
  details: Partial<typeof SAM> = {},
) {
  const response = await request.post(`${API}/caretakers`, {
    data: { ...SAM, ...details },
  })
  expect(response.ok()).toBe(true)
}

/**
 * Check that text is readable against what is behind it (WCAG AA, 4.5:1), and
 * that the background suits the mode. Reads what the browser actually drew, so
 * it holds for any colors in the design guide.
 */
export async function expectReadable(text: Locator, mode: 'light' | 'dark') {
  await expect
    .poll(async () => {
      const { color, background } = await text.evaluate((element) => {
        let behind: Element | null = element
        const transparent = 'rgba(0, 0, 0, 0)'
        while (
          behind &&
          getComputedStyle(behind).backgroundColor === transparent
        ) {
          behind = behind.parentElement
        }
        return {
          color: getComputedStyle(element).color,
          background: getComputedStyle(behind ?? document.body).backgroundColor,
        }
      })
      const [front, back] = [luminance(color), luminance(background)]
      const contrast =
        (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05)
      return {
        readable: contrast >= 4.5,
        background: back > 0.5 ? 'light' : 'dark',
      }
    })
    .toEqual({ readable: true, background: mode })
}

function luminance(rgb: string): number {
  const [r, g, b] = rgb
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map((channel) => {
      const value = Number(channel) / 255
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
