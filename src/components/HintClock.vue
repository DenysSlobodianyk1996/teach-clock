<script setup lang="ts">
import ClockFace from './ClockFace.vue'
import { formatClockTime, type ClockTime } from '@/game/clockTime'
import type { Hours } from '@/game/settings'

/** The Hint for the Clock Time Games: a small clock with its Lit Place and the Minute Circles,
    which the teaching line names, and the digits. */
defineProps<{ time: ClockTime; hours: Hours }>()
</script>

<template>
  <div class="correct">
    <ClockFace class="small-clock" :time="time" :hours="hours" pointed minute-circles="shown" />
    <div class="big-time">{{ formatClockTime(time, hours) }}</div>
  </div>
</template>

<style scoped>
.correct {
  display: flex;
  align-items: center;
  gap: 28px;
}
/* Big enough to read the Minute Circles. */
.small-clock {
  width: 182px;
  height: auto;
}
.big-time {
  font:
    900 64px 'Nunito',
    sans-serif;
  line-height: 1;
}
/* The clock takes the room the digits leave. */
@media (--phone-upright) {
  .correct {
    gap: 12px;
    justify-content: center;
    width: calc(100% + 16px);
    margin: 0 -8px;
  }
  .small-clock {
    flex: 0 1 182px;
    width: auto;
    min-width: 0;
  }
  .big-time {
    font-size: 36px;
  }
}
</style>
