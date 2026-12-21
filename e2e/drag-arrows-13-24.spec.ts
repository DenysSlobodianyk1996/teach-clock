import { startingWith, t } from './i18n.ts'
import { expect, test } from '@playwright/test'
import { drag, handsAt, HOUR_TIP, setHands } from './hands.ts'
import { startRound } from './round.ts'
import { closeWrongPopup, wrongPopup } from './teach.ts'

test('a Drag Arrows 13–24 Teach Round: 00 at the top, 24 above the rim, the Hint, the Summary', async ({
  page,
}) => {
  await startRound(page, { game: 'dragArrows', mode: 'teach', level: 15, hours: 24 })

  const clock = page.locator('.clock-side svg.clock')
  const submit = page.getByRole('button', { name: t('round.submit') })
  const target = () => page.locator('.target').innerText()
  const progress = (n: number) =>
    page.getByText(`${t('round.progress', { n, total: 10 })} · ${t('modes.teach.name')}`)
  /** Never 24:xx, never 1–12, and never the start. */
  const asked = /^(00:(15|30|45)|(1[3-9]|2[0-3]):(00|15|30|45))$/

  // The face: 13–23 and 00, with 24 in its circle over the rim. The hands start at 00:00.
  await expect(clock.locator('.c-num:not(.c-lit-glow)')).toHaveCount(12)
  await expect(clock.locator('.c-num.lit')).toHaveText('00')
  await expect(clock.locator('[data-circle24]')).toHaveText('24')
  await expect(page.locator(handsAt('00:00'))).toBeVisible()

  // Only the Hour Hand moved, to an hour that is not the Task's: 14 or 15.
  const first = await target()
  expect(first).toMatch(asked)
  const wrongHour = first.startsWith('14') ? 15 : 14
  await drag(page, HOUR_TIP, 0, [15, (wrongHour - 12) * 30])
  await expect(page.locator(handsAt(`${wrongHour}:00`))).toBeVisible()
  await submit.click()
  const popup = wrongPopup(page)
  await expect(popup.locator('.big-time')).toHaveText(first)
  await expect(popup.locator('[data-circle24]')).toHaveText('24')
  await expect(popup.locator('[data-minute-circle]')).toHaveCount(11)
  await expect(popup.locator('.c-num.lit')).toHaveText(first.slice(0, 2))
  await closeWrongPopup(page, 'setCorrect')
  await expect(page.locator(handsAt(first))).toBeVisible()
  await submit.click()
  await expect(page.getByRole('status')).toHaveText(t('teach.right'))

  for (let n = 2; n <= 10; n++) {
    await expect(progress(n)).toBeVisible()
    await expect(page.locator(handsAt('00:00'))).toBeVisible()
    const time = await target()
    expect(time).toMatch(asked)
    await setHands(page, time)
    await submit.click()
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
          first: `${wrongHour}:00`,
          answer: first,
        }),
      }),
  ).toBeVisible()

  // Choose game keeps 13–24 picked, and Drag Hours shares it.
  await page.getByRole('button', { name: t('summary.toSettings') }).click()
  const late = page.getByRole('radio', { name: startingWith(t('hours.24.name')) })
  await expect(late).toBeChecked()
  await page.getByRole('radio', { name: startingWith(t('games.dragHours.name')) }).check()
  await expect(late).toBeChecked()
})
