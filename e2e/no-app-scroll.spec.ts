/**
 * The app never scrolls as a whole (batch 25): the header stays on top, the Footer at the bottom,
 * and only <main> between them may scroll. On the phones below, no screen scrolls at all: an Oppo A
 * between its bars (360 × 728), a small phone (360 × 640) and a larger Display size (320 × 640).
 */
import { startingWith, t, tIn, LOCALES } from './i18n.ts'
import { expect, test, type Page } from '@playwright/test'

type Lookup = typeof t
type Game = 'dragHours' | 'dragMinutes' | 'dragArrows' | 'setTime'
const GAMES: Game[] = ['dragHours', 'dragMinutes', 'dragArrows', 'setTime']

/** How far the page and <main> scroll; 0 when the screen fits. */
async function scrolls(page: Page) {
  return page.evaluate(() => {
    const main = document.querySelector('main')!
    return {
      page: document.scrollingElement!.scrollHeight - innerHeight,
      main: main.scrollHeight - main.clientHeight,
    }
  })
}

async function expectNoScroll(page: Page, what: string) {
  expect(await scrolls(page), what).toEqual({ page: 0, main: 0 })
}

async function toSettings(page: Page, lookup: Lookup) {
  await page.goto('/')
  await page.getByLabel(lookup('welcome.nameLabel')).fill('Оля')
  await page.getByRole('button', { name: lookup('welcome.start') }).click()
  await expect(page.getByRole('button', { name: lookup('settings.play') })).toBeVisible()
}

for (const viewport of [
  { width: 360, height: 728 },
  { width: 360, height: 640 },
  { width: 320, height: 640 },
]) {
  for (const language of LOCALES) {
    const lookup: typeof t = (key, params) => tIn(language, key, params)

    test.describe(`a ${viewport.width} × ${viewport.height} phone in ${language}`, () => {
      test.use({ viewport })

      test.beforeEach(async ({ page }) => {
        await page.addInitScript(
          (value) => localStorage.setItem('teach-clock.locale', value),
          language,
        )
      })

      test('Welcome and Settings fit, the Footer on the screen', async ({ page }) => {
        await page.goto('/')
        await expect(page.getByRole('button', { name: lookup('welcome.start') })).toBeVisible()
        await expectNoScroll(page, 'Welcome')
        await toSettings(page, lookup)
        await expectNoScroll(page, 'Settings')
        const footer = (await page.getByRole('contentinfo').boundingBox())!
        expect(footer.y + footer.height, 'the Footer on the screen').toBeLessThanOrEqual(
          viewport.height,
        )
      })

      for (const game of ['dragArrows', 'setTime'] as const) {
        test(`Settings with four sections fit: ${game}, Hours below Level`, async ({ page }) => {
          await toSettings(page, lookup)
          await page
            .getByRole('radio', { name: startingWith(lookup(`games.${game}.name`)) })
            .check()
          await expectNoScroll(page, `Settings, ${game}`)
          const tops: number[] = []
          for (const section of ['game', 'mode', 'level', 'hours'] as const) {
            const heading = page.locator('legend').getByText(lookup(`settings.${section}`), {
              exact: true,
            })
            await expect(heading).toBeInViewport({ ratio: 1 })
            tops.push((await heading.boundingBox())!.y)
          }
          expect(tops, 'the sections in order').toEqual([...tops].sort((a, b) => a - b))
          // The sections stand apart: a gap at least twice the one between a section's own cards.
          const gaps = await page.locator('.settings').evaluate((settings) => {
            const groups = [...settings.querySelectorAll('.group')].map((g) =>
              g.getBoundingClientRect(),
            )
            return {
              sections: Math.min(...groups.slice(1).map((g, i) => g.top - groups[i]!.bottom)),
              cards: parseFloat(getComputedStyle(settings.querySelector('.row')!).rowGap),
            }
          })
          expect(gaps.sections, 'the sections apart').toBeGreaterThanOrEqual(2 * gaps.cards)
          const targets = page.locator('.settings').locator('.choice, .actions button')
          await expect(targets).toHaveCount(13)
          for (const target of await targets.all()) {
            await expect(target).toBeInViewport({ ratio: 1 })
            expect((await target.boundingBox())!.height, 'easy to tap').toBeGreaterThanOrEqual(44)
          }
        })

        test(`a ${game} Round in 13–24 fits with the circle above the rim, the Hint too`, async ({
          page,
        }) => {
          await toSettings(page, lookup)
          await page
            .getByRole('radio', { name: startingWith(lookup(`games.${game}.name`)) })
            .check()
          await page.getByRole('radio', { name: startingWith(lookup('hours.24.name')) }).check()
          await page.getByRole('radio', { name: startingWith(lookup('levels.15.name')) }).check()
          await page.getByRole('button', { name: lookup('settings.play') }).click()
          const circle = page.locator('.clock-side [data-circle24]')
          await expect(circle).toBeInViewport({ ratio: 1 })
          await expectNoScroll(page, `${game} 13–24`)
          const taskLine = (await page.locator('.task-no').boundingBox())!
          expect(
            (await circle.boundingBox())!.y,
            'the circle clear of the Task line',
          ).toBeGreaterThanOrEqual(taskLine.y + taskLine.height)

          // Never right: the untouched hands, and 00:01, off the 15-minute step.
          if (game === 'setTime') await page.keyboard.type('0001')
          await page.getByRole('button', { name: lookup('round.submit') }).click()
          const popup = page.getByRole('dialog')
          await expect(popup.locator('[data-circle24]')).toBeInViewport({ ratio: 1 })
          for (const button of await popup.getByRole('button').all())
            await expect(button).toBeInViewport({ ratio: 1 })
          expect(await popup.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(
            0,
          )
        })
      }

      test('Welcome with the name error showing fits', async ({ page }) => {
        await page.goto('/')
        await page.getByRole('button', { name: lookup('welcome.start') }).click()
        await expect(page.getByRole('alert')).toHaveText(lookup('welcome.nameRequired'))
        await expectNoScroll(page, 'Welcome with the error')
      })

      for (const game of GAMES) {
        for (const mode of ['teach', 'test'] as const) {
          test(`a ${game} Round in ${mode} fits`, async ({ page }) => {
            await toSettings(page, lookup)
            await page
              .getByRole('radio', { name: startingWith(lookup(`games.${game}.name`)) })
              .check()
            await page
              .getByRole('radio', { name: startingWith(lookup(`modes.${mode}.name`)) })
              .check()
            await page.getByRole('button', { name: lookup('settings.play') }).click()
            await expect(page.locator('.round')).toBeVisible()
            await expectNoScroll(page, `${game} ${mode}`)
          })
        }
      }
    })
  }
}

test.describe('a laptop window', () => {
  test.use({ viewport: { width: 1550, height: 780 } })

  test('Welcome fits: its decoration adds no scroll to <main>', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: t('welcome.start') })).toBeVisible()
    await expectNoScroll(page, 'Welcome')
  })
})

