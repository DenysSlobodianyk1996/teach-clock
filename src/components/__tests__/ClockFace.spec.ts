import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import ClockFace from '../ClockFace.vue'
import { clockTime } from '@/game/clockTime'
import { mountComponent } from '@/test/mountComponent'
import { t } from '@/test/i18n'

/** Fires a pointer event at a spot on the page, the way a finger or mouse would. */
async function pointer(
  target: DOMWrapper<Element> | VueWrapper,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  clientX = 0,
  clientY = 0,
  init: PointerEventInit = {},
) {
  target.element.dispatchEvent(
    new PointerEvent(type, { pointerId: 1, clientX, clientY, bubbles: true, ...init }),
  )
  await nextTick()
}

/** The rotation a hand is drawn with. */
const turn = (wrapper: VueWrapper, hand: 'hour' | 'minute') =>
  (wrapper.get(`[data-hand="${hand}"]`).element as SVGElement).style.transform

/** The rotation of the lit minute tick. */
const litTick = (wrapper: VueWrapper) =>
  (wrapper.get('[data-lit-tick]').element as SVGElement).style.transform

/** The numbers lit up on the face. */
const litNumbers = (wrapper: VueWrapper) => wrapper.findAll('.c-num.lit').map((n) => n.text())

describe('ClockFace', () => {
  it('names the Clock Time it shows', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(7, 45), hours: 12 })
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe(t('app.clockShows', { time: '7:45' }))
  })

  it('draws the numbers 1–12', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(3, 0), hours: 12 })
    expect(wrapper.findAll('text').map((t) => t.text())).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
    ])
  })

  it('turns the hands to the Clock Time, with the Hour Hand between numbers', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(7, 45), hours: 12 })
    expect(turn(wrapper, 'hour')).toBe('rotate(232.5deg)')
    expect(turn(wrapper, 'minute')).toBe('rotate(270deg)')
  })

  it('winds both hands together the shorter way, forward across 12', async () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(11, 55), hours: 12, animate: true })
    expect(wrapper.classes()).toContain('animate')
    await wrapper.setProps({ time: clockTime(12, 5) })
    expect(turn(wrapper, 'minute')).toBe('rotate(390deg)')
    expect(turn(wrapper, 'hour')).toBe('rotate(362.5deg)')
  })

  it('never turns the hands in opposite directions', async () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(12, 0), hours: 12, animate: true })
    // 6:30 is 5½ hours back: the Minute Hand winds back 5½ turns, the Hour Hand 165°.
    await wrapper.setProps({ time: clockTime(6, 30) })
    expect(turn(wrapper, 'minute')).toBe('rotate(-1980deg)')
    expect(turn(wrapper, 'hour')).toBe('rotate(-165deg)')
  })

  it('jumps straight to the new time when not animating', async () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(11, 55), hours: 12 })
    await wrapper.setProps({ time: clockTime(12, 5) })
    expect(turn(wrapper, 'minute')).toBe('rotate(30deg)')
    expect(turn(wrapper, 'hour')).toBe('rotate(2.5deg)')
  })

  it('lights nothing unless asked, as on Summary and popup clocks', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(7, 45), hours: 12 })
    expect(wrapper.find('[data-lit-tick]').exists()).toBe(false)
    expect(wrapper.find('.c-num.lit').exists()).toBe(false)
  })

  it('lights the minute tick and the hour number the hands point to', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(2, 55), hours: 12, pointed: true })
    expect(litTick(wrapper)).toBe('rotate(330deg)')
    expect(litNumbers(wrapper)).toEqual(['2'])
  })

  it('at 3:15 lights both the tick at 3 and the number 3', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(3, 15), hours: 12, pointed: true })
    expect(litTick(wrapper)).toBe('rotate(90deg)')
    expect(litNumbers(wrapper)).toEqual(['3'])
  })

  it('moves the lit places with the time', async () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(12, 0), hours: 12, pointed: true })
    expect(litTick(wrapper)).toBe('rotate(0deg)')
    expect(litNumbers(wrapper)).toEqual(['12'])
    await wrapper.setProps({ time: clockTime(4, 20) })
    expect(litTick(wrapper)).toBe('rotate(120deg)')
    expect(litNumbers(wrapper)).toEqual(['4'])
  })

  it('only animates when asked', () => {
    expect(mountComponent(ClockFace, { time: clockTime(3, 0), hours: 12 }).classes()).not.toContain(
      'animate',
    )
  })

  it('has no grips and emits nothing when read-only', async () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(3, 0), hours: 12 })
    expect(wrapper.find('.c-grip').exists()).toBe(false)
    await pointer(wrapper.find('[data-hand="minute"]'), 'pointerdown')
    await pointer(wrapper, 'pointermove', 200, 100)
    expect(wrapper.emitted('drag')).toBeUndefined()
  })
})

