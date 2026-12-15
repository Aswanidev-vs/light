<script setup lang="ts">
import DeviceList from '../components/devices/DeviceList.vue'
import TransferArea from '../components/transfer/TransferArea.vue'
import LinkDiagram from '../components/transfer/LinkDiagram.vue'
import Icon from '../components/common/Icon.vue'
import { useDiscovery } from '../composables/useDiscovery'
import { useUI } from '../composables/useUI'

const { selected, select } = useDiscovery()
const { showPair } = useUI()
</script>

<template>
  <div class="flex h-full min-h-0">
    <div
      class="w-full shrink-0 overflow-y-auto border-line bg-surface-0 md:w-80 md:border-r"
      :class="selected ? 'hidden md:block' : 'block'"
    >
      <DeviceList />
    </div>

    <div class="min-w-0 flex-1" :class="selected ? 'block' : 'hidden md:block'">
      <div v-if="selected" class="flex h-full min-h-0 flex-col">
        <div class="flex min-h-14 items-center gap-1 border-b border-line px-2 md:hidden">
          <button
            type="button"
            class="btn btn-quiet min-h-11 min-w-11 px-0"
            aria-label="Back to devices"
            @click="select(selected.id)"
          >
            <Icon name="back" :size="20" />
          </button>
          <span class="min-w-0 truncate text-sm font-medium text-content">{{ selected.name }}</span>
        </div>
        <TransferArea :device="selected" />
      </div>

      <div v-else class="grid h-full place-items-center p-8">
        <div class="flex max-w-sm flex-col items-center text-center">
          <LinkDiagram class="mb-5" />
          <h2 class="text-base font-medium text-content">Choose a device</h2>
          <p class="mt-2 text-sm text-content-muted">Pick one from the list to send files, or pair a new device.</p>
          <button type="button" class="btn btn-secondary mt-5" @click="showPair = true">
            <Icon name="qrcode" :size="16" />
            Pair a device
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
