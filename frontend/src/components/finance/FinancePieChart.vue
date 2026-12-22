<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ data: { name: string; amount: number; color: string }[] }>()

const total = computed(() => props.data.reduce((n, d) => n + d.amount, 0))
const C = 2 * Math.PI * 42

const segments = computed(() => {
  let offset = 0
  return props.data.map((d) => {
    const frac = total.value ? d.amount / total.value : 0
    const seg = { ...d, dash: `${frac * C} ${C}`, offset: -offset }
    offset += frac * C
    return seg
  })
})
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <svg viewBox="0 0 120 120" class="h-32 w-32 shrink-0 -rotate-90" role="img" aria-label="Spending by category">
      <title>Spending by category</title>
      <circle cx="60" cy="60" r="42" fill="none" stroke="rgba(255,232,205,0.10)" stroke-width="18" />
      <circle
        v-for="s in segments"
        :key="s.name"
        cx="60"
        cy="60"
        r="42"
        fill="none"
        :stroke="s.color"
        stroke-width="18"
        :stroke-dasharray="s.dash"
        :stroke-dashoffset="s.offset"
      />
    </svg>
    <ul class="flex min-w-0 flex-1 flex-col gap-2">
      <li v-for="s in segments" :key="s.name" class="flex items-center gap-2 text-sm">
        <span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ backgroundColor: s.color }" />
        <span class="min-w-0 flex-1 truncate text-content-muted">{{ s.name }}</span>
        <span class="num text-content">{{ s.amount.toFixed(2) }}</span>
      </li>
      <li v-if="!segments.length" class="meta">No spending this month.</li>
    </ul>
  </div>
</template>
