import { afterEach, describe, expect, it } from 'vitest'
import type { VueWrapper } from '@vue/test-utils'
import HintClock from '../HintClock.vue'
import { clockTime } from '@/game/clockTime'
import { mountComponent } from '@/test/mountComponent'

let wrapper: VueWrapper
afterEach(() => wrapper.unmount())

describe('HintClock', () => {
  it('shows the correct Clock Time with its Lit Place and its digits', () => {
    wrapper = mountComponent(HintClock, { time: clockTime(7, 15), hours: 12 })
    expect(wrapper.find('[data-lit-tick]').exists()).toBe(true)
    expect(wrapper.findAll('.c-num.lit').map((n) => n.text())).toEqual(['7'])
    expect(wrapper.text()).toContain('7:15')
  })

  it('shows the Minute Circles the teaching line names', () => {
    wrapper = mountComponent(HintClock, { time: clockTime(7, 15), hours: 12 })
    expect(wrapper.findAll('[data-minute-circle]')).toHaveLength(12)
  })

  it('in 13–24 shows the 13–24 face and writes the hour after midnight 00', () => {
    wrapper = mountComponent(HintClock, { time: clockTime(12, 15), hours: 24 })
    expect(wrapper.find('[data-circle24]').exists()).toBe(true)
    expect(wrapper.findAll('.c-num.lit').map((n) => n.text())).toEqual(['00'])
    expect(wrapper.get('.big-time').text()).toBe('00:15')
  })
})
