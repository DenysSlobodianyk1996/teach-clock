<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import NumberPad from './NumberPad.vue'
import type { ClockTime } from '@/game/clockTime'
import type { Hours } from '@/game/settings'
import {
  boxRange,
  canSubmit,
  clearBox,
  EMPTY_ENTRY,
  entryFor,
  pressDigit,
  readEntry,
  selectBox,
  type Box,
  type TimeEntry,
} from '@/game/timeEntry'

/**
 * Hour and minute boxes, the number pad and Submit. Mount a fresh one per Task (`:key`).
 * Emits only a possible Clock Time; an impossible one shows an error and waits for a fix.
 * `disabled` ignores every key and button; `fill(time)` puts a Clock Time in the boxes.
 * In `hours` 13–24 the hour is typed as the face writes it, 13–23 or 00.
 * A selected box shows its digits highlighted while the next digit would replace them.
 */
const props = defineProps<{ hours: Hours; disabled?: boolean }>()
const emit = defineEmits<{ submit: [time: ClockTime] }>()

const { t } = useI18n()

const root = ref<HTMLElement>()
const id = useId()
const rangeId = (box: Box) => `${id}-${box}-range`
const entry = ref<TimeEntry>(EMPTY_ENTRY)
const errors = ref<Box[]>([])
const ready = computed(() => canSubmit(entry.value))

function edit(next: TimeEntry) {
  entry.value = next
  errors.value = []
}

function select(box: Box) {
  if (props.disabled) return
  entry.value = selectBox(entry.value, box)
}

const boxButton = (box: Box) => root.value?.querySelector<HTMLElement>(`[data-box="${box}"]`)

// The focus follows the selection (a hand-over, the arrows, Set correct answer) while it is on a
// box, so the browser never refocuses a box that is no longer selected.
watch(
  () => entry.value.selected,
  (box) => {
    const focused = document.activeElement
    if (focused instanceof HTMLElement && focused.dataset.box && root.value?.contains(focused))
      boxButton(box)?.focus()
  },
  { flush: 'post' },
)

// Only Tab selects a box by focusing it. Other focus (a popup giving it back, the window coming back
// to the front) must not select the hours again and re-arm them: it goes to the selected box.
let tabbing = false
useEventListener(window, 'keyup', (event: KeyboardEvent) => {
  if (event.key === 'Tab') tabbing = false
})
useEventListener(window, 'blur', () => (tabbing = false))

function focused(box: Box) {
  if (tabbing) {
    tabbing = false
    select(box)
  } else if (entry.value.selected !== box) {
    boxButton(entry.value.selected)?.focus()
  }
}

/** What a box shows: a lone minute digit reads as 0X once the Player leaves it, as a lone 0 in the
    hours of 13–24 reads as 00. */
function shown(box: Box): string {
  const value = entry.value[box]
  if (value.length !== 1 || entry.value.selected === box) return value
  const padded = box === 'minute' || (props.hours === 24 && value === '0')
  return padded ? `0${value}` : value
}

function range(box: Box): string {
  const late = box === 'hour' && props.hours === 24
  return t(late ? 'round.rangeLate' : 'round.range', { ...boxRange(box, props.hours) })
}

function error(box: Box): string {
  return t(`round.errors.${box === 'hour' && props.hours === 24 ? 'hourLate' : box}`)
}

/** Whether a box shows its digits highlighted: selected, and the next digit replaces them. */
function marked(box: Box): boolean {
  return entry.value.selected === box && entry.value.replace && entry.value[box] !== ''
}

/** Fills the boxes with a Clock Time ("Set correct answer"); the Player still submits. */
function fill(time: ClockTime) {
  edit(entryFor(time, props.hours))
}

defineExpose({ fill })

function submit() {
  if (!ready.value || props.disabled) return
  const result = readEntry(entry.value, props.hours)
  if ('errors' in result) errors.value = result.errors
  else emit('submit', result.time)
}

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (event.key === 'Tab') tabbing = true
  if (props.disabled) return
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (/^[0-9]$/.test(event.key)) {
    edit(pressDigit(entry.value, Number(event.key), props.hours))
  } else if (event.key === 'Backspace' || event.key === 'Delete') {
    edit(clearBox(entry.value))
  } else if (event.key === 'ArrowLeft') {
    select('hour')
  } else if (event.key === 'ArrowRight') {
    select('minute')
  } else if (event.key === 'Enter') {
    // A held Enter would close the wrong-Answer popup and resubmit the same Answer over and over.
    if (event.repeat) return
    // Enter on a button elsewhere (the header) keeps its own meaning; in this panel it submits.
    if (event.target instanceof HTMLButtonElement && !root.value?.contains(event.target)) return
    submit()
  } else {
    return
  }
  event.preventDefault()
})
</script>

