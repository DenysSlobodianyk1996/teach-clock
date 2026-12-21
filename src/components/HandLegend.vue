<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { writtenHour } from '@/game/clockTime'
import type { Hours } from '@/game/settings'

/**
 * Which hand is which: the short one shows the hours, the long one the minutes. With `numbers` (Teach)
 * each row also has a number as the clock draws it, an hour from the face and a Minute Circle. Both come
 * from the same place on the clock, 4 or 16 and 20, as one place has two meanings.
 */
const props = defineProps<{ hours: Hours; numbers?: boolean }>()

const { t } = useI18n()

const HOUR = 4
const MINUTE = 20
const view = computed(() => `0 0 ${props.numbers ? 94 : 60} 20`)
</script>

<template>
  <ul class="legend" :class="{ numbers }">
    <li>
      <svg :viewBox="view" aria-hidden="true">
        <line class="c-hour" x1="8" y1="10" x2="40" y2="10" />
        <!-- On a patch of the face, so it reads in the dark theme too. -->
        <template v-if="numbers">
          <rect class="patch" x="66" width="28" height="20" rx="6" />
          <text class="c-num" x="80" y="10">{{ writtenHour(HOUR, hours) }}</text>
        </template>
      </svg>
      {{ t('round.hourHand') }}
    </li>
    <li>
      <svg :viewBox="view" aria-hidden="true">
        <line class="c-min" x1="6" y1="10" x2="56" y2="10" />
        <template v-if="numbers">
          <circle class="c-minute-circle" cx="80" cy="10" r="10" />
          <text class="c-minute-circle-num" x="80" y="10">{{ MINUTE }}</text>
        </template>
      </svg>
      {{ t('round.minuteHand') }}
    </li>
  </ul>
</template>

<style scoped>
.patch {
  fill: var(--face);
}
.legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 17px;
  color: var(--muted);
}
.legend li {
  display: flex;
  align-items: center;
  gap: 12px;
}
.legend svg {
  width: 60px;
  height: 20px;
}
.legend.numbers svg {
  width: 122px;
  height: 26px;
}
@media (--phone) {
  .legend {
    gap: 6px;
    font-size: 15px;
  }
  .legend svg {
    width: 44px;
  }
  /* No taller than the row without numbers, so the clock keeps its size. */
  .legend.numbers svg {
    width: 94px;
    height: 20px;
  }
}
</style>
