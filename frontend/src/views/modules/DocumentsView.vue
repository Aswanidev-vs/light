<script setup lang="ts">
import { ref } from 'vue'
import Icon from '../../components/common/Icon.vue'
import { useLocalStore } from '../../composables/useLocalStore'

interface Doc { id: string; title: string; kind: string; location: string; notes: string }

const items = useLocalStore<Doc[]>('light:documents:items', [])
const title = ref('')
const kind = ref('note')
const location = ref('')
const notes = ref('')

function add() {
  const t = title.value.trim()
  if (!t) return
  items.value.unshift({ id: crypto.randomUUID(), title: t, kind: kind.value, location: location.value.trim(), notes: notes.value.trim() })
  title.value = ''
  location.value = ''
  notes.value = ''
}

function remove(id: string) {
  items.value = items.value.filter((x) => x.id !== id)
}
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Documents</h1>
        <p class="meta">Document organisation and file utilities.</p>
      </div>

      <form class="card flex flex-col gap-3 p-4" @submit.prevent="add">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="field-label" for="d-title">Title</label>
            <input id="d-title" v-model="title" class="field-input" />
          </div>
          <div>
            <label class="field-label" for="d-kind">Kind</label>
            <select id="d-kind" v-model="kind" class="field-input">
              <option value="note">Note</option>
              <option value="pdf">PDF</option>
              <option value="image">Image</option>
              <option value="spreadsheet">Spreadsheet</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="field-label" for="d-loc">Location / path</label>
            <input id="d-loc" v-model="location" class="field-input num" placeholder="~/Documents/…" />
          </div>
        </div>
        <div>
          <label class="field-label" for="d-notes">Notes</label>
          <input id="d-notes" v-model="notes" class="field-input" />
        </div>
        <button type="submit" class="btn btn-primary self-start text-sm">Add</button>
      </form>

      <ul v-if="items.length" class="flex flex-col gap-2">
        <li v-for="d in items" :key="d.id" class="card flex items-center gap-3 p-3">
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
            <Icon name="file" :size="16" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-content">{{ d.title }}</p>
            <p class="meta">{{ d.kind }}{{ d.location ? ' · ' + d.location : '' }}</p>
            <p v-if="d.notes" class="meta">{{ d.notes }}</p>
          </div>
          <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="remove(d.id)">
            <Icon name="close" :size="16" />
          </button>
        </li>
      </ul>
      <p v-else class="meta">No documents recorded yet.</p>
    </div>
  </div>
</template>
