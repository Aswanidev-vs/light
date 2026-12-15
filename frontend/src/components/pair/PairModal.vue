<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AppDialog from '../common/AppDialog.vue'
import Icon from '../common/Icon.vue'
import { DeviceType, DiscoveryService, QRCodeService } from '../../../bindings/light/internal/light'
import { useDiscovery } from '../../composables/useDiscovery'
import { useUI } from '../../composables/useUI'

const { addPeer } = useDiscovery()
const { showPair, toast } = useUI()

const qr = ref('')
const myCode = ref('')
const qrFailed = ref(false)
const code = ref('')
const scanning = ref(false)
const connecting = ref(false)
const videoEl = ref<HTMLVideoElement | null>(null)

// host:port, with bracketed IPv6 allowed
const ADDRESS_PATTERN = /^(\[[0-9a-fA-F:]+\]|[^\s/:]+):\d{1,5}$/

const SCAN_INTERVAL = 250
const MAX_DECODE_EDGE = 480

let stream: MediaStream | null = null
let scanTimer: ReturnType<typeof setTimeout> | null = null
let unmounted = false

type QRFound = { rawValue?: string }
type QRDetector = { detect(source: CanvasImageSource): Promise<QRFound[]> }

// One canvas is reused for every decoded frame.
let canvas: HTMLCanvasElement | null = null
let detector: QRDetector | null = null

async function loadPairingInfo() {
  try {
    const [image, pairingCode] = await Promise.all([
      QRCodeService.GetDeviceQRCode(),
      QRCodeService.GetDevicePairingCode(),
    ])
    qr.value = image || ''
    myCode.value = pairingCode || ''
    qrFailed.value = !qr.value
  } catch {
    qrFailed.value = true
    toast('Could not load your pairing code', 'error')
  }
}

onMounted(loadPairingInfo)

function close() {
  stopScan()
  showPair.value = false
}

async function pairByCode() {
  const value = code.value.trim()
  if (!/^\d{6}$/.test(value)) {
    toast('Enter the 6-digit code shown on the other device', 'error')
    return
  }
  connecting.value = true
  try {
    const device = await DiscoveryService.PairByCode(value)
    if (!device) {
      toast('No device with that code found', 'error')
      return
    }
    if (!addPeer(device)) {
      toast('That device cannot be reached on this network', 'error')
      return
    }
    toast('Device paired', 'success')
    close()
  } catch {
    toast('Could not pair with that device. Check the code and try again.', 'error')
  } finally {
    connecting.value = false
  }
}

function parseScannedPayload(text: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(text)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    return parsed as Record<string, unknown>
  } catch {
    return null
  }
}

function getQRDetector(): QRDetector | null {
  if (detector) return detector
  const Ctor = (
    window as unknown as { BarcodeDetector?: new (options: { formats: string[] }) => QRDetector }
  ).BarcodeDetector
  if (typeof Ctor !== 'function') return null
  try {
    detector = new Ctor({ formats: ['qr_code'] })
  } catch {
    detector = null
  }
  return detector
}

async function readQRCode(): Promise<string | null> {
  const video = videoEl.value
  if (!video || !video.videoWidth || !video.videoHeight) return null

  if (!canvas) canvas = document.createElement('canvas')
  const scale = Math.min(1, MAX_DECODE_EDGE / Math.max(video.videoWidth, video.videoHeight))
  const width = Math.max(1, Math.round(video.videoWidth * scale))
  const height = Math.max(1, Math.round(video.videoHeight * scale))
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height

  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  ctx.drawImage(video, 0, 0, width, height)

  const native = getQRDetector()
  if (native) {
    try {
      const found = await native.detect(canvas)
      if (found.length) return found[0].rawValue ?? null
      return null
    } catch {
      // Fall through to the WASM decoder below.
    }
  }

  const imageData = ctx.getImageData(0, 0, width, height)
  const jsQR = (await import('jsqr')).default
  const decoded = jsQR(imageData.data, imageData.width, imageData.height)
  return decoded ? decoded.data : null
}

function scheduleDecode() {
  if (!scanning.value) return
  scanTimer = setTimeout(decodeFrame, SCAN_INTERVAL)
}

