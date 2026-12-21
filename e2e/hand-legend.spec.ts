/**
 * The legend by the clock: which hand shows what, and in Teach the numbers each one reads, drawn as on
 * the clock. Drag Arrows has it on every screen; Set Time only in Teach and only where there is room.
 */
import { expect, test, type Page } from '@playwright/test'
import { startRound } from './round.ts'

const legend = (page: Page) => page.locator('.answer-side .legend')

for (const hours of [12, 24] as const) {
  test(`Drag Arrows ${hours}: the numbers show in Teach, not in Test`, async ({ page }) => {
    await startRound(page, { game: 'dragArrows', mode: 'teach', level: 15, hours })
    await expect(legend(page).locator('.c-num')).toHaveText(hours === 24 ? '16' : '4')
    await expect(legend(page).locator('.c-minute-circle-num')).toHaveText('20')
  })
}

test('Drag Arrows in Test: the hands only, as the clock has no Minute Circles', async ({
  page,
}) => {
  await startRound(page, { game: 'dragArrows', mode: 'test', level: 15 })
  await expect(legend(page)).toBeVisible()
  await expect(legend(page).locator('text')).toHaveCount(0)
})

for (const [width, height] of [
  [1024, 768],
  [1280, 800],
  [1280, 720],
  [1214, 605],
  [1440, 900],
  [810, 1440],
  [608, 1080],
] as const) {
  test.describe(`Set Time on ${width} × ${height}`, () => {
    test.use({ viewport: { width, height } })

    test('Teach shows the legend with nothing to scroll; Test has none', async ({ page }) => {
      await startRound(page, { game: 'setTime', mode: 'teach', level: 15 })
      await expect(legend(page)).toBeVisible()
      // Both pictures at one size, however tight the layout.
      const heights = await legend(page)
        .locator('svg')
        .evaluateAll((all) => all.map((e) => e.getBoundingClientRect().height))
      expect(heights[0]).toBe(heights[1])
      const main = page.locator('main')
      expect(await main.evaluate((m) => m.scrollHeight - m.clientHeight)).toBeLessThanOrEqual(0)
      await startRound(page, { game: 'setTime', mode: 'test', level: 15 })
      await expect(legend(page)).toHaveCount(0)
    })
  })
}

for (const [width, height] of [
  [360, 640],
  [412, 915],
  [1280, 560],
] as const) {
  test.describe(`Set Time on ${width} × ${height}`, () => {
    test.use({ viewport: { width, height } })

    test('Teach leaves the legend out, so the clock keeps its size', async ({ page }) => {
      await startRound(page, { game: 'setTime', mode: 'teach', level: 15 })
      await expect(legend(page)).toBeHidden()
    })
  })
}
