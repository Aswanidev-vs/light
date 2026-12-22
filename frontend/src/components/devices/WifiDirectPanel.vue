<script setup lang="ts">
import { onMounted } from 'vue'
import { useWifiDirect } from '../../composables/useWifiDirect'
import { useSettings } from '../../composables/useSettings'
import Icon from '../common/Icon.vue'
import StatusDot from '../common/StatusDot.vue'

const { settings } = useSettings()
const {
  peers,
  scanning,
  connectingId,
  connectedId,
  ownerNotice,
  ownerId,
  hasScanned,
  supported,
  init,
  scan,
  connect,
  disconnect,
} = useWifiDirect()

onMounted(() => init())
</script>

<template>
  <section v-if="supported && settings.wifiDirect" class="rounded-xl border border-line bg-surface-0 p-4">
    <div class="flex items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2">
        <Icon name="wifi" :size="16" class="text-content-muted" />
        <span class="truncate text-sm font-medium text-content">Wi-Fi Direct</span>
      </div>
      <button
        type="button"
        class="btn btn-quiet min-h-11 min-w-11 px-0 sm:min-h-9 sm:min-w-9"
        :disabled="scanning || !!connectingId"
        aria-label="Scan for Wi-Fi Direct peers"
        @click="scan"
      >
        <Icon name="refresh" :size="16" :class="scanning ? 'motion-safe:animate-spin' : ''" />
        <span class="hidden text-meta sm:inline">{{ scanning ? 'Scanning…' : 'Scan' }}</span>
      </button>
    </div>

    <p v-if="ownerNotice" class="mt-3 flex gap-2 text-meta text-warn">
      <Icon name="info" :size="16" class="mt-0.5 text-warn" />
      <span>
        You became the group owner. Start the transfer from the other device; the peer appears in the
        device list above.
      </span>
    </p>

    <div
      v-if="connectedId || ownerId"
      class="mt-3 flex min-h-12 items-center justify-between gap-2 rounded-md border border-line bg-surface-1 px-3"
    >
      <div class="flex min-w-0 items-center gap-2 text-sm">
        <StatusDot status="online" />
        <span class="truncate text-ok">
          {{ connectedId ? 'Connected to peer' : 'Group formed - you are the group owner' }}
        </span>
      </div>
      <button
        type="button"
        class="btn btn-quiet min-h-11 shrink-0 px-2 text-meta sm:min-h-9"
        @click="disconnect()"
      >
        Disconnect
      </button>
    </div>

    <div
      v-if="scanning && peers.length === 0"
      class="mt-3 rounded-md border border-dashed border-line-strong px-3 py-4 text-center text-meta"
    >
      Searching for nearby devices…
    </div>

    <p v-else-if="peers.length === 0" class="mt-3 text-meta">
      <template v-if="hasScanned">
        No Wi-Fi Direct peers found. Make sure the other device has Light open, then scan again.
      </template>
      <template v-else>Scan to find nearby devices over a private Wi-Fi Direct link.</template>
    </p>

    <div v-else class="mt-3 flex flex-col gap-1">
      <button
        v-for="p in peers"
        :key="p.id"
        type="button"
        class="flex min-h-12 w-full items-center gap-3 rounded-md border border-line bg-surface-1 px-3 py-2 text-left transition-colors duration-fast ease-base hover:bg-surface-2 disabled:opacity-60 no-drag"
        :disabled="!!connectingId"
        @click="connect(p)"
      >
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
          <Icon name="device-mobile" :size="16" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-medium text-content">{{ p.name || p.id }}</span>
          <span class="num block truncate text-xs text-content-faint">{{ p.id }}</span>
        </span>
        <span
          class="shrink-0 text-meta"
          :class="connectingId === p.id ? 'text-content-muted' : 'text-content-faint'"
        >
          {{ connectingId === p.id ? 'Connecting…' : 'Connect' }}
        </span>
      </button>
    </div>
  </section>
</template>