async function decodeFrame() {
  scanTimer = null
  if (!scanning.value) return

  let result: string | null = null
  try {
    result = await readQRCode()
  } catch {
    result = null
  }
  if (!scanning.value) return

  if (result) {
    stopScan()
    await onScanResult(result)
    return
  }
  scheduleDecode()
}

async function startScan() {
  if (scanning.value) return
  scanning.value = true
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
    await nextTick()
    const video = videoEl.value
    if (unmounted || !scanning.value || !video) {
      stopScan()
      return
    }
    video.srcObject = stream
    await video.play()
    scheduleDecode()
  } catch {
    stopScan()
    toast('Could not start the camera. Check camera access and try again.', 'error')
  }
}

function stopScan() {
  if (scanTimer) {
    clearTimeout(scanTimer)
    scanTimer = null
  }
  if (stream) {
    stream.getTracks().forEach((track) => track.stop())
    stream = null
  }
  if (videoEl.value) videoEl.value.srcObject = null
  scanning.value = false
}

async function onScanResult(text: string) {
  const payload = parseScannedPayload(text)
  if (!payload) {
    toast('That code is not a Light device', 'error')
    return
  }

  const id = typeof payload.id === 'string' ? payload.id.trim() : ''
  const address = typeof payload.address === 'string' ? payload.address.trim() : ''
  if (!id || !ADDRESS_PATTERN.test(address)) {
    toast('That code is not a Light device', 'error')
    return
  }

  const name =
    typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim() : 'Light device'
  const type = payload.type === 'mobile' ? DeviceType.DeviceTypeMobile : DeviceType.DeviceTypeDesktop

  if (!addPeer({ id, name, type, address, code: '', lastSeen: new Date() })) {
    toast('That code is not a Light device', 'error')
    return
  }
  toast('Device added', 'success')
  close()
}

onBeforeUnmount(() => {
  unmounted = true
  stopScan()
})
</script>

<template>
  <AppDialog :open="true" labelled-by="pair-title" size="md" @close="close">
    <header class="flex shrink-0 items-start justify-between gap-3 border-b border-line px-5 py-4">
      <div class="min-w-0">
        <h2 id="pair-title" class="text-base font-medium text-content">Pair a device</h2>
        <p class="meta mt-1">Scan the code on the other device, or enter its 6-digit code.</p>
      </div>
      <button
        type="button"
        class="btn btn-quiet -mr-2 min-h-11 min-w-11 shrink-0 px-0 sm:min-h-9 sm:min-w-9"
        aria-label="Close"
        @click="close"
      >
        <Icon name="close" :size="18" />
      </button>
    </header>

    <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
      <div v-if="scanning" class="flex flex-col gap-3">
        <video
          ref="videoEl"
          class="aspect-square w-full rounded-lg bg-black object-cover"
          autoplay
          playsinline
          muted
        ></video>
        <button class="btn btn-quiet w-full text-sm" @click="stopScan">Stop scanning</button>
      </div>

      <div v-else class="flex flex-col items-center gap-3">
        <div v-if="qr" class="rounded-lg bg-white p-3">
          <img :src="qr" alt="Your QR code" width="160" height="160" class="h-40 w-40" />
        </div>
        <p v-else-if="qrFailed" class="meta">Could not load your code</p>
        <div v-if="myCode" class="num text-2xl tracking-[0.2em] text-content">{{ myCode }}</div>
        <button class="btn btn-secondary w-full text-sm" @click="startScan">
          <Icon name="qrcode" :size="16" />
          Scan with camera
        </button>
      </div>
    </div>

    <form class="shrink-0 border-t border-line px-5 py-4" @submit.prevent="pairByCode">
      <label class="field-label" for="pair-code">Six-digit code</label>
      <div class="flex flex-col gap-2 sm:flex-row">
        <input
          id="pair-code"
          v-model="code"
          type="text"
          class="field-input num min-w-0 flex-1 text-center text-lg"
          inputmode="numeric"
          autocomplete="one-time-code"
          maxlength="6"
          placeholder="000000"
        />
        <button type="submit" class="btn btn-primary shrink-0 text-sm" :disabled="connecting">
          Connect
        </button>
      </div>
    </form>
  </AppDialog>
</template>
