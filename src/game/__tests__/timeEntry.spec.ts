import { describe, expect, it } from 'vitest'
import {
  canSubmit,
  clearBox,
  EMPTY_ENTRY,
  entryFor,
  pressDigit,
  readEntry,
  selectBox,
  type TimeEntry,
} from '../timeEntry'
import { clockTime } from '../clockTime'
import type { Hours } from '../settings'

function type(entry: TimeEntry, digits: string, hours: Hours = 12): TimeEntry {
  return [...digits].reduce((e, d) => pressDigit(e, Number(d), hours), entry)
}

describe('time entry', () => {
  it('starts empty with the hour box selected', () => {
    expect(EMPTY_ENTRY).toMatchObject({ hour: '', minute: '', selected: 'hour' })
  })

  it('moves to the minutes after the second hour digit', () => {
    const entry = type(EMPTY_ENTRY, '10')
    expect(entry).toMatchObject({ hour: '10', minute: '', selected: 'minute' })
    expect(type(entry, '55')).toMatchObject({ hour: '10', minute: '55', selected: 'minute' })
  })

  it('stays on the hour after 0 or 1, which a second digit can follow', () => {
    expect(type(EMPTY_ENTRY, '1')).toMatchObject({ hour: '1', minute: '', selected: 'hour' })
    expect(type(EMPTY_ENTRY, '0')).toMatchObject({ hour: '0', minute: '', selected: 'hour' })
    expect(type(EMPTY_ENTRY, '11')).toMatchObject({ hour: '11', minute: '', selected: 'minute' })
    expect(type(EMPTY_ENTRY, '08')).toMatchObject({ hour: '08', minute: '', selected: 'minute' })
  })

  it('moves to the minutes after one hour digit of 2-9, shown as typed', () => {
    for (const d of '23456789')
      expect(type(EMPTY_ENTRY, d)).toMatchObject({ hour: d, minute: '', selected: 'minute' })
  })

  it('completes the minutes as 0X after one digit of 6-9, and keeps them selected', () => {
    const minutes = selectBox(EMPTY_ENTRY, 'minute')
    for (const d of '6789')
      expect(type(minutes, d)).toMatchObject({ hour: '', minute: `0${d}`, selected: 'minute' })
  })

  it('waits for a second minute digit after 0-5', () => {
    const minutes = selectBox(EMPTY_ENTRY, 'minute')
    for (const d of '012345') expect(type(minutes, d).minute).toBe(d)
    expect(type(minutes, '35').minute).toBe('35')
  })

  it('ignores further digits in a complete box while it stays selected', () => {
    expect(type(EMPTY_ENTRY, '85')).toMatchObject({ hour: '8', minute: '5', selected: 'minute' })
    expect(type(selectBox(EMPTY_ENTRY, 'minute'), '73').minute).toBe('07')
  })

  it('takes digits again once the complete box is cleared', () => {
    const hour = clearBox(selectBox(type(EMPTY_ENTRY, '8'), 'hour'))
    expect(type(hour, '11')).toMatchObject({ hour: '11', minute: '', selected: 'minute' })
    const minute = clearBox(type(selectBox(EMPTY_ENTRY, 'minute'), '7'))
    expect(type(minute, '45').minute).toBe('45')
  })

  it('still hands over impossible two-digit hours, reported only on Submit', () => {
    expect(type(EMPTY_ENTRY, '13')).toMatchObject({ hour: '13', minute: '', selected: 'minute' })
    expect(type(EMPTY_ENTRY, '00')).toMatchObject({ hour: '00', minute: '', selected: 'minute' })
  })

  it('types into whichever box the Player selects', () => {
    const entry = type(selectBox(type(EMPTY_ENTRY, '1'), 'minute'), '55')
    expect(entry).toMatchObject({ hour: '1', minute: '55', selected: 'minute' })
    expect(type(selectBox(entry, 'hour'), '2').hour).toBe('2')
  })

  it('ignores a third digit in a full box', () => {
    expect(type(selectBox(EMPTY_ENTRY, 'minute'), '123').minute).toBe('12')
  })

  it('clears the whole selected box and leaves the other', () => {
    const entry = type(EMPTY_ENTRY, '0754')
    expect(clearBox(entry)).toMatchObject({ hour: '07', minute: '', selected: 'minute' })
    expect(clearBox(selectBox(entry, 'hour'))).toMatchObject({
      hour: '',
      minute: '54',
      selected: 'hour',
    })
  })

  it('can be submitted only when both boxes have a digit', () => {
    expect(canSubmit(EMPTY_ENTRY)).toBe(false)
    expect(canSubmit(type(EMPTY_ENTRY, '7'))).toBe(false)
    expect(canSubmit(type(selectBox(type(EMPTY_ENTRY, '7'), 'minute'), '5'))).toBe(true)
  })

  it('reads one digit as a leading zero: 1 and 5 mean 1:05', () => {
    const entry = type(selectBox(type(EMPTY_ENTRY, '1'), 'minute'), '5')
    expect(readEntry(entry, 12)).toEqual({ time: { hour: 1, minute: 5 } })
    expect(readEntry(type(EMPTY_ENTRY, '0745'), 12)).toEqual({ time: { hour: 7, minute: 45 } })
  })

  it('reports an impossible hour or minute instead of a Clock Time', () => {
    expect(readEntry(type(EMPTY_ENTRY, '1330'), 12)).toEqual({ errors: ['hour'] })
    expect(readEntry(type(EMPTY_ENTRY, '0030'), 12)).toEqual({ errors: ['hour'] })
    // A minute of 60 or more can no longer be typed (6-9 completes as 0X), but is still read as one.
    const entry = (hour: string, minute: string): TimeEntry => ({
      hour,
      minute,
      selected: 'minute',
      replace: false,
    })
    expect(readEntry(entry('12', '60'), 12)).toEqual({ errors: ['minute'] })
    expect(readEntry(entry('00', '99'), 12)).toEqual({ errors: ['hour', 'minute'] })
  })

  it('selecting a box marks its value to be replaced, and loses nothing', () => {
    const entry = type(EMPTY_ENTRY, '830')
    const hours = selectBox(entry, 'hour')
    expect(hours).toEqual({ hour: '8', minute: '30', selected: 'hour', replace: true })
    expect(canSubmit(hours)).toBe(true)
  })

  it('retypes a selected box: the first digit replaces, later digits add (#88)', () => {
    const entry = type(EMPTY_ENTRY, '830')
    expect(type(selectBox(entry, 'hour'), '11')).toEqual({
      hour: '11',
      minute: '30',
      selected: 'minute',
      replace: true,
    })
    expect(type(selectBox(entry, 'minute'), '45')).toEqual({
      hour: '8',
      minute: '45',
      selected: 'minute',
      replace: false,
    })
  })

  it('applies the complete-box rules to the retyped value', () => {
    const entry = type(EMPTY_ENTRY, '1245')
    expect(type(selectBox(entry, 'hour'), '9')).toMatchObject({ hour: '9', selected: 'minute' })
    expect(type(selectBox(entry, 'hour'), '1')).toMatchObject({ hour: '1', selected: 'hour' })
    expect(type(selectBox(entry, 'minute'), '73').minute).toBe('07')
    expect(type(selectBox(entry, 'minute'), '3').minute).toBe('3')
  })

  it('hands over to the minutes ready to be replaced', () => {
    const entry = selectBox(type(EMPTY_ENTRY, '830'), 'hour')
    const handed = type(entry, '9')
    expect(handed).toMatchObject({ hour: '9', minute: '30', selected: 'minute', replace: true })
    expect(type(handed, '15').minute).toBe('15')
  })

  it('stops replacing after the first digit or Clear', () => {
    const entry = selectBox(type(EMPTY_ENTRY, '830'), 'minute')
    expect(pressDigit(entry, 4, 12).replace).toBe(false)
    const cleared = clearBox(entry)
    expect(cleared).toMatchObject({ minute: '', replace: false })
    expect(type(cleared, '45').minute).toBe('45')
  })

  it('reports an incomplete entry as missing boxes', () => {
    expect(readEntry(type(EMPTY_ENTRY, '7'), 12)).toEqual({ errors: ['minute'] })
  })
})

