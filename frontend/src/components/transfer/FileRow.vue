<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../common/Icon.vue'
import ProgressBar from './ProgressBar.vue'
import { formatBytes, formatSpeed } from '../../lib/format'
import type { Transfer } from '../../types'

type RowStatus = 'pending' | 'active' | 'paused' | 'completed' | 'failed' | 'cancelled' | 'saving'

const props = defineProps<{ transfer: Transfer }>()
defineEmits<{
  (e: 'pause', id: string): void
  (e: 'resume', id: string): void
  (e: 'cancel', id: string): void
}>()

// 'saving' is a runtime-only phase (Android SAF copy) that the Go enum does
// not carry, so the status is read as a plain string.
const status = computed(() => String(props.transfer.status) as RowStatus)

const statusWord = computed(() => {
  switch (status.value) {
    case 'active':
      return 'Sending'
    case 'paused':
      return 'Paused'
    case 'saving':
      return 'Saving'
    case 'completed':
      return 'Complete'
    case 'failed':
      return 'Failed'
    case 'cancelled':
      return 'Cancelled'
    default:
      return 'Waiting'
  }
})

const statusClass = computed(() => {
  switch (status.value) {
    case 'active':
    case 'saving':
      return 'text-content-muted'
    case 'completed':
      return 'text-ok'
    case 'failed':
      return 'text-danger'
    default:
      return 'text-content-faint'
  }
})

const inFlight = computed(() => status.value === 'active' || status.value === 'saving')
const showRail = computed(
  () =>
    status.value === 'active' ||
    status.value === 'paused' ||
    status.value === 'saving' ||
    status.value === 'failed',
)
const railTone = computed<'accent' | 'danger'>(() => (status.value === 'failed' ? 'danger' : 'accent'))

const primaryFigures = computed(() => {
  if (inFlight.value) {
    return `${formatBytes(props.transfer.transferred)} / ${formatBytes(props.transfer.size)}`
  }
  return formatBytes(props.transfer.size)
})

const speed = computed(() => (status.value === 'active' ? formatSpeed(props.transfer.speed) : ''))
</script>

<template>
  <div class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-md border border-line bg-surface-1 px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start">
    <div class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
      <Icon name="file" :size="18" />
    </div>

    <div class="min-w-0">
      <div class="flex items-baseline justify-between gap-3">
        <span class="min-w-0 flex-1 truncate text-sm font-medium text-content">{{ transfer.filename }}</span>
        <span class="shrink-0 text-meta" :class="statusClass">{{ statusWord }}</span>
      </div>

      <div class="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span class="num text-meta text-content-faint">{{ primaryFigures }}</span>
        <span v-if="speed" class="num text-meta text-content-faint">{{ speed }}</span>
        <span v-if="status === 'failed' && transfer.error" class="w-full break-words text-meta text-danger">
          {{ transfer.error }}
        </span>
      </div>

      <div v-if="showRail" class="mt-3">
        <ProgressBar :percent="transfer.percent" :tone="railTone" />
      </div>
    </div>

    <div
      v-if="status === 'active' || status === 'paused'"
      class="col-start-2 flex items-center gap-1 sm:col-start-auto sm:justify-end"
    >
      <button
        v-if="status === 'active'"
        type="button"
        class="btn btn-quiet min-h-11 min-w-11 px-0 sm:min-h-9 sm:min-w-9"
        :aria-label="`Pause ${transfer.filename}`"
        @click="$emit('pause', transfer.id)"
      >
        <Icon name="pause" :size="16" />
      </button>
      <button
        v-if="status === 'paused'"
        type="button"
        class="btn btn-quiet min-h-11 min-w-11 px-0 sm:min-h-9 sm:min-w-9"
        :aria-label="`Resume ${transfer.filename}`"
        @click="$emit('resume', transfer.id)"
      >
        <Icon name="play" :size="16" />
      </button>
      <button
        type="button"
        class="btn btn-danger-quiet min-h-11 min-w-11 px-0 sm:min-h-9 sm:min-w-9"
        :aria-label="`Cancel ${transfer.filename}`"
        @click="$emit('cancel', transfer.id)"
      >
        <Icon name="cancel" :size="16" />
      </button>
    </div>
  </div>
</template>
