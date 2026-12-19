/**
 * The teaching line shown in Teach after a wrong Answer: which kind of mistake it was, with the
 * numbers the message needs, the hours as the face writes them. The words live in i18n under
 * `teach.mistakes.<kind>`. Plain TypeScript, no Vue.
 */
import { formatClockTime, writtenHour, writtenMinute, type ClockTime } from './clockTime'
import type { Hours } from './settings'

export type Mistake =
  /** The hour after the right one: the Hour Hand has not reached it yet. */
  | { kind: 'hourAhead'; params: { hour: string; next: string } }
  /** On the hour: the Hour Hand points right at it. */
  | { kind: 'hourOn'; params: { hour: string } }
  | { kind: 'hourBetween'; params: { hour: string; next: string } }
  /** On the hour: the Minute Hand is on 12. */
  | { kind: 'minuteZero'; params: { time: string } }
  /** The same in 13–24, where the face has no 12: the Minute Hand is at the top. */
  | { kind: 'minuteTop'; params: { time: string } }
  /** The Minute Hand is on a number: `circle` is what the Minute Circle there says. */
  | { kind: 'minuteOn'; params: { circle: string; minute: number } }
  /** The Minute Hand is past a number: count the small marks from its Minute Circle. */
  | { kind: 'minuteBetween'; params: { circle: string; minute: number } }
  /** The Minute Hand read as hours and the Hour Hand as minutes. */
  | { kind: 'swapped'; params: Record<string, never> }
  /** Hour and minutes both wrong in some other way. */
  | { kind: 'both'; params: { hour: string; minute: string } }

/** How far a swapped reading of the minutes may be from where the Hour Hand points. */
const SWAP_SLACK_MINUTES = 5

/** The hour after `hour`, wrapping 12 to 1. */
function nextHour(hour: number): number {
  return (hour % 12) + 1
}

/** Whether `given` reads the Minute Hand as the hour and the Hour Hand as the minutes. */
function isSwapped(answer: ClockTime, given: ClockTime): boolean {
  const minuteHandNumber = Math.round(answer.minute / 5) % 12 || 12
  // The Hour Hand read on the minute scale: 5 minutes per number, creeping with the minutes.
  const hourHandMinutes = ((answer.hour % 12) + answer.minute / 60) * 5
  const off = Math.abs(given.minute - hourHandMinutes)
  return given.hour === minuteHandNumber && Math.min(off, 60 - off) <= SWAP_SLACK_MINUTES
}

/** Describes a wrong Answer `given` to a clock showing `answer`, on the face of `hours`. */
export function describeMistake(answer: ClockTime, given: ClockTime, hours: Hours): Mistake {
  const { minute } = answer
  const hour = writtenHour(answer.hour, hours)
  const next = writtenHour(nextHour(answer.hour), hours)
  if (given.hour === answer.hour) {
    if (minute === 0) {
      const kind = hours === 24 ? 'minuteTop' : 'minuteZero'
      return { kind, params: { time: formatClockTime(answer, hours) } }
    }
    const circle = writtenMinute(minute - (minute % 5))
    return { kind: minute % 5 ? 'minuteBetween' : 'minuteOn', params: { circle, minute } }
  }
  if (isSwapped(answer, given)) return { kind: 'swapped', params: {} }
  if (given.minute !== minute) {
    return { kind: 'both', params: { hour, minute: writtenMinute(minute) } }
  }
  if (minute === 0) return { kind: 'hourOn', params: { hour } }
  if (given.hour === nextHour(answer.hour)) return { kind: 'hourAhead', params: { hour, next } }
  return { kind: 'hourBetween', params: { hour, next } }
}
