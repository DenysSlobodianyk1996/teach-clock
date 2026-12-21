<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import HandLegend from './HandLegend.vue'
import { formatClockTime, type ClockTime } from '@/game/clockTime'
import type { Hours } from '@/game/settings'

/**
 * The Drag Arrows answer side: the target Clock Time, which hand is which (in Teach with the
 * numbers each one reads), and Submit.
 * Submit is always enabled: untouched hands are just a wrong Answer.
 */
defineProps<{ target: ClockTime; hours: Hours; teach?: boolean; disabled?: boolean }>()
const emit = defineEmits<{ submit: [] }>()

const { t } = useI18n()
</script>

<template>
  <div class="target">{{ formatClockTime(target, hours) }}</div>
  <HandLegend :hours="hours" :numbers="teach" />
  <button class="btn submit" type="button" :disabled="disabled" @click="emit('submit')">
    {{ t('round.submit') }}
  </button>
</template>

<style scoped>
.target {
  padding: 18px 46px;
  border-radius: 28px;
  background: var(--face);
  color: var(--num);
  font:
    900 96px 'Nunito',
    sans-serif;
  line-height: 1;
}
.submit {
  width: min(340px, 100%);
}
@media (--phone) {
  .target {
    padding: 10px 30px;
    font-size: 56px;
  }
}
</style>