describe('ClockFace in 13–24', () => {
  it('draws 13–23 with 00 at the top, and 24 in a circle above the rim', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(3, 5), hours: 24 })
    expect(wrapper.findAll('.c-num').map((n) => n.text())).toEqual([
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '00',
    ])
    expect(wrapper.get('[data-circle24]').text()).toBe('24')
    expect(wrapper.attributes('aria-label')).toBe(t('app.clockShows', { time: '15:05' }))
  })

  it('has no 24 circle in 1–12', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(3, 5), hours: 12 })
    expect(wrapper.find('[data-circle24]').exists()).toBe(false)
    expect(wrapper.attributes('viewBox')).toBe('-100 -100 200 200')
  })

  it('lights 00 at the top, and the hour as the face writes it elsewhere', async () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(12, 15), hours: 24, pointed: true })
    expect(litNumbers(wrapper)).toEqual(['00'])
    expect(litTick(wrapper)).toBe('rotate(90deg)')
    await wrapper.setProps({ time: clockTime(4, 20) })
    expect(litNumbers(wrapper)).toEqual(['16'])
  })

  it('measures a drag from the pin, not from the middle of the box with the circle', async () => {
    const wrapper = mountComponent(ClockFace, {
      time: clockTime(12, 0),
      hours: 24,
      draggable: true,
    })
    // Drawn at 1 px a unit: the face is the lower 200 px, so the pin is 100 px above the bottom.
    const [, , width, height] = wrapper.attributes('viewBox')!.split(' ').map(Number)
    expect(height).toBeGreaterThan(200)
    wrapper.element.getBoundingClientRect = () => DOMRect.fromRect({ width, height })
    await pointer(wrapper.find('[data-grip="minute"] .c-grip'), 'pointerdown')
    await pointer(wrapper, 'pointermove', 200, height! - 100)
    expect(wrapper.emitted('drag')).toEqual([[{ hand: 'minute', angle: 90 }]])
  })
})

describe('ClockFace with the Minute Circles', () => {
  const circles = (wrapper: VueWrapper) =>
    wrapper.findAll('[data-minute-circle]').map((c) => c.text())
  const MINUTES = ['05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']
  const size = (wrapper: VueWrapper) => wrapper.attributes('viewBox')

  it('in 1–12 shows the minutes by each number, 00 at the top', () => {
    const wrapper = mountComponent(ClockFace, {
      time: clockTime(3, 40),
      hours: 12,
      minuteCircles: 'shown',
    })
    expect(circles(wrapper)).toEqual([...MINUTES, '00'])
  })

  it('in 13–24 shows 05–55, the 24 Circle keeping the top', () => {
    const wrapper = mountComponent(ClockFace, {
      time: clockTime(3, 40),
      hours: 24,
      minuteCircles: 'shown',
    })
    expect(circles(wrapper)).toEqual(MINUTES)
    expect(wrapper.get('[data-circle24]').text()).toBe('24')
  })

  it.each([12, 24] as const)(
    'with room only, in %i, draws none and stays the same size',
    (hours) => {
      const open = (minuteCircles?: 'shown' | 'room') =>
        mountComponent(ClockFace, { time: clockTime(3, 40), hours, minuteCircles })
      expect(circles(open('room'))).toEqual([])
      expect(size(open('room'))).toBe(size(open('shown')))
      expect(size(open('room'))).not.toBe(size(open()))
      expect(circles(open())).toEqual([])
    },
  )

  it('never lets a circle catch the pointer', () => {
    const wrapper = mountComponent(ClockFace, {
      time: clockTime(3, 40),
      hours: 12,
      minuteCircles: 'shown',
      draggable: true,
    })
    const circle = wrapper.get('[data-minute-circle]').element
    expect(circle.closest('[pointer-events="none"]')).not.toBeNull()
  })
})

