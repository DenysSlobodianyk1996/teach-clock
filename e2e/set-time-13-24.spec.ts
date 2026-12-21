import { startingWith, t } from './i18n.ts'
import { expect, test, type Page } from '@playwright/test'
import { startRound } from './round.ts'
import { closeWrongPopup, wrongPopup } from './teach.ts'

const CLOCK_SHOWS = t('app.clockShows', { time: '' })

/** The Clock Time the Round's clock shows, read from its label. */
async function shownTime(page: Page) {
  const label = await page
    .locator('.clock-side')
    .getByRole('img', { name: startingWith(CLOCK_SHOWS) })
    .getAttribute('aria-label')
  return label!.replace(CLOCK_SHOWS, '')
}

/** Types a time written as 13–24 writes it, such as 15:40 or 00:15, and presses Enter. */
async function typeTime(page: Page, time: string) {
  await page.keyboard.type(time.replace(':', ''))
  await page.keyboard.press('Enter')
}

test('a Set Time 13–24 Teach Round: 24 typed once and fixed, the Hint, the Summary', async ({
  page,
}) => {
  await startRound(page, { game: 'setTime', mode: 'teach', level: 15, hours: 24 })
  const clock = page.locator('.clock-side svg.clock')
  const hours = page.getByRole('button', { name: t('round.hours') })
  const minutes = page.getByRole('button', { name: t('round.minutes') })
  const error = page.getByText(t('round.errors.hourLate'))
  /** Never 24:xx and never 1–12. */
  const asked = /^(00|1[3-9]|2[0-3]):(00|15|30|45)$/

  await expect(clock.locator('[data-circle24]')).toHaveText('24')
  await expect(page.getByText(t('round.rangeLate', { from: 13, to: 23 }))).toBeVisible()

  // Focused from the keyboard, a box shows its own border and no second ring around it.
  await page.keyboard.press('Tab')
  for (let i = 0; i < 12 && !(await hours.evaluate((b) => b === document.activeElement)); i++)
    await page.keyboard.press('Tab')
  await expect(hours).toBeFocused()
  await expect(hours).toHaveCSS('outline-style', 'none')
  await expect(hours).toHaveClass(/focus/)

  // 24 is no hour here: an error to fix, not a wrong Answer.
  const first = await shownTime(page)
  expect(first).toMatch(asked)
  await typeTime(page, '24:15')
  await expect(error).toBeVisible()
  await expect(wrongPopup(page)).toBeHidden()

  // Fixed to an hour that is not the Task's, off the 15-minute step: now it is a wrong Answer.
  const wrong = first.startsWith('00') ? '13:01' : '00:01'
  await hours.click()
  await expect(error).toBeVisible()
  await typeTime(page, wrong)
  await expect(error).toBeHidden()
  const popup = wrongPopup(page)
  await expect(popup.locator('.big-time')).toHaveText(first)
  await expect(popup.locator('[data-circle24]')).toHaveText('24')
  await expect(popup.locator('[data-minute-circle]')).toHaveCount(11)
  await closeWrongPopup(page, 'setCorrect')
  await expect(hours).toHaveText(first.slice(0, 2))
  await expect(minutes).toHaveText(first.slice(3))
  await page.getByRole('button', { name: t('round.submit') }).click()
  await expect(page.getByRole('status')).toHaveText(t('teach.right'))

  for (let n = 2; n <= 10; n++) {
    await expect(page.getByText(t('round.progress', { n, total: 10 }))).toBeVisible()
    const time = await shownTime(page)
    expect(time).toMatch(asked)
    await typeTime(page, time)
    await expect(page.getByRole('status')).toHaveText(t('teach.right'))
  }

  await expect(page).toHaveURL(/\/summary$/)
  await expect(page.locator('.details')).toContainText(
    `${t('levels.15.name')} · ${t('hours.24.name')}`,
  )
  await expect(page.locator('svg.clock [data-circle24]')).toHaveCount(11)
  await expect(page.locator('[data-minute-circle]')).toHaveCount(0)
  await expect(
    page
      .getByRole('region', { name: t('summary.wrong') })
      .getByRole('listitem')
      .filter({
        hasText: t('summary.pair', {
          caption: t('summary.firstTry'),
          first: wrong,
          answer: first,
        }),
      }),
  ).toBeVisible()
})
