<script setup lang="ts">
import { useUI } from '../../composables/useUI'
import Icon from './Icon.vue'

const { toasts } = useUI()
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 top-[max(4.25rem,calc(var(--app-inset-top)+1rem))] z-[1100] flex flex-col items-center gap-2 px-4 md:top-[max(1rem,var(--app-inset-top))]"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex max-w-full items-center gap-2 rounded-md border border-line bg-surface-1 px-4 py-2.5 text-sm"
        :class="t.type === 'error' ? 'text-danger' : t.type === 'success' ? 'text-ok' : 'text-content'"
      >
        <Icon v-if="t.type === 'error'" name="warning" :size="16" />
        <Icon v-else-if="t.type === 'success'" name="check" :size="16" />
        <Icon v-else name="info" :size="16" />
        <span>{{ t.msg }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* Same effect as motion-reduce:transition-none, at the specificity the scoped
   transition classes need. */
@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active {
    transition: none;
  }
}
</style>
