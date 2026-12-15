<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDiscovery } from '../../composables/useDiscovery'
import { useUI } from '../../composables/useUI'
import DeviceCard from './DeviceCard.vue'
import WifiDirectPanel from './WifiDirectPanel.vue'
import Icon from '../common/Icon.vue'

const { devices, selectedId, select, refresh, refreshing } = useDiscovery()
const { showPair, toast } = useUI()
const pullRoot = ref<HTMLElement | null>(null)
const pullStartY = ref(0)
const pullDistance = ref(0)
const isPulling = ref(false)
const pulled = ref(false)
const pullThreshold = 64

const pullLabel = computed(() => {
  if (pulled.value && refreshing.value) return 'Refreshing devices…'
  return pullDistance.value >= pullThreshold ? 'Release to refresh' : 'Pull to refresh'
})

function onTouchStart(event: TouchEvent) {
  const scrollHost = pullRoot.value?.parentElement
  if (refreshing.value || (scrollHost && scrollHost.scrollTop > 0)) return
  pullStartY.value = event.touches[0]?.clientY || 0
  isPulling.value = true
}

function onTouchMove(event: TouchEvent) {
  if (!isPulling.value) return
  const distance = (event.touches[0]?.clientY || 0) - pullStartY.value
  if (distance <= 0) {
    pullDistance.value = 0
    return
  }
  pullDistance.value = Math.min(distance * 0.5, 96)
  event.preventDefault()
}

async function onTouchEnd() {
  const shouldRefresh = pullDistance.value >= pullThreshold
  isPulling.value = false
  pullDistance.value = 0
  if (!shouldRefresh) return
  pulled.value = true
  await refreshDevices()
  pulled.value = false
}

async function refreshDevices() {
  try {
    await refresh()
  } catch (error: any) {
    toast(error?.message || 'Could not refresh devices', 'error')
  }
}
</script>

<template>
  <div
    ref="pullRoot"
    class="flex flex-col gap-4 p-4 sm:p-5"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchEnd"
  >
    <div
      v-if="pullDistance > 0 || (pulled && refreshing)"
      class="flex items-center justify-center gap-2"
      aria-live="polite"
    >
      <Icon name="refresh" :size="16" class="text-content-faint" :class="refreshing ? 'motion-safe:animate-spin' : ''" />
      <span class="meta">{{ pullLabel }}</span>
    </div>

    <h1 class="page-title">Send</h1>

    <div class="flex items-center justify-between gap-2">
      <p class="meta">
        Devices nearby · <span class="num">{{ devices.length }}</span>
      </p>
      <div class="flex items-center gap-1">
        <button
          type="button"
          class="btn btn-quiet min-h-11 min-w-11 px-0 sm:min-h-9 sm:min-w-9"
          :disabled="refreshing"
          aria-label="Refresh devices"
          @click="refreshDevices"
        >
          <Icon name="refresh" :size="16" :class="refreshing ? 'motion-safe:animate-spin' : ''" />
        </button>
        <button type="button" class="btn btn-secondary min-h-11 shrink-0 px-3 text-meta sm:min-h-9" @click="showPair = true">
          <Icon name="qrcode" :size="16" />
          <span>Pair</span>
        </button>
      </div>
    </div>

    <div v-if="devices.length === 0" class="rounded-xl border border-line bg-surface-1 px-4 py-8 text-center">
      <p class="text-sm text-content-muted">Looking for devices on this network</p>
      <p class="meta mt-1">Make sure Light is open on the other device.</p>
    </div>

    <div v-else class="flex flex-col gap-1">
      <DeviceCard v-for="d in devices" :key="d.id" :device="d" :selected="d.id === selectedId" @select="select" />
    </div>

    <WifiDirectPanel />
  </div>
</template>
