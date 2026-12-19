/** Summary of a finished Round. Plain TypeScript, no Vue. */
import type { ClockTime } from './clockTime'
import {
  isFinished,
  isNumbersRound,
  type ClockGame,
  type ClockRound,
  type NumbersGame,
  type NumbersRound,
  type Round,
  type Task,
  type TaskStatus,
} from './round'
import { LEVELS, isNumbersGame, type Hours, type Level, type Mode } from './settings'

/** A Task that was wrong or helped: its correct Answer and the Player's first one. */
export interface WrongTask<A = ClockTime> {
  answer: A
  firstAnswer: A
}

interface Grouped<A> {
  mode: Mode
  /** Every Task's status in order, for the progress dots. */
  statuses: TaskStatus[]
  /** A perfect Round's nudge: the next smaller Level, or null when there is none. Null otherwise. */
  nudge: { level: Level | null } | null
  rightCount: number
  total: number
  right: A[]
  /** Wrong and helped Tasks. */
  wrong: WrongTask<A>[]
}

export interface ClockSummary extends Grouped<ClockTime> {
  game: ClockGame
  level: Level
  /** How the face and the times are written. */
  hours: Hours
}

/** A drag Game: Answers are slots, and the face as the Player left it. */
export interface NumbersSummary extends Grouped<number> {
  game: NumbersGame
  level: null
  /** Drag Hours: 1–12 or 13–24. Null in Drag Minutes. */
  hours: Hours | null
  /** What each slot held at the end: index N−1 is the slot where N belongs. */
  placements: (number | null)[]
}

export type Summary = ClockSummary | NumbersSummary

export function isNumbersSummary(summary: Summary): summary is NumbersSummary {
  return isNumbersGame(summary.game)
}

export function summarize(round: ClockRound): ClockSummary
export function summarize(round: NumbersRound): NumbersSummary
export function summarize(round: Round): Summary
export function summarize(round: Round): Summary {
  if (!isFinished(round)) throw new Error('The Round is not finished')
  if (isNumbersRound(round)) {
    return {
      game: round.game,
      level: null,
      hours: round.hours,
      ...group(round),
      placements: [...round.slots],
    }
  }
  return { game: round.game, level: round.level, hours: round.hours, ...group(round) }
}

/** The next smaller Level (15 → 5 → 1), or null at 1 minute and for the drag Games. */
function smallerLevel(level: Level | null): Level | null {
  if (level === null) return null
  const smaller = LEVELS.filter((step) => step < level)
  return smaller.length ? (Math.max(...smaller) as Level) : null
}

function group<A>(round: {
  mode: Mode
  level: Level | null
  tasks: readonly Task<A>[]
}): Grouped<A> {
  const { tasks } = round
  const right: A[] = []
  const wrong: WrongTask<A>[] = []
  for (const { answer, firstAnswer, status } of tasks) {
    if (status === 'right') right.push(answer)
    else wrong.push({ answer, firstAnswer: firstAnswer! })
  }
  return {
    mode: round.mode,
    statuses: tasks.map((t) => t.status),
    nudge: wrong.length ? null : { level: smallerLevel(round.level) },
    rightCount: right.length,
    total: tasks.length,
    right,
    wrong,
  }
}
