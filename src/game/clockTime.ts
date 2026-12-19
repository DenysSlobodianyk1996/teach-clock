/**
 * Clock Time: what the hands show, an hour and a minute 0–59, no seconds. The hour is held as 1–12 in
 * both Hours (the hands cannot tell 3:40 from 15:40); `writtenHour` gives the 13–23 or 00 of 13–24.
 * Plain TypeScript, no Vue.
 */
import type { Hours } from './settings.ts'

export interface ClockTime {
  readonly hour: number
  readonly minute: number
}

/** The smallest and largest possible hour and minute. */
export const HOUR_RANGE = { from: 1, to: 12 } as const
export const MINUTE_RANGE = { from: 0, to: 59 } as const

export function isValidHour(hour: number): boolean {
  return Number.isInteger(hour) && hour >= HOUR_RANGE.from && hour <= HOUR_RANGE.to
}

export function isValidMinute(minute: number): boolean {
  return Number.isInteger(minute) && minute >= MINUTE_RANGE.from && minute <= MINUTE_RANGE.to
}

/** Builds a Clock Time, throwing on an impossible hour or minute. */
export function clockTime(hour: number, minute: number): ClockTime {
  if (!isValidHour(hour) || !isValidMinute(minute)) {
    throw new RangeError(`Not a Clock Time: ${hour}:${minute}`)
  }
  return { hour, minute }
}

/** A minute in two digits, as the digits and the Minute Circles write it: 05. */
export function writtenMinute(minute: number): string {
  return String(minute).padStart(2, '0')
}

/**
 * The hour 1–12 as the face and the digits write it. In 13–24 each is 12 later, and the one at the
 * top is 00, never 24.
 */
export function writtenHour(hour: number, hours: Hours): string {
  return hours === 24 ? String(hour === 12 ? 0 : hour + 12).padStart(2, '0') : String(hour)
}

/** The hour 1–12 that `hours` writes as `written`, or null when its face has no such hour (24, 12…). */
export function readHour(written: number, hours: Hours): number | null {
  if (hours === 12) return isValidHour(written) ? written : null
  if (written === 0) return HOUR_RANGE.to
  return Number.isInteger(written) && written >= 13 && written <= 23 ? written - 12 : null
}

/** The Clock Time as Hours writes it: 4:05 in 1–12; 16:05 or 00:15 in 13–24. */
export function formatClockTime({ hour, minute }: ClockTime, hours: Hours): string {
  return `${writtenHour(hour, hours)}:${writtenMinute(minute)}`
}

export function sameClockTime(a: ClockTime, b: ClockTime): boolean {
  return a.hour === b.hour && a.minute === b.minute
}

/**
 * Hand angles in degrees, 0° at 12, clockwise.
 * The Hour Hand includes the minute fraction, so it creeps between numbers.
 */
export function handAngles({ hour, minute }: ClockTime): { hour: number; minute: number } {
  return { hour: (hour % 12) * 30 + minute * 0.5, minute: minute * 6 }
}

/** `n` modulo `m`, never negative: mod(-1, 60) is 59. */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m
}

/** A change of `delta` around a dial of `period`, taken the shorter way: in (−period/2, period/2]. */
export function shorterWay(delta: number, period: number): number {
  return period / 2 - mod(period / 2 - delta, period)
}

/**
 * How many minutes a clock winds to get from `from` to `to`, the shorter way round the 12 hours:
 * negative winds back. Six hours either way winds forward.
 */
export function minutesBetween(from: ClockTime, to: ClockTime): number {
  const minutes = ({ hour, minute }: ClockTime) => (hour % 12) * 60 + minute
  return shorterWay(minutes(to) - minutes(from), 720)
}
