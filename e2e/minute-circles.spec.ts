import { expect, test } from '@playwright/test'
import { clockPoint, handsAt, MINUTE_TIP } from './hands.ts'
import { startRound } from './round.ts'

const CIRCLES = '.clock-side [data-minute-circle]'
/** How far from the pin the Minute Circles sit, in clock units. */
const CIRCLE_DISTANCE = 111

for (const game of ['setTime', 'dragArrows'] as const) {
  for (const [hours, count] of [
    [12, 12],
    [24, 11],
  ] as const) {
    test(`${game} in ${hours}: a Teach Round shows the Minute Circles, a Test Round does not`, async ({
      page,
    }) => {
      await startRound(page, { game, mode: 'teach', level: 15, hours })
      const clock = page.locator('.clock-side svg.clock')
      await expect(page.locator(CIRCLES)).toHaveCount(count)
      await expect(page.locator(CIRCLES).first()).toHaveText('05')
      for (const circle of await page.locator(CIRCLES).all())
        await expect(circle).toBeInViewport({ ratio: 1 })
      const teach = await clock.boundingBox()

      page.on('dialog', (dialog) => dialog.accept())
      await startRound(page, { game, mode: 'test', level: 15, hours })
      await expect(clock).toBeVisible()
      await expect(page.locator(CIRCLES)).toHaveCount(0)
      // The clock does not jump between the Modes.
      expect(await clock.boundingBox()).toEqual(teach)
    })
  }
}

test('a hand is dragged with the pointer out over the Minute Circles', async ({ page }) => {
  await startRound(page, { game: 'dragArrows', mode: 'teach', level: 5, hours: 12 })
  await expect(page.locator(handsAt('12:00'))).toBeVisible()
  const start = await clockPoint(page, 0, MINUTE_TIP)
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  for (const angle of [30, 60, 90, 120]) {
    const over = await clockPoint(page, angle, CIRCLE_DISTANCE)
    await page.mouse.move(over.x, over.y)
  }
  await page.mouse.up()
  await expect(page.locator(handsAt('12:20'))).toBeVisible()
})
