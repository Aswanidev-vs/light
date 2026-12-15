<script setup lang="ts">
import { computed } from 'vue'
import AppDialog from '../common/AppDialog.vue'
import { useTransfers } from '../../composables/useTransfers'
import { useUI } from '../../composables/useUI'
import { formatBytes } from '../../lib/format'
import type { PendingFile } from '../../types'

const { pendingReceive, acceptReceive, rejectReceive } = useTransfers()
const { toast } = useUI()

const files = computed<PendingFile[]>(() => pendingReceive.value?.files ?? [])
const selected = computed<string[]>(() => pendingReceive.value?.selected ?? [])
const senderName = computed(() => pendingReceive.value?.senderName || 'A nearby device')

function toggle(name: string) {
  const current = pendingReceive.value
  if (!current) return
  const i = current.selected.indexOf(name)
  if (i >= 0) current.selected.splice(i, 1)
  else current.selected.push(name)
}

async function accept() {
  try {
    await acceptReceive()
    toast('Accepting files…', 'success')
  } catch {
    toast('Could not accept the files. Try again.', 'error')
  }
}

async function decline() {
  try {
    await rejectReceive()
    toast('Transfer declined', 'info')
  } catch {
    toast('Could not decline the transfer. Try again.', 'error')
  }
}
</script>

<template>
  <AppDialog v-if="pendingReceive" :open="true" labelled-by="incoming-title" :dismissible="false">
    <header class="shrink-0 border-b border-line px-5 py-4">
      <h2 id="incoming-title" class="text-base font-medium text-content">Incoming files</h2>
      <p class="meta mt-1 truncate">from {{ senderName }}</p>
    </header>

    <ul class="min-h-0 flex-1 overflow-y-auto px-3 py-3">
      <li v-for="f in files" :key="f.name">
        <label
          class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 transition-colors duration-fast ease-base hover:bg-surface-2"
        >
          <input
            type="checkbox"
            class="h-5 w-5 shrink-0 accent-accent"
            :checked="selected.includes(f.name)"
            @change="toggle(f.name)"
          />
          <span class="min-w-0 flex-1 truncate text-sm text-content">{{ f.name }}</span>
          <span class="meta num shrink-0">{{ formatBytes(f.size) }}</span>
        </label>
      </li>
    </ul>

    <footer
      class="flex shrink-0 flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p class="meta">{{ selected.length }} of {{ files.length }} files selected</p>
      <div class="flex gap-2">
        <button class="btn btn-quiet flex-1 text-sm sm:flex-none" @click="decline">Decline</button>
        <button
          class="btn btn-primary flex-1 text-sm sm:flex-none"
          :disabled="selected.length === 0"
          @click="accept"
        >
          {{ selected.length ? `Accept ${selected.length} files` : 'Accept files' }}
        </button>
      </div>
    </footer>
  </AppDialog>
</template>
