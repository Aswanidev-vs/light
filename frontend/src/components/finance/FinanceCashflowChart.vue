<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ data: { month: string; income: number; expense: number }[] }>()

const max = computed(() => Math.max(1, ...props.data.flatMap((d) => [d.income, d.expense])))
</script>

<template>
  <svg viewBox="0 0 320 180" class="h-44 w-full" role="img" aria-label="Monthly cashflow">
    <title>Monthly cashflow</title>
    <line v-for="y in [30, 70, 110, 150]" :key="y" x1="10" :y1="y" x2="310" :y2="y" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
    <g v-for="(d, i) in data" :key="d.month">
      <rect :x="14 + i * 50" :y="150 - (d.income / max) * 120" width="10" :height="Math.max(2, (d.income / max) * 120)" rx="3" fill="#d8d8d8" />
      <rect :x="28 + i * 50" :y="150 - (d.expense / max) * 120" width="10" :height="Math.max(2, (d.expense / max) * 120)" rx="3" fill="#8d8d8d" />
      <text :x="26 + i * 50" y="168" text-anchor="middle" fill="#8d8d8d" font-size="9">{{ d.month.slice(5) }}</text>
    </g>
  </svg>
  <div class="mt-2 flex gap-4 text-xs text-content-muted">
    <span class="flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-[#d8d8d8]" /> Income</span>
    <span class="flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-[#8d8d8d]" /> Expense</span>
  </div>
</template>