describe('ClockFace with draggable hands', () => {
  /** A draggable clock drawn 200 px square at the page's top-left, so its centre is (100, 100). */
  function draggable(pointed = false) {
    const wrapper = mountComponent(ClockFace, {
      time: clockTime(12, 0),
      hours: 12,
      draggable: true,
      pointed,
    })
    wrapper.element.getBoundingClientRect = () => DOMRect.fromRect({ width: 200, height: 200 })
    return wrapper
  }

  it('says the hands can be dragged', () => {
    expect(draggable().attributes('aria-label')).toBe(t('app.clockDrag', { time: '12:00' }))
  })

  it('emits the pointer angle for the grabbed hand while it is dragged', async () => {
    const wrapper = draggable()
    await pointer(wrapper.find('[data-grip="minute"] .c-grip'), 'pointerdown')
    await pointer(wrapper, 'pointermove', 200, 100)
    await pointer(wrapper, 'pointermove', 100, 200)
    expect(wrapper.emitted('drag')).toEqual([
      [{ hand: 'minute', angle: 90 }],
      [{ hand: 'minute', angle: 180 }],
    ])
  })

  it('drags the Hour Hand when its grip is grabbed', async () => {
    const wrapper = draggable()
    await pointer(wrapper.find('[data-grip="hour"] .c-grip'), 'pointerdown')
    await pointer(wrapper, 'pointermove', 0, 100)
    expect(wrapper.emitted('drag')).toEqual([[{ hand: 'hour', angle: 270 }]])
  })

  it('only a grip starts a drag, so pressing the tail past the pin cannot flip a hand', async () => {
    const wrapper = draggable()
    await pointer(wrapper.find('[data-hand="minute"]'), 'pointerdown')
    await pointer(wrapper, 'pointermove', 100, 200)
    expect(wrapper.emitted('drag')).toBeUndefined()
  })

  it('ignores moves close to the pin, where the direction swings wildly', async () => {
    const wrapper = draggable()
    await pointer(wrapper.find('[data-grip="minute"] .c-grip'), 'pointerdown')
    await pointer(wrapper, 'pointermove', 105, 108)
    await pointer(wrapper, 'pointermove', 100, 140)
    expect(wrapper.emitted('drag')).toEqual([[{ hand: 'minute', angle: 180 }]])
  })

  it('ends the drag when a mouse moves with no button pressed', async () => {
    const wrapper = draggable()
    const mouse = { pointerType: 'mouse' }
    await pointer(wrapper.find('[data-grip="minute"] .c-grip'), 'pointerdown', 0, 0, mouse)
    await pointer(wrapper, 'pointermove', 200, 100, { ...mouse, buttons: 0 })
    await pointer(wrapper, 'pointermove', 100, 200, { ...mouse, buttons: 1 })
    expect(wrapper.emitted('drag')).toBeUndefined()
  })

  it('ignores a right-click on a grip', async () => {
    const wrapper = draggable()
    await pointer(wrapper.find('[data-grip="minute"] .c-grip'), 'pointerdown', 0, 0, { button: 2 })
    await pointer(wrapper, 'pointermove', 200, 100)
    expect(wrapper.emitted('drag')).toBeUndefined()
  })

  it('marks the dragged hand and stops on release', async () => {
    const wrapper = draggable()
    await pointer(wrapper.find('[data-grip="minute"] .c-grip'), 'pointerdown')
    expect(wrapper.find('[data-grip="minute"]').classes()).toContain('dragging')
    expect(wrapper.find('[data-grip="hour"]').classes()).not.toContain('dragging')
    await pointer(wrapper, 'pointerup')
    expect(wrapper.find('[data-grip="minute"]').classes()).not.toContain('dragging')
    await pointer(wrapper, 'pointermove', 200, 100)
    expect(wrapper.emitted('drag')).toBeUndefined()
  })

  it('draws no ring over the grips while a hand is dragged', async () => {
    const wrapper = draggable()
    await pointer(wrapper.find('[data-grip="minute"] .c-grip'), 'pointerdown')
    expect(wrapper.find('.c-target').exists()).toBe(false)
  })

  it('draws the lit number over the grips, so at 3:15 the Minute Hand grip cannot hide the 3', async () => {
    const wrapper = draggable(true)
    await wrapper.setProps({ time: clockTime(3, 15) })
    const lit = wrapper.get('.c-num.lit').element
    const grip = wrapper.get('[data-grip="minute"]').element
    expect(grip.compareDocumentPosition(lit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(wrapper.findAll('.c-num:not(.c-lit-glow)').map((n) => n.text())).toHaveLength(12)
  })

  it('draws every number over the hands and grips in Drag Arrows, so no grip hides a number', async () => {
    const wrapper = draggable()
    await wrapper.setProps({ time: clockTime(9, 15) })
    const grips = wrapper.findAll('[data-grip]').map((g) => g.element)
    const numbers = wrapper.findAll('.c-num')
    expect(numbers.map((n) => n.text())).toHaveLength(12)
    for (const number of numbers)
      for (const grip of grips)
        expect(
          grip.compareDocumentPosition(number.element) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy()
  })

  it('keeps the numbers under the hands on a clock without grips', () => {
    const wrapper = mountComponent(ClockFace, { time: clockTime(1, 10), hours: 12 })
    const hand = wrapper.get('[data-hand="hour"]').element
    for (const number of wrapper.findAll('.c-num'))
      expect(
        hand.compareDocumentPosition(number.element) & Node.DOCUMENT_POSITION_PRECEDING,
      ).toBeTruthy()
  })

  it('draws the Hour Hand over the longer Minute Hand, so both show when they overlap', () => {
    for (const draggable of [false, true]) {
      const wrapper = mountComponent(ClockFace, { time: clockTime(9, 49), hours: 24, draggable })
      const order = wrapper.findAll('[data-hand]').map((hand) => hand.attributes('data-hand'))
      expect(order).toEqual(['minute', 'hour'])
    }
  })

  it('draws both grips the same size', () => {
    const wrapper = draggable()
    const size = (hand: string) => wrapper.get(`[data-grip="${hand}"] .c-grip`).attributes('r')
    expect(size('hour')).toBe(size('minute'))
  })

  it('keeps the lit places on the hands through a drag and after letting go', async () => {
    const wrapper = draggable(true)
    expect(litNumbers(wrapper)).toEqual(['12'])
    await pointer(wrapper.find('[data-grip="minute"] .c-grip'), 'pointerdown')
    await wrapper.setProps({ time: clockTime(12, 20) })
    expect(litTick(wrapper)).toBe('rotate(120deg)')
    await pointer(wrapper, 'pointerup')
    expect(litTick(wrapper)).toBe('rotate(120deg)')
    expect(litNumbers(wrapper)).toEqual(['12'])
  })

  it('ignores moves that are not part of a drag', async () => {
    const wrapper = draggable()
    await pointer(wrapper, 'pointermove', 200, 100)
    expect(wrapper.emitted('drag')).toBeUndefined()
  })
})
