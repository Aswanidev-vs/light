<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../../components/common/Icon.vue'
import { useLocalStore } from '../../composables/useLocalStore'

interface Item { id: string; name: string; type: string; url: string; due: string; note: string }

const items = useLocalStore<Item[]>('light:monitoring:items', [])
const name = ref('')
const type = ref('subscription')
const url = ref('')
const due = ref('')
const note = ref('')

function add() {
  const n = name.value.trim()
  if (!n) return
  items.value.unshift({ id: crypto.randomUUID(), name: n, type: type.value, url: url.value.trim(), due: due.value, note: note.value.trim() })
  name.value = ''
  url.value = ''
  due.value = ''
  note.value = ''
}

function remove(id: string) {
  items.value = items.value.filter((x) => x.id !== id)
}

const upcoming = computed(() =>
  [...items.value]
    .filter((i) => i.due)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 5),
)
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Monitoring</h1>
        <p class="meta">Websites, subscriptions, renewals and deadlines.</p>
      </div>

      <form class="card flex flex-col gap-3 p-4" @submit.prevent="add">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="field-label" for="m-name">Name</label>
            <input id="m-name" v-model="name" class="field-input" placeholder="Netflix, domain, warranty…" />
          </div>
          <div>
            <label class="field-label" for="m-type">Type</label>
            <select id="m-type" v-model="type" class="field-input">
              <option value="subscription">Subscription</option>
              <option value="website">Website</option>
              <option value="renewal">Renewal</option>
              <option value="deadline">Deadline</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="m-url">URL</label>
            <input id="m-url" v-model="url" class="field-input" placeholder="https://" />
          </div>
          <div>
            <label class="field-label" for="m-due">Due date</label>
            <input id="m-due" v-model="due" type="date" class="field-input" />
          </div>
        </div>
        <div>
          <label class="field-label" for="m-note">Note</label>
          <input id="m-note" v-model="note" class="field-input" />
        </div>
        <button type="submit" class="btn btn-primary self-start text-sm">Add</button>
      </form>

      <section v-if="upcoming.length" class="flex flex-col gap-2">
        <h2 class="section-title">Upcoming</h2>
        <div v-for="i in upcoming" :key="i.id" class="card flex items-center gap-3 p-3">
          <Icon name="clock" :size="16" class="text-content-muted" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-content">{{ i.name }}</p>
            <p class="meta">{{ i.type }} · {{ i.due }}</p>
          </div>
        </div>
      </section>

      <ul v-if="items.length" class="flex flex-col gap-2">
        <li v-for="i in items" :key="i.id" class="card flex items-center gap-3 p-3">
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
            <Icon name="clock" :size="16" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-content">{{ i.name }}</p>
            <p class="meta">{{ i.type }}{{ i.due ? ' · ' + i.due : '' }}{{ i.url ? ' · ' + i.url : '' }}</p>
            <p v-if="i.note" class="meta">{{ i.note }}</p>
          </div>
          <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="remove(i.id)">
            <Icon name="close" :size="16" />
          </button>
        </li>
      </ul>
      <p v-else class="meta">Nothing being monitored yet.</p>
    </div>
  </div>
</template>
