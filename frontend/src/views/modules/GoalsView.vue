<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../../components/common/Icon.vue'
import { useLocalStore } from '../../composables/useLocalStore'

interface Goal { id: string; title: string; target: number; progress: number; unit: string }

const items = useLocalStore<Goal[]>('light:goals:items', [])
const title = ref('')
const target = ref<number | null>(null)
const unit = ref('times')

function add() {
  const t = title.value.trim()
  const tg = Number(target.value)
  if (!t || !Number.isFinite(tg) || tg <= 0) return
  items.value.unshift({ id: crypto.randomUUID(), title: t, target: tg, progress: 0, unit: unit.value || 'times' })
  title.value = ''
  target.value = null
}

function bump(id: string, delta: number) {
  const g = items.value.find((x) => x.id === id)
  if (!g) return
  g.progress = Math.max(0, Math.min(g.target, g.progress + delta))
}

function remove(id: string) {
  items.value = items.value.filter((x) => x.id !== id)
}

const overall = computed(() => {
  if (!items.value.length) return 0
  const sum = items.value.reduce((n, g) => n + g.progress / g.target, 0)
  return Math.round((sum / items.value.length) * 100)
})
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Goals</h1>
        <p class="meta num">Overall · {{ overall }}%</p>
      </div>

      <form class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end" @submit.prevent="add">
        <div class="flex-1">
          <label class="field-label" for="goal-title">Goal</label>
          <input id="goal-title" v-model="title" class="field-input" placeholder="Drink water, read pages…" />
        </div>
        <div class="sm:w-28">
          <label class="field-label" for="goal-target">Target</label>
          <input id="goal-target" v-model.number="target" type="number" class="field-input num" />
        </div>
        <div class="sm:w-28">
          <label class="field-label" for="goal-unit">Unit</label>
          <input id="goal-unit" v-model="unit" class="field-input" />
        </div>
        <button type="submit" class="btn btn-primary text-sm">Add</button>
      </form>

      <ul v-if="items.length" class="flex flex-col gap-2">
        <li v-for="g in items" :key="g.id" class="card p-4">
          <div class="flex items-center justify-between gap-3">
            <p class="truncate text-sm font-medium text-content">{{ g.title }}</p>
            <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="remove(g.id)">
              <Icon name="close" :size="16" />
            </button>
          </div>
          <div class="mt-3 h-1 w-full overflow-hidden rounded-full bg-surface-3">
            <div class="h-full origin-left rounded-full bg-accent transition-[transform] duration-base ease-base" :style="{ transform: `scaleX(${Math.min(1, g.progress / g.target)})` }" />
          </div>
          <div class="mt-2 flex items-center justify-between gap-2">
            <span class="meta num">{{ g.progress }} / {{ g.target }} {{ g.unit }}</span>
            <div class="flex gap-1">
              <button type="button" class="btn btn-secondary min-h-9 px-3 text-sm" @click="bump(g.id, -1)">-1</button>
              <button type="button" class="btn btn-primary min-h-9 px-3 text-sm" @click="bump(g.id, 1)">+1</button>
            </div>
          </div>
        </li>
      </ul>
      <p v-else class="meta">No goals yet. Add one above.</p>
    </div>
  </div>
</template>
