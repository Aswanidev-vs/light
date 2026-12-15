<script setup lang="ts">
defineProps<{ status?: 'online' | 'offline' | 'transferring' }>()
</script>

<template>
  <span
    class="inline-block h-2 w-2 shrink-0 rounded-full"
    :class="{
      'bg-ok': status === 'online',
      'bg-content-faint': status === 'offline' || !status,
      'bg-accent motion-safe:animate-pulse': status === 'transferring',
    }"
    aria-hidden="true"
  />
</template>
