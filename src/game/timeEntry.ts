/**
 * Set Time entry: an hour box and a minute box, each up to two digits.
 * A box is complete when no further digit could make a value in its Range: the hours after a first
 * digit of 2-9 (kept as typed, `8`), or of 3-9 in 13–24, the minutes after a first digit of 6-9 (kept as `0X`), either
 * after two digits. A complete hour box hands over to the minutes; a complete box takes no more
 * digits until it is cleared or selected again. Two-digit values stay as typed, impossible ones
 * included (`13` and `00` in 1–12, `24` in 13–24): those are reported only when the Player submits.
 * A selected box is retyped: selecting it (by hand, by the hour hand-over or by "Set correct
 * answer") keeps its value but sets `replace`, so the first digit typed replaces the value and later
 * digits add to it; that digit, or Clear, ends `replace`. Plain TypeScript, no Vue.
 */
import {
  clockTime,
  HOUR_RANGE,
  isValidMinute,
  MINUTE_RANGE,
  readHour,
  writtenHour,
  type ClockTime,
} from './clockTime'
import type { Hours } from './settings'

export type Box = 'hour' | 'minute'

export interface TimeEntry {
  readonly hour: string
  readonly minute: string
  readonly selected: Box
  /** The selected box was just selected: the next digit replaces its value instead of adding. */
  readonly replace: boolean
}

/**
 * The numbers each box takes, shown under it; in 13–24 the hour box takes 00 too. Other digits can
 * still be typed.
 */
export function boxRange(box: Box, hours: Hours): { readonly from: number; readonly to: number } {
  if (box === 'minute') return MINUTE_RANGE
  return hours === 24 ? { from: 13, to: 23 } : HOUR_RANGE
}

export const EMPTY_ENTRY: TimeEntry = { hour: '', minute: '', selected: 'hour', replace: false }

const MAX_DIGITS = 2

/** Selects a box; its value stays until the next digit replaces it. */
export function selectBox(entry: TimeEntry, box: Box): TimeEntry {
  return { ...entry, selected: box, replace: true }
}

/** Whether no further digit could make a value in the box's Range. */
function isComplete(box: Box, value: string, hours: Hours): boolean {
  if (value.length >= MAX_DIGITS) return true
  // The largest first digit a second one can still follow.
  const lastOpenDigit = Math.floor(boxRange(box, hours).to / 10)
  return value.length === 1 && Number(value) > lastOpenDigit
}

/**
 * Adds a digit to the selected box, or replaces its value if it was just selected; a complete box
 * takes no more. A lone minute digit that completes the box becomes 0X; a complete hour box hands
 * over to the minutes, selecting them.
 */
export function pressDigit(entry: TimeEntry, digit: number, hours: Hours): TimeEntry {
  const box = entry.selected
  const before = entry.replace ? '' : entry[box]
  if (isComplete(box, before, hours)) return entry
  let value = before + String(digit)
  const complete = isComplete(box, value, hours)
  if (complete && box === 'minute') value = value.padStart(MAX_DIGITS, '0')
  const typed = { ...entry, [box]: value, replace: false }
  return complete && box === 'hour' ? selectBox(typed, 'minute') : typed
}

/** Empties the whole selected box. */
export function clearBox(entry: TimeEntry): TimeEntry {
  return { ...entry, [entry.selected]: '', replace: false }
}

export function canSubmit(entry: TimeEntry): boolean {
  return entry.hour !== '' && entry.minute !== ''
}

/** The Clock Time typed in, or which boxes hold an impossible (or no) value. One digit reads as 0X. */
export function readEntry(entry: TimeEntry, hours: Hours): { time: ClockTime } | { errors: Box[] } {
  const hour = entry.hour === '' ? null : readHour(Number(entry.hour), hours)
  const minute = entry.minute === '' ? NaN : Number(entry.minute)
  const errors: Box[] = []
  if (hour === null) errors.push('hour')
  if (!isValidMinute(minute)) errors.push('minute')
  return hour === null || errors.length ? { errors } : { time: clockTime(hour, minute) }
}

/** The boxes filled in with a Clock Time, as "Set correct answer" does. The minutes stay selected. */
export function entryFor({ hour, minute }: ClockTime, hours: Hours): TimeEntry {
  return {
    hour: writtenHour(hour, hours),
    minute: String(minute).padStart(MAX_DIGITS, '0'),
    selected: 'minute',
    replace: true,
  }
}
