<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useTransfers } from '../composables/useTransfers'
import { useSettings } from '../composables/useSettings'
import { useDiscovery } from '../composables/useDiscovery'
import { isAndroid } from '../lib/platform'
import FileRow from '../components/transfer/FileRow.vue'
import Icon from '../components/common/Icon.vue'
import StatusDot from '../components/common/StatusDot.vue'

const { transfers, pause, resume, cancel, lastIncomingPeer } = useTransfers()
const { settings } = useSettings()
const { selectedId, select } = useDiscovery()
const router = useRouter()

// Receiving is impossible on Android without a SAF download folder.
const needsFolder = computed(() => isAndroid() && !settings.value.downloadDirUri)

function shareBack() {
  const peer = lastIncomingPeer.value
  if (!peer) return
  // select() toggles, so only call it when the peer is not already selected.
  if (selectedId.value !== peer.id) select(peer.id)
  router.push('/send')
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Receive</h1>
      <button v-if="lastIncomingPeer" class="btn btn-secondary shrink-0 text-sm" @click="shareBack">
        Share back
      </button>
    </div>

    <div v-if="needsFolder" class="card mb-4 flex flex-wrap items-center gap-3 px-4 py-3.5">
      <div class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-warn">
        <Icon name="warning" />
      </div>
      <div class="min-w-0 flex-1 basis-48">
        <div class="text-sm font-medium text-content">Download folder not set</div>
        <div class="meta">Choose a folder in Settings before receiving files.</div>
      </div>
      <RouterLink to="/settings" class="btn btn-secondary shrink-0 text-sm">Set folder</RouterLink>
    </div>

    <div class="card mb-4 flex items-center gap-3 px-4 py-3.5">
      <div class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
        <Icon name="receive" />
      </div>
      <div class="min-w-0 flex-1">
        <div class="text-sm font-medium text-content">
          Listening on port <span class="num">{{ settings.port }}</span>
        </div>
        <div class="meta num truncate">Saving to {{ settings.downloadDir }}</div>
      </div>
      <div class="flex shrink-0 items-center gap-1.5 text-meta text-ok">
        <StatusDot status="online" />
        <span>Ready</span>
      </div>
    </div>

    <div v-if="transfers.length" class="flex flex-col gap-2">
      <FileRow
        v-for="t in transfers"
        :key="t.id"
        :transfer="t"
        @pause="pause"
        @resume="resume"
        @cancel="cancel"
      />
    </div>
    <p v-else class="meta">Files you receive appear here while they transfer.</p>
  </div>
</template>