describe('entryFor (Set correct answer)', () => {
  it('fills both boxes with the Clock Time, minutes as two digits', () => {
    const entry = entryFor(clockTime(7, 5), 12)
    expect(entry).toMatchObject({ hour: '7', minute: '05' })
    expect(canSubmit(entry)).toBe(true)
    expect(readEntry(entry, 12)).toEqual({ time: clockTime(7, 5) })
  })

  it('selects the minutes, so a typed digit replaces them and leaves the hour', () => {
    expect(entryFor(clockTime(12, 30), 12)).toMatchObject({ selected: 'minute', replace: true })
    expect(pressDigit(entryFor(clockTime(12, 30), 12), 4, 12)).toMatchObject({
      hour: '12',
      minute: '4',
    })
  })
})

describe('time entry in 13–24', () => {
  it('waits for a second hour digit after 0, 1 or 2', () => {
    for (const d of '012')
      expect(type(EMPTY_ENTRY, d, 24)).toMatchObject({ hour: d, minute: '', selected: 'hour' })
    for (const hour of ['00', '13', '23'])
      expect(type(EMPTY_ENTRY, hour, 24)).toMatchObject({ hour, minute: '', selected: 'minute' })
  })

  it('hands over to the minutes after 3–9, which no digit can follow', () => {
    for (const d of '3456789')
      expect(type(EMPTY_ENTRY, d, 24)).toMatchObject({ hour: d, minute: '', selected: 'minute' })
  })

  it('reads 13–23 and 00 as the hours of the second half of the day', () => {
    expect(readEntry(type(EMPTY_ENTRY, '1540', 24), 24)).toEqual({ time: clockTime(3, 40) })
    expect(readEntry(type(EMPTY_ENTRY, '2359', 24), 24)).toEqual({ time: clockTime(11, 59) })
    expect(readEntry(type(EMPTY_ENTRY, '0015', 24), 24)).toEqual({ time: clockTime(12, 15) })
  })

  it('reads a lone 0 as 00', () => {
    const entry = type(selectBox(type(EMPTY_ENTRY, '0', 24), 'minute'), '15', 24)
    expect(entry).toMatchObject({ hour: '0', minute: '15' })
    expect(readEntry(entry, 24)).toEqual({ time: clockTime(12, 15) })
  })

  it('reports 24, 12 and any other hour off the face as impossible', () => {
    for (const typed of ['2415', '1215', '0115', '315', '2915'])
      expect(readEntry(type(EMPTY_ENTRY, typed, 24), 24)).toEqual({ errors: ['hour'] })
    const lone = (hour: string): TimeEntry => ({
      hour,
      minute: '15',
      selected: 'minute',
      replace: false,
    })
    for (const hour of ['1', '2']) expect(readEntry(lone(hour), 24)).toEqual({ errors: ['hour'] })
  })

  it('"Set correct answer" fills the hour as the face writes it, 00 after midnight', () => {
    expect(entryFor(clockTime(12, 15), 24)).toMatchObject({ hour: '00', minute: '15' })
    expect(entryFor(clockTime(3, 5), 24)).toMatchObject({ hour: '15', minute: '05' })
    expect(readEntry(entryFor(clockTime(12, 15), 24), 24)).toEqual({ time: clockTime(12, 15) })
  })
})
