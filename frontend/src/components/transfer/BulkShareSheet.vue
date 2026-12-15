<script setup lang="ts">
import { computed } from 'vue'
import AppDialog from '../common/AppDialog.vue'
import Icon from '../common/Icon.vue'
import { formatBytes } from '../../lib/format'
import { useBulkShare } from '../../composables/useBulkShare'
import type { Device } from '../../types'

defineProps<{ device: Device }>()
const emit = defineEmits<{ (e: 'send', paths: string[]): void }>()

const { open, staged, category, categories, picking, totalSize, sizesKnown, close, setCategory, pick, remove, clear } =
  useBulkShare()

const count = computed(() => staged.value.length)
const canSend = computed(() => count.value > 0 && !picking.value)
const activeLabel = computed(() => categories.find((c) => c.id === category.value)?.label.toLowerCase() || 'files')
const countLabel = computed(() => `${count.value} file${count.value === 1 ? '' : 's'}`)

async function onPick() {
  await pick()
}

function onSend() {
  if (!canSend.value) return
  emit(
    'send',
    staged.value.map((f) => f.source),
  )
}
</script>

<template>
  <AppDialog :open="open" labelled-by="bulk-title" size="lg" @close="close">
    <header class="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
      <div class="min-w-0">
        <h2 id="bulk-title" class="text-base font-medium text-content">Bulk share</h2>
        <p class="meta mt-1 truncate">Sending to {{ device.name }}</p>
      </div>
      <button
        type="button"
        class="btn btn-quiet -mr-2 min-h-11 min-w-11 shrink-0 px-0 sm:min-h-9 sm:min-w-9"
        aria-label="Close bulk share"
        @click="close"
      >
        <Icon name="close" :size="18" />
      </button>
    </header>

    <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
      <nav class="flex flex-wrap gap-1" aria-label="File categories">
        <button
          v-for="c in categories"
          :key="c.id"
          type="button"
          class="min-h-10 shrink-0 rounded-md border px-3 text-sm transition-colors duration-fast ease-base"
          :class="
            category === c.id
              ? 'border-line bg-surface-2 text-content'
              : 'border-transparent text-content-muted hover:bg-surface-2'
          "
          :aria-pressed="category === c.id"
          @click="setCategory(c.id)"
        >
          {{ c.label }}
        </button>
      </nav>

      <button
        type="button"
        class="drop-zone mt-4 flex min-h-24 w-full flex-col items-center justify-center gap-2 px-4 py-6 text-center disabled:opacity-40"
        :disabled="picking"
        @click="onPick"
      >
        <Icon name="upload" :size="18" class="text-content-muted" />
        <span class="text-sm font-medium text-content">
          {{ picking ? 'Opening picker…' : `Add ${activeLabel}` }}
        </span>
      </button>

      <div v-if="count" class="mt-4">
        <div class="mb-2 flex items-center justify-between gap-2">
          <p class="meta">
            <span class="num">{{ count }}</span> file{{ count === 1 ? '' : 's' }}
            <template v-if="sizesKnown">
              · <span class="num">{{ formatBytes(totalSize) }}</span>
            </template>
          </p>
          <button
            type="button"
            class="btn btn-quiet min-h-11 shrink-0 px-2 text-meta sm:min-h-9"
            @click="clear"
          >
            Clear all
          </button>
        </div>

        <ul class="flex flex-col gap-1">
          <li
            v-for="f in staged"
            :key="f.source"
            class="flex min-h-11 items-center gap-2 rounded-md bg-surface-0 px-3"
          >
            <Icon name="file" :size="16" class="text-content-faint" />
            <span class="min-w-0 flex-1 truncate text-sm text-content" :title="f.name">{{ f.name }}</span>
            <span v-if="f.size >= 0" class="num shrink-0 text-meta text-content-faint">{{ formatBytes(f.size) }}</span>
            <button
              type="button"
              class="btn btn-quiet -mr-2 min-h-11 min-w-11 shrink-0 px-0 sm:min-h-9 sm:min-w-9"
              :aria-label="`Remove ${f.name}`"
              @click="remove(f.source)"
            >
              <Icon name="close" :size="16" />
            </button>
          </li>
        </ul>
      </div>

      <p v-else class="mt-6 text-sm text-content-faint">
        Nothing staged yet. Pick a category above to add files.
      </p>
    </div>

    <footer
      class="flex flex-col gap-3 border-t border-line px-5 py-3 pb-[max(0.75rem,var(--app-inset-bottom))] sm:flex-row sm:items-center sm:justify-between"
    >
      <p class="meta">
        <template v-if="count">{{ countLabel }} ready to send</template>
        <template v-else>Select at least one file</template>
      </p>
      <div class="flex gap-2">
        <button type="button" class="btn btn-quiet flex-1 sm:flex-none" @click="close">Cancel</button>
        <button
          type="button"
          class="btn btn-primary flex-1 disabled:opacity-40 sm:flex-none"
          :disabled="!canSend"
          @click="onSend"
        >
          {{ count ? `Send ${countLabel}` : 'Send files' }}
        </button>
      </div>
    </footer>
  </AppDialog>
</template>
