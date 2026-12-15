<script setup lang="ts">
import { computed } from 'vue'
import { useTransfers } from '../composables/useTransfers'
import FileRow from '../components/transfer/FileRow.vue'

const { history, clearHistory } = useTransfers()
const items = computed(() =>
  history.value.filter((t) => ['completed', 'failed', 'cancelled'].includes(t.status)),
)

async function clear() {
  try {
    await clearHistory()
  } catch {
    // The composable surfaces the failure as a toast.
  }
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">History</h1>
      <button v-if="items.length" class="btn btn-danger-quiet text-sm" @click="clear">
        Clear history
      </button>
    </div>

    <div v-if="items.length" class="flex flex-col gap-2">
      <FileRow v-for="t in items" :key="t.id" :transfer="t" />
    </div>
    <p v-else class="meta">Completed transfers are listed here.</p>
  </div>
</template>