<template>
  <div ref="root" class="answer">
    <div class="entry" :class="{ 'has-error': errors.length }">
      <template v-for="box in ['hour', 'minute'] as const" :key="box">
        <span v-if="box === 'minute'" class="colon" aria-hidden="true">:</span>
        <button
          type="button"
          class="timebox"
          :class="[box, { focus: entry.selected === box, replace: marked(box) }]"
          :data-box="box"
          :aria-label="t(box === 'hour' ? 'round.hours' : 'round.minutes')"
          :aria-describedby="rangeId(box)"
          :aria-pressed="entry.selected === box"
          :aria-invalid="errors.includes(box) || undefined"
          @click="select(box)"
          @focus="focused(box)"
        >
          <span class="digits">{{ shown(box) }}</span>
        </button>
        <span :id="rangeId(box)" class="range" :class="box">
          {{ range(box) }}
        </span>
      </template>
      <!-- Always in the page; on a wide screen it covers the ranges and the room under them, so
           nothing moves when an error appears. -->
      <p class="error" role="alert">
        <span v-for="box in errors" :key="box">{{ error(box) }}</span>
      </p>
    </div>
    <NumberPad
      class="pad"
      :disabled="disabled"
      @digit="(d) => edit(pressDigit(entry, d, hours))"
      @clear="edit(clearBox(entry))"
    />
    <button class="btn submit" type="button" :disabled="!ready || disabled" @click="submit">
      {{ t('round.submit') }}
    </button>
  </div>
</template>

<style scoped>
.answer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  width: min(340px, 100%);
}
/* Boxes on top, each box's range under it; the error lies over the ranges (see .error). */
.entry {
  display: grid;
  grid-template-columns: repeat(3, auto);
  grid-template-rows: auto 1.4em;
  justify-content: center;
  justify-items: center;
  align-items: center;
  gap: 4px 10px;
  /* With the answer's gap, room for an error's second line below the ranges. */
  margin-bottom: 8px;
}
.timebox.hour,
.range.hour {
  grid-column: 1;
}
.timebox.minute,
.range.minute {
  grid-column: 3;
}
.range {
  grid-row: 2;
  line-height: 1.4;
  font-weight: 800;
  color: var(--muted);
}
.has-error .range {
  visibility: hidden;
}
.colon {
  grid-column: 2;
  font:
    900 58px 'Nunito',
    sans-serif;
  color: var(--text);
}
.timebox {
  display: flex;
  align-items: center;
  justify-content: center;
  /* One width for both boxes: each holds two digits. */
  width: 120px;
  height: 96px;
  padding: 0;
  border-radius: 22px;
  border: 4px solid transparent;
  background: var(--face);
  color: var(--num);
  font:
    900 58px 'Nunito',
    sans-serif;
  cursor: pointer;
}
.timebox.focus {
  border-color: var(--accent);
}
/* A focused box is always the selected one, so its border says it all: no second ring around it. */
.timebox:focus-visible {
  outline: none;
}
/* Digits the next key replaces look selected, like selected text: the accent with its ink, on the
   face's cream in both themes. */
.timebox.replace .digits {
  padding: 0 6px;
  border-radius: 10px;
  background: var(--accent);
  color: var(--accent-ink);
}
.timebox[aria-invalid='true'] {
  border-color: var(--bad);
}
.error {
  grid-column: 1 / -1;
  grid-row: 2;
  align-self: start;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  margin: 0;
  line-height: 1.4;
  font-weight: 800;
  color: var(--text);
}
.error span::before {
  content: '';
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 8px;
  border-radius: 50%;
  background: var(--bad);
}
.pad,
.submit {
  width: 100%;
}
/* A short desktop window: smaller boxes and gaps, so Submit stays on the screen. */
@media (min-width: 769px) and (min-height: 501px) and (max-height: 760px) and (orientation: landscape) {
  .answer {
    gap: 8px;
  }
  .entry {
    margin-bottom: 0;
  }
  .timebox {
    height: 64px;
    font-size: 40px;
  }
  .colon {
    font-size: 40px;
  }
  .submit {
    min-height: 48px;
  }
}
@media (--phone) {
  .answer {
    gap: 8px;
    width: 100%;
  }
  .entry {
    position: relative;
    grid-template-rows: auto auto;
    row-gap: 2px;
    /* Brings the pad up to 4px under the ranges. */
    margin-bottom: -4px;
  }
  .range {
    font-size: 14px;
  }
  /* On a phone there is no room to spare: the clock above takes every pixel the answer leaves, so
     a growing error must not take any. It lies over the foot of the clock, just above the boxes,
     until the Player's next key clears it; nothing in the column moves or changes size. */
  .error {
    /* Out of the grid, so it is placed against the whole entry, not the ranges' row. */
    grid-area: auto;
    position: absolute;
    bottom: calc(100% + 4px);
    left: 50%;
    z-index: 1;
    transform: translateX(-50%);
    width: max-content;
    max-width: calc(100vw - 32px);
    font-size: 15px;
    /* Only a message: taps reach the clock under it. */
    pointer-events: none;
    padding: 6px 14px;
    border-radius: 16px;
    background: var(--pop);
    color: var(--pop-ink);
    box-shadow: var(--shadow);
  }
  .has-error .range {
    visibility: visible;
  }
  .error:empty {
    display: none;
  }
  .timebox {
    width: 96px;
    height: 56px;
    font-size: 38px;
  }
  .colon {
    font-size: 38px;
  }
  .submit {
    min-height: 48px;
  }
}
</style>
