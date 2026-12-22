<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../../components/common/Icon.vue'
import { useLocalStore } from '../../composables/useLocalStore'

interface Asset { id: string; name: string; category: string; location: string; warrantyUntil: string; notes: string }

const items = useLocalStore<Asset[]>('light:assets:items', [])
const name = ref('')
const category = ref('electronics')
const location = ref('')
const warrantyUntil = ref('')
const notes = ref('')

function add() {
  const n = name.value.trim()
  if (!n) return
  items.value.unshift({ id: crypto.randomUUID(), name: n, category: category.value, location: location.value.trim(), warrantyUntil: warrantyUntil.value, notes: notes.value.trim() })
  name.value = ''
  location.value = ''
  warrantyUntil.value = ''
  notes.value = ''
}

function remove(id: string) {
  items.value = items.value.filter((x) => x.id !== id)
}

const expiring = computed(() => {
  const today = new Date().toISOString().slice(0, 10)
  return items.value.filter((a) => a.warrantyUntil && a.warrantyUntil >= today).length
})
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Assets</h1>
        <p class="meta num">{{ items.length }} items · {{ expiring }} under warranty</p>
      </div>

      <form class="card flex flex-col gap-3 p-4" @submit.prevent="add">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="field-label" for="a-name">Name</label>
            <input id="a-name" v-model="name" class="field-input" placeholder="Laptop, drill, camera…" />
          </div>
          <div>
            <label class="field-label" for="a-cat">Category</label>
            <input id="a-cat" v-model="category" class="field-input" />
          </div>
          <div>
            <label class="field-label" for="a-loc">Location</label>
            <input id="a-loc" v-model="location" class="field-input" placeholder="Shelf, garage…" />
          </div>
          <div>
            <label class="field-label" for="a-war">Warranty until</label>
            <input id="a-war" v-model="warrantyUntil" type="date" class="field-input" />
          </div>
        </div>
        <div>
          <label class="field-label" for="a-notes">Notes</label>
          <input id="a-notes" v-model="notes" class="field-input" />
        </div>
        <button type="submit" class="btn btn-primary self-start text-sm">Add</button>
      </form>

      <ul v-if="items.length" class="flex flex-col gap-2">
        <li v-for="a in items" :key="a.id" class="card flex items-center gap-3 p-3">
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
            <Icon name="folder" :size="16" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-content">{{ a.name }}</p>
            <p class="meta">{{ a.category }}{{ a.location ? ' · ' + a.location : '' }}{{ a.warrantyUntil ? ' · warranty ' + a.warrantyUntil : '' }}</p>
            <p v-if="a.notes" class="meta">{{ a.notes }}</p>
          </div>
          <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="remove(a.id)">
            <Icon name="close" :size="16" />
          </button>
        </li>
      </ul>
      <p v-else class="meta">No assets recorded yet.</p>
    </div>
  </div>
</template>
