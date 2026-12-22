<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../../components/common/Icon.vue'
import { useLocalStore } from '../../composables/useLocalStore'

interface Expense { id: string; title: string; amount: number; category: string; date: string }

const items = useLocalStore<Expense[]>('light:finance:expenses', [])
const title = ref('')
const amount = ref<number | null>(null)
const category = ref('general')
const date = ref(new Date().toISOString().slice(0, 10))

function add() {
  const t = title.value.trim()
  const a = Number(amount.value)
  if (!t || !Number.isFinite(a) || a <= 0) return
  items.value.unshift({ id: crypto.randomUUID(), title: t, amount: a, category: category.value, date: date.value })
  title.value = ''
  amount.value = null
}

function remove(id: string) {
  items.value = items.value.filter((x) => x.id !== id)
}

const total = computed(() => items.value.reduce((n, e) => n + e.amount, 0))
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Finance</h1>
        <p class="meta num">Total spent · {{ total.toFixed(2) }}</p>
      </div>

      <form class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end" @submit.prevent="add">
        <div class="flex-1">
          <label class="field-label" for="exp-title">Expense</label>
          <input id="exp-title" v-model="title" class="field-input" placeholder="Groceries, rent…" />
        </div>
        <div class="sm:w-28">
          <label class="field-label" for="exp-amount">Amount</label>
          <input id="exp-amount" v-model.number="amount" type="number" step="0.01" class="field-input num" />
        </div>
        <div class="sm:w-36">
          <label class="field-label" for="exp-cat">Category</label>
          <input id="exp-cat" v-model="category" class="field-input" />
        </div>
        <div class="sm:w-40">
          <label class="field-label" for="exp-date">Date</label>
          <input id="exp-date" v-model="date" type="date" class="field-input" />
        </div>
        <button type="submit" class="btn btn-primary text-sm">Add</button>
      </form>

      <ul v-if="items.length" class="flex flex-col gap-2">
        <li v-for="e in items" :key="e.id" class="card flex items-center gap-3 p-3">
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
            <Icon name="download" :size="16" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-content">{{ e.title }}</p>
            <p class="meta">{{ e.category }} · {{ e.date }}</p>
          </div>
          <span class="num shrink-0 text-sm text-content">{{ e.amount.toFixed(2) }}</span>
          <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="remove(e.id)">
            <Icon name="close" :size="16" />
          </button>
        </li>
      </ul>
      <p v-else class="meta">No expenses recorded yet.</p>
    </div>
  </div>
</template>