for (const viewport of [
  { width: 1024, height: 600 },
  { width: 900, height: 640 },
  { width: 1280, height: 560 },
  { width: 1366, height: 650 },
]) {
  test.describe(`a short ${viewport.width} × ${viewport.height} desktop window`, () => {
    test.use({ viewport, isMobile: false, hasTouch: false })

    for (const language of LOCALES) {
      const lookup: typeof t = (key, params) => tIn(language, key, params)

      test(`Settings with four sections and a 13–24 Round fit in ${language}`, async ({ page }) => {
        await page.addInitScript(
          (value) => localStorage.setItem('teach-clock.locale', value),
          language,
        )
        await toSettings(page, lookup)
        await page
          .getByRole('radio', { name: startingWith(lookup('games.dragArrows.name')) })
          .check()
        await page.getByRole('radio', { name: startingWith(lookup('hours.24.name')) }).check()
        await expectNoScroll(page, 'Settings, Drag Arrows')
        await page.getByRole('button', { name: lookup('settings.play') }).click()
        await expect(page.locator('.clock-side [data-circle24]')).toBeInViewport({ ratio: 1 })
        await expectNoScroll(page, 'dragArrows 13–24')
      })
    }
  })
}

test.describe('a long screen', () => {
  test.use({ viewport: { width: 360, height: 640 } })

  test('the Privacy Page scrolls inside <main>; the page and the header stay put', async ({
    page,
  }) => {
    await page.goto('/privacy-policy')
    await expect(page.getByRole('heading', { level: 1, name: t('privacy.title') })).toBeVisible()
    const { page: pageScroll, main } = await scrolls(page)
    expect(pageScroll, 'the page never scrolls').toBe(0)
    expect(main, '<main> has more to show').toBeGreaterThan(0)
    await page.locator('main').evaluate((m) => m.scrollTo(0, m.scrollHeight))
    const header = (await page.getByRole('banner').boundingBox())!
    expect(header.y, 'the header stays on top').toBe(0)
  })

  test('a new screen opens at the top of <main>', async ({ page }) => {
    await page.goto('/privacy-policy')
    await page.locator('main').evaluate((m) => m.scrollTo(0, m.scrollHeight))
    await page.goBack().catch(() => {})
    await page.goto('/')
    await page.getByRole('link', { name: t('footer.privacy') }).click()
    await expect(page.getByRole('heading', { level: 1, name: t('privacy.title') })).toBeVisible()
    expect(await page.locator('main').evaluate((m) => m.scrollTop)).toBe(0)
  })
})
