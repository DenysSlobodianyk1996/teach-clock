import { describe, expect, it } from 'vitest'
import { LEVELS } from '../settings'
import { formatClockTime, type ClockTime } from '../clockTime'
import { generateClockTimes, seededRandom, shuffledNumbers } from '../tasks'

/** A time as 1–12 writes it. */
const written = (time: ClockTime) => formatClockTime(time, 12)

describe('shuffledNumbers', () => {
  it('never leaves the tray in order, even with a stuck random source', () => {
    for (const stuck of [0, 0.5, 0.99]) {
      const tray = shuffledNumbers(() => stuck)
      expect([...tray].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
      expect(tray).not.toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    }
  })
})

describe('Task generation', () => {
  it.each(LEVELS)('gives 10 unique Clock Times on the %i-minute step', (level) => {
    const times = generateClockTimes('setTime', level, 10, seededRandom(level))
    expect(times).toHaveLength(10)
    expect(new Set(times.map(written)).size).toBe(10)
    for (const { hour, minute } of times) {
      expect(hour).toBeGreaterThanOrEqual(1)
      expect(hour).toBeLessThanOrEqual(12)
      expect(minute % level).toBe(0)
    }
  })

  it('uses only :00, :15, :30 and :45 on the 15-minute step', () => {
    const minutes = new Set(
      generateClockTimes('setTime', 15, 10, seededRandom(1)).map((t) => t.minute),
    )
    expect([...minutes].every((m) => [0, 15, 30, 45].includes(m))).toBe(true)
  })

  it('refuses to make more Clock Times than the step allows', () => {
    expect(() => generateClockTimes('setTime', 15, 49, seededRandom(1))).toThrow(
      'Only 48 Clock Times',
    )
  })

  it('gives the same Clock Times for the same random source', () => {
    const a = generateClockTimes('setTime', 5, 10, seededRandom(42)).map(written)
    const b = generateClockTimes('setTime', 5, 10, seededRandom(42)).map(written)
    const c = generateClockTimes('setTime', 5, 10, seededRandom(43)).map(written)
    expect(a).toEqual(b)
    expect(a).not.toEqual(c)
  })

  it('never uses 12:00 in Drag Arrows, where the hands start at 12:00', () => {
    // All 48 Clock Times on the 15-minute step but one: only 12:00 is left out.
    const times = generateClockTimes('dragArrows', 15, 47, seededRandom(7)).map(written)
    expect(times).toHaveLength(47)
    expect(times).not.toContain('12:00')
    expect(() => generateClockTimes('dragArrows', 15, 48, seededRandom(7))).toThrow(
      'Only 47 Clock Times',
    )
  })

  it('may use 12:00 in Set Time', () => {
    const times = generateClockTimes('setTime', 15, 48, seededRandom(7)).map(written)
    expect(times).toContain('12:00')
  })

  it('in 13–24 asks 00:xx and 13:00–23:59 only, and Drag Arrows never 00:00, its start', () => {
    const late = (game: 'dragArrows' | 'setTime', count: number) =>
      generateClockTimes(game, 1, count, seededRandom(7)).map((time) => formatClockTime(time, 24))
    const arrows = late('dragArrows', 719)
    expect(new Set(arrows.map((time) => time.slice(0, 2)))).toEqual(
      new Set(['00', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23']),
    )
    expect([...arrows].sort()[0]).toBe('00:01')
    expect([...arrows].sort().at(-1)).toBe('23:59')
    expect(late('setTime', 720)).toContain('00:00')
  })
})
