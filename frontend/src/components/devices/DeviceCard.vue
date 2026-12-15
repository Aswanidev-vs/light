<script setup lang="ts">
import Icon from '../common/Icon.vue'
import StatusDot from '../common/StatusDot.vue'
import type { Device } from '../../types'

defineProps<{ device: Device; selected?: boolean }>()
defineEmits<{ (e: 'select', id: string): void }>()
</script>

<template>
  <button
    type="button"
    class="relative flex min-h-14 w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors duration-fast ease-base no-drag"
    :class="
      selected
        ? 'border-line-strong bg-surface-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
        : 'border-transparent hover:bg-surface-2'
    "
    :aria-pressed="selected"
    @click="$emit('select', device.id)"
  >
    <span
      v-if="selected"
      aria-hidden="true"
      class="pointer-events-none absolute left-0 top-1/2 h-8 w-0.5 -translate-y-1/2 bg-accent"
    />
    <span
      class="grid h-9 w-9 shrink-0 place-items-center rounded-md text-content-muted"
      :class="selected ? 'bg-surface-3' : 'bg-surface-2'"
    >
      <Icon :name="device.type === 'mobile' ? 'device-mobile' : 'device-desktop'" :size="18" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block truncate text-sm font-medium text-content">{{ device.name }}</span>
      <span class="num block truncate text-xs text-content-faint">{{ device.address }}</span>
    </span>
    <StatusDot status="online" />
  </button>
</template>
