<script setup lang="ts">
import { ref } from 'vue'
import Icon from '../../components/common/Icon.vue'
import { useLocalStore } from '../../composables/useLocalStore'

interface Chore { id: string; title: string; assignee: string; done: boolean }

const items = useLocalStore<Chore[]>('light:lifestyle:chores', [])
const title = ref('')
const assignee = ref('')

function add() {
  const t = title.value.trim()
  if (!t) return
  items.value.unshift({ id: crypto.randomUUID(), title: t, assignee: assignee.value.trim(), done: false })
  title.value = ''
  assignee.value = ''
}

function toggle(id: string) {
  const c = items.value.find((x) => x.id === id)
  if (c) c.done = !c.done
}

function remove(id: string) {
  items.value = items.value.filter((x) => x.id !== id)
}
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Lifestyle</h1>
        <p class="meta">Household management and everyday utilities.</p>
      </div>

      <form class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end" @submit.prevent="add">
        <div class="flex-1">
          <label class="field-label" for="c-title">Chore</label>
          <input id="c-title" v-model="title" class="field-input" placeholder="Take out trash, clean kitchen…" />
        </div>
        <div class="sm:w-40">
          <label class="field-label" for="c-who">Assignee</label>
          <input id="c-who" v-model="assignee" class="field-input" />
        </div>
        <button type="submit" class="btn btn-primary text-sm">Add</button>
      </form>

      <ul v-if="items.length" class="flex flex-col gap-2">
        <li v-for="c in items" :key="c.id" class="card flex items-center gap-3 p-3">
          <button type="button" class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted" @click="toggle(c.id)">
            <Icon name="check" :size="16" :class="c.done ? 'text-ok' : 'text-content-faint'" />
          </button>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-content" :class="c.done ? 'line-through text-content-faint' : ''">{{ c.title }}</p>
            <p v-if="c.assignee" class="meta">{{ c.assignee }}</p>
          </div>
          <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="remove(c.id)">
            <Icon name="close" :size="16" />
          </button>
        </li>
      </ul>
      <p v-else class="meta">No chores yet.</p>
    </div>
  </div>
</template>
