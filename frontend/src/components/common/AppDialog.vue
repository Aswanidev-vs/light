<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    labelledBy?: string
    dismissible?: boolean
    size?: 'sm' | 'md' | 'lg'
  }>(),
  { dismissible: true, size: 'md' },
)

const emit = defineEmits<{ (e: 'close'): void }>()

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const panel = ref<HTMLElement | null>(null)
let active = false
let previouslyFocused: HTMLElement | null = null

const sizeClass = computed(() => (props.size === 'sm' ? 'max-w-sm' : props.size === 'lg' ? 'max-w-2xl' : 'max-w-md'))

function focusableItems(): HTMLElement[] {
  const root = panel.value
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0)
}

async function focusInitial() {
  await nextTick()
  if (!active) return
  const target = focusableItems()[0] || panel.value
  target?.focus({ preventScroll: true })
}

function onKeydown(event: KeyboardEvent) {
  if (!active) return

  if (event.key === 'Escape') {
    if (props.dismissible) {
      event.preventDefault()
      emit('close')
    }
    return
  }

  if (event.key !== 'Tab') return

  const root = panel.value
  if (!root) return

  const items = focusableItems()
  if (items.length === 0) {
    event.preventDefault()
    root.focus({ preventScroll: true })
    return
  }

  const first = items[0]
  const last = items[items.length - 1]
  const current = document.activeElement
  const outside = current !== root && !root.contains(current)

  if (event.shiftKey) {
    if (outside || current === root || current === first) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    }
  } else if (outside || current === root || current === last) {
    event.preventDefault()
    first.focus({ preventScroll: true })
  }
}

function restoreFocus() {
  const target = previouslyFocused
  previouslyFocused = null
  if (target && document.contains(target)) target.focus({ preventScroll: true })
}

function activate() {
  if (active) return
  active = true
  previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
  document.addEventListener('keydown', onKeydown)
  void focusInitial()
}

function deactivate(restore: boolean) {
  if (!active) return
  active = false
  document.removeEventListener('keydown', onKeydown)
  if (restore) restoreFocus()
}

function onBackdrop() {
  if (props.dismissible) emit('close')
}

onMounted(() => {
  if (props.open) activate()
})

watch(
  () => props.open,
  (isOpen) => (isOpen ? activate() : deactivate(true)),
)

onBeforeUnmount(() => deactivate(true))
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-[1000] flex items-end justify-center bg-black/60 pb-[max(0,var(--app-inset-bottom))] sm:items-center sm:p-4"
    @mousedown.self="onBackdrop"
  >
    <div
      ref="panel"
      class="flex max-h-[calc(100dvh-1rem)] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-surface-1 shadow-2xl motion-safe:animate-rise sm:rounded-2xl"
      :class="sizeClass"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="labelledBy"
      tabindex="-1"
    >
      <slot />
    </div>
  </div>
</template>
