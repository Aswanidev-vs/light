<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ data: { name: string; spent: number; limit: number; color?: string }[] }>()

const max = computed(() => Math.max(1, ...props.data.flatMap((d) => [d.spent, d.limit])))
</script>

<template>
  <div class="flex flex-col gap-3">
    <div v-for="d in data" :key="d.name" class="flex flex-col gap-1">
      <div class="flex items-center justify-between text-sm">
        <span class="truncate text-content-muted">{{ d.name }}</span>
        <span class="num text-content-muted">{{ d.spent.toFixed(0) }} / {{ d.limit.toFixed(0) }}</span>
      </div>
      <div class="relative h-2 w-full overflow-hidden rounded-full bg-surface-3">
        <div class="absolute inset-y-0 left-0 rounded-full bg-surface-2" :style="{ width: (d.limit / max) * 100 + '%' }" />
        <div class="absolute inset-y-0 left-0 rounded-full bg-accent" :style="{ width: (d.spent / max) * 100 + '%' }" />
      </div>
    </div>
    <p v-if="!data.length" class="meta">No budgets set.</p>
  </div>
</template>
