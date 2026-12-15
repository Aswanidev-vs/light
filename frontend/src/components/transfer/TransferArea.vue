<script setup lang="ts">
import { computed, watch } from 'vue'
import { Dialogs } from '@wailsio/runtime'
import { FileTransferService } from '../../../bindings/light/internal/light'
import { useTransfers } from '../../composables/useTransfers'
import { useUI } from '../../composables/useUI'
import { useBulkShare } from '../../composables/useBulkShare'
import { isAndroid } from '../../lib/platform'
import FileRow from './FileRow.vue'
import BulkShareSheet from './BulkShareSheet.vue'
import Icon from '../common/Icon.vue'
import type { Device } from '../../types'

const props = defineProps<{ device: Device }>()
const { transfers, pause, resume, cancel } = useTransfers()
const { toast } = useUI()
const bulk = useBulkShare()

async function pickFiles() {
  try {
    const paths = (await Dialogs.OpenFile({
      Title: 'Select files to send',
      AllowsMultipleSelection: true,
      ShowHiddenFiles: false,
    })) as unknown as string[]
    if (paths && paths.length) await send(paths)
  } catch {
    toast('Could not open file picker', 'error')
  }
}

async function send(paths: string[]) {
  try {
    await FileTransferService.SendFiles({
      deviceId: props.device.id,
      deviceAddr: props.device.address,
      filePaths: paths,
    })
  } catch (e: any) {
    toast(e?.message || 'Send failed', 'error')
  } finally {
    // On Android the picker hands back live sources served in-process, so the
    // read server is released once the batch has finished either way.
    if (isAndroid()) {
      try {
        ;(window as any).wails?.cleanupPickedFiles?.(JSON.stringify(paths))
      } catch {
        // The native bridge is best-effort; never mask the transfer result.
      }
    }
  }
}

async function onBulkSend(paths: string[]) {
  // Close first: SendFiles blocks until the whole batch finishes, so a sheet
  // left open would look idle and let a second tap send the same files again.
  // Progress shows up in the transfer list below while the batch runs.
  bulk.close()
  bulk.clear()
  await send(paths)
}

watch(
  () => props.device.id,
  () => {
    bulk.close()
    bulk.clear()
  },
)

const hasTransfers = computed(() => transfers.value.length > 0)
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 sm:gap-5 sm:p-6 lg:p-8">
    <div class="flex shrink-0 items-center gap-3">
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
        <Icon :name="device.type === 'mobile' ? 'device-mobile' : 'device-desktop'" :size="18" />
      </span>
      <div class="min-w-0">
        <h2 class="hidden truncate text-base font-medium text-content md:block">{{ device.name }}</h2>
        <p class="num truncate text-meta">{{ device.address }}</p>
      </div>
    </div>

    <button
      type="button"
      class="drop-zone flex min-h-40 w-full shrink-0 flex-col items-center justify-center gap-3 px-4 py-8 text-center hover:bg-surface-1"
      @click="pickFiles"
    >
      <span class="grid h-10 w-10 place-items-center rounded-md bg-surface-2 text-accent">
        <Icon name="upload" :size="20" />
      </span>
      <span class="text-sm font-medium text-content">Choose files to send</span>
      <span class="meta">Sending to {{ device.name }}</span>
    </button>

    <div class="card flex shrink-0 flex-wrap items-center justify-between gap-4 p-4">
      <div class="min-w-0">
        <p class="text-sm font-medium text-content">Bulk share</p>
        <p class="meta mt-1">Pick images, video, audio, documents or games in one pass.</p>
      </div>
      <button type="button" class="btn btn-secondary shrink-0" @click="bulk.show()">Choose files</button>
    </div>

    <section class="flex shrink-0 flex-col gap-2">
      <h3 class="section-title">Transfers</h3>
      <p v-if="!hasTransfers" class="meta">Transfers appear here while they run.</p>
      <div v-else class="flex flex-col gap-2">
        <FileRow v-for="t in transfers" :key="t.id" :transfer="t" @pause="pause" @resume="resume" @cancel="cancel" />
      </div>
    </section>

    <BulkShareSheet :device="device" @send="onBulkSend" />
  </div>
</template>
