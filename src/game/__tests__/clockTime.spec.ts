import { describe, expect, it } from 'vitest'
import {
  clockTime,
  formatClockTime,
  handAngles,
  minutesBetween,
  sameClockTime,
  writtenHour,
} from '../clockTime'

describe('Clock Time', () => {
  it('formats as H:MM with two-digit minutes', () => {
    expect(formatClockTime(clockTime(4, 5), 12)).toBe('4:05')
    expect(formatClockTime(clockTime(12, 30), 12)).toBe('12:30')
    expect(formatClockTime(clockTime(7, 0), 12)).toBe('7:00')
  })

  it('writes the hours of 13–24 on two digits: 15:05, and 00 at the top, never 24', () => {
    expect(formatClockTime(clockTime(3, 5), 24)).toBe('15:05')
    expect(formatClockTime(clockTime(1, 0), 24)).toBe('13:00')
    expect(formatClockTime(clockTime(11, 59), 24)).toBe('23:59')
    expect(formatClockTime(clockTime(12, 15), 24)).toBe('00:15')
  })

  it('writes the hours as the face shows them', () => {
    expect([12, 1, 3, 11].map((hour) => writtenHour(hour, 12))).toEqual(['12', '1', '3', '11'])
    expect([12, 1, 3, 11].map((hour) => writtenHour(hour, 24))).toEqual(['00', '13', '15', '23'])
  })

  it('rejects hours outside 1–12 and minutes outside 0–59', () => {
    expect(() => clockTime(0, 0)).toThrow('Not a Clock Time')
    expect(() => clockTime(13, 0)).toThrow('Not a Clock Time')
    expect(() => clockTime(1, 60)).toThrow('Not a Clock Time')
    expect(() => clockTime(1.5, 0)).toThrow('Not a Clock Time')
  })

  it('points the Minute Hand 6° per minute from 12', () => {
    expect(handAngles(clockTime(3, 0)).minute).toBe(0)
    expect(handAngles(clockTime(3, 15)).minute).toBe(90)
    expect(handAngles(clockTime(3, 45)).minute).toBe(270)
  })

  it('creeps the Hour Hand between numbers as minutes pass', () => {
    expect(handAngles(clockTime(12, 0)).hour).toBe(0)
    expect(handAngles(clockTime(3, 0)).hour).toBe(90)
    expect(handAngles(clockTime(1, 30)).hour).toBe(45)
    expect(handAngles(clockTime(7, 45)).hour).toBe(232.5)
  })

  it('compares Clock Times by hour and minute', () => {
    expect(sameClockTime(clockTime(4, 15), clockTime(4, 15))).toBe(true)
    expect(sameClockTime(clockTime(4, 15), clockTime(3, 15))).toBe(false)
    expect(sameClockTime(clockTime(4, 15), clockTime(4, 16))).toBe(false)
  })
})

describe('minutesBetween', () => {
  it.each<[string, string, number]>([
    ['3:00', '3:00', 0],
    ['12:00', '3:45', 225],
    ['11:55', '12:05', 10],
    ['12:05', '11:55', -10],
    ['12:00', '6:30', -330],
    ['12:00', '6:00', 360],
    ['6:00', '12:00', 360],
  ])('winds a clock from %s to %s the shorter way: %i minutes', (from, to, minutes) => {
    const parse = (s: string) => clockTime(...(s.split(':').map(Number) as [number, number]))
    expect(minutesBetween(parse(from), parse(to))).toBe(minutes)
  })
})
