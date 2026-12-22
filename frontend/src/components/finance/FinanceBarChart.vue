<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ data: { month: string; amount: number }[] }>()

const max = computed(() => Math.max(1, ...props.data.map((d) => d.amount)))
const bars = computed(() =>
  props.data.map((d) => ({
    ...d,
    h: Math.round((d.amount / max.value) * 120),
    label: d.month.slice(5),
  })),
)
</script>

<template>
  <svg viewBox="0 0 320 170" class="h-40 w-full" role="img" aria-label="Monthly spending">
    <title>Monthly spending</title>
    <line v-for="y in [25, 65, 105, 145]" :key="y" x1="10" :y1="y" x2="310" :y2="y" stroke="rgba(255,232,205,0.10)" stroke-width="1" />
    <g v-for="(b, i) in bars" :key="b.month">
      <rect
        :x="18 + i * 50"
        :y="145 - b.h"
        width="26"
        :height="Math.max(2, b.h)"
        rx="4"
        fill="#f2a03d"
        :opacity="0.55 + (i / Math.max(1, bars.length - 1)) * 0.45"
      />
      <text :x="31 + i * 50" y="162" text-anchor="middle" fill="#9a8877" font-size="10">{{ b.label }}</text>
    </g>
  </svg>
</template>
