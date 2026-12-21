import { describe, expect, it } from 'vitest'
import { mountComponent } from '@/test/mountComponent'
import { t } from '@/test/i18n'
import HandLegend from '../HandLegend.vue'

describe('HandLegend', () => {
  it('says which hand shows what', () => {
    const rows = mountComponent(HandLegend, { hours: 12 }).findAll('li')
    expect(rows.map((row) => row.text())).toEqual([t('round.hourHand'), t('round.minuteHand')])
    expect(rows[0]!.find('.c-hour').exists()).toBe(true)
    expect(rows[1]!.find('.c-min').exists()).toBe(true)
  })

  it.each([
    [12, '4'],
    [24, '16'],
  ] as const)(
    'with numbers, in Hours %i: an hour and a Minute Circle from the same place on the clock',
    (hours, hour) => {
      const [hourRow, minuteRow] = mountComponent(HandLegend, { hours, numbers: true }).findAll(
        'li',
      )
      expect(hourRow!.get('.c-num').text()).toBe(hour)
      expect(hourRow!.find('.c-minute-circle').exists()).toBe(false)
      expect(minuteRow!.find('.c-minute-circle').exists()).toBe(true)
      expect(minuteRow!.get('.c-minute-circle-num').text()).toBe('20')
    },
  )

  it('hides the pictures from screen readers, which get the words', () => {
    for (const svg of mountComponent(HandLegend, { hours: 24, numbers: true }).findAll('svg'))
      expect(svg.attributes('aria-hidden')).toBe('true')
  })
})
