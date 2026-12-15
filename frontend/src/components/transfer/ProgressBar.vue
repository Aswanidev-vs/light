<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ percent: number; tone?: 'accent' | 'ok' | 'danger' }>(), {
  tone: 'accent',
})

const value = computed(() => {
  const p = Number(props.percent)
  if (!Number.isFinite(p)) return 0
  return Math.min(100, Math.max(0, p))
})

const toneClass = computed(() => {
  if (props.tone === 'danger') return 'bg-danger'
  if (props.tone === 'ok') return 'bg-ok'
  return 'bg-accent'
})
</script>

<template>
  <div
    class="h-1 w-full overflow-hidden rounded-full bg-surface-3"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(value)"
  >
    <div
      class="h-full w-full origin-left rounded-full transition-[transform] duration-base ease-base motion-reduce:transition-none"
      :class="toneClass"
      :style="{ transform: `scaleX(${value / 100})` }"
    />
  </div>
</template>
