<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { Dialogs, Events } from '@wailsio/runtime'
import { useSettings } from '../composables/useSettings'
import { SettingsService } from '../../bindings/light/internal/light'
import { RestartServer } from '../../bindings/light/internal/light/filetransferservice'
import { useUI } from '../composables/useUI'
import { useUpdater } from '../composables/useUpdater'
import { isAndroid } from '../lib/platform'
import Icon from '../components/common/Icon.vue'

const { settings } = useSettings()
const { toast } = useUI()
const {
  info: updateInfo,
  phase: updatePhase,
  error: updateError,
  check: checkForUpdates,
  install: installUpdate,
  restart: restartUpdate,
  openRelease: openUpdateRelease,
} = useUpdater()

const wifiDirectSupported = ref(false)
SettingsService.WifiDirectSupported()
  .then((supported) => {
    wifiDirectSupported.value = Boolean(supported)
  })
  .catch(() => {
    wifiDirectSupported.value = false
  })

const local = ref({ ...settings.value })
watch(
  settings,
  () => {
    local.value = { ...settings.value }
  },
  { immediate: true },
)

const portError = ref('')
watch(
  () => local.value.port,
  () => {
    portError.value = ''
  },
)

function validatePort(): number | null {
  const raw: unknown = local.value.port
  const value = typeof raw === 'number' ? raw : Number(String(raw ?? '').trim())
  if (!Number.isInteger(value) || value < 1 || value > 65535) return null
  return value
}

async function save() {
  const port = validatePort()
  if (port === null) {
    portError.value = 'Enter a port between 1 and 65535.'
    return
  }
  portError.value = ''
  try {
    const transportChanged = local.value.transportMode !== settings.value.transportMode
    await SettingsService.UpdateSettings({ ...local.value, port })
    if (transportChanged) {
      await RestartServer()
    }
    toast('Settings saved', 'success')
  } catch {
    toast('Could not save settings. Check the values and try again.', 'error')
  }
}

function reset() {
  local.value.downloadDir = settings.value.downloadDir
}

let folderPickerCleanup: (() => void) | null = null

type FolderPicked = { path?: string; uri?: string; error?: string }

const FOLDER_PICK_TIMEOUT = 15000

function pickFolderAndroid() {
  return new Promise<void>((resolve) => {
    folderPickerCleanup?.()
    folderPickerCleanup = null

    let off: unknown = null
    let timer: ReturnType<typeof setTimeout> | null = null
    let settled = false

    const finish = () => {
      if (settled) return
      settled = true
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
      try {
        ;(off as (() => void) | null)?.()
      } catch {
        // The listener is already detached.
      }
      off = null
      folderPickerCleanup = null
      resolve()
    }

    off = Events.On('android:folderPicked', (event: unknown) => {
      const raw =
        event && typeof event === 'object' && 'data' in event ? (event as { data: unknown }).data : event
      const data = (raw ?? {}) as FolderPicked
      if (data.path) local.value.downloadDir = data.path
      // Persist the SAF tree URI so finished downloads can be copied into this
      // folder (raw-path writes to shared storage are blocked).
      if (data.uri) local.value.downloadDirUri = data.uri
      if (data.error) toast('Could not pick a folder. Try again.', 'error')
      finish()
    })

    folderPickerCleanup = finish
    // The native picker can be dismissed without ever firing the event, so the
    // promise always settles.
    timer = setTimeout(finish, FOLDER_PICK_TIMEOUT)

    try {
      const wails = (window as any).wails
      if (typeof wails?.pickFolder !== 'function') {
        toast('The folder picker is not available on this device.', 'error')
        finish()
        return
      }
      wails.pickFolder('folder_' + Date.now())
    } catch {
      toast('Could not open the folder picker.', 'error')
      finish()
    }
  })
}

async function pickFolderDesktop() {
  try {
    const result = await Dialogs.OpenFile({
      Title: 'Select download folder',
      Directory: local.value.downloadDir,
      CanChooseDirectories: true,
      CanChooseFiles: false,
    })
    if (result) {
      local.value.downloadDir = Array.isArray(result) ? result[0] : result
    }
  } catch {
    toast('Could not open the folder picker.', 'error')
  }
}

async function pickFolder() {
  if (isAndroid()) return pickFolderAndroid()
  return pickFolderDesktop()
}

onUnmounted(() => {
  folderPickerCleanup?.()
  folderPickerCleanup = null
})

const versionLine = computed(() =>
  updateInfo.value?.currentVersion
    ? `Light ${updateInfo.value.currentVersion}`
    : 'Checking the installed version…',
)

const updateStatus = computed(() => {
  if (updatePhase.value === 'checking') return { word: 'Checking…', tone: '' }
  if (updatePhase.value === 'up-to-date') return { word: 'Up to date', tone: 'text-ok' }
  if (updateInfo.value?.available) {
    const version = updateInfo.value.version
    return { word: version ? `${version} available` : 'Update available', tone: 'text-accent' }
  }
  return { word: '', tone: '' }
})

async function runUpdateAction(action: () => Promise<void>) {
  try {
    await action()
  } catch {
    // The updater composable owns its error state.
  }
}

async function openReleasePage() {
  try {
    await openUpdateRelease()
  } catch {
    toast('Could not open the release page.', 'error')
  }
}
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div>
        <h1 class="page-title">Settings</h1>
      </div>

      <!-- Device -->
      <section>
        <h2 class="section-title mb-4">Device</h2>
        <div class="flex max-w-md flex-col gap-5">
          <div>
            <label class="field-label" for="device-name">Device name</label>
            <input id="device-name" v-model="local.deviceName" class="field-input" autocomplete="off" />
          </div>
          <div>
            <label class="field-label" for="port">Port</label>
            <input
              id="port"
              v-model.number="local.port"
              type="number"
              inputmode="numeric"
              min="1"
              max="65535"
              class="field-input num w-28"
              :aria-invalid="Boolean(portError)"
              :aria-describedby="portError ? 'port-error' : undefined"
            />
            <p v-if="portError" id="port-error" class="mt-2 text-meta text-danger">{{ portError }}</p>
          </div>
        </div>
      </section>

      <!-- Files -->
      <section class="border-t border-line pt-6">
        <h2 class="section-title mb-4">Files</h2>
        <div>
          <label class="field-label" for="download-dir">Download folder</label>
          <div class="flex flex-col gap-2 sm:flex-row">
            <input id="download-dir" v-model="local.downloadDir" class="field-input num min-w-0 flex-1" />
            <div class="flex gap-2">
              <button class="btn btn-secondary flex-1 text-sm sm:flex-none" @click="pickFolder">
                Browse
              </button>
              <button class="btn btn-quiet flex-1 text-sm sm:flex-none" @click="reset">Reset</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Connections -->
      <section class="border-t border-line pt-6">
        <h2 class="section-title mb-4">Connections</h2>
        <div class="divide-y divide-line">
          <div class="flex items-start justify-between gap-6 py-4">
            <div class="min-w-0">
              <div class="text-sm font-medium text-content">HTTP/3 (QUIC)</div>
              <p class="meta mt-1">
                Encrypted, multiplexed transport over UDP. Falls back to TCP when the peer does not
                support it.
              </p>
            </div>
            <button
              class="toggle"
              :class="local.transportMode === 'quic' ? 'toggle--on' : ''"
              :aria-pressed="local.transportMode === 'quic'"
              aria-label="Toggle HTTP/3 (QUIC)"
              @click="local.transportMode = local.transportMode === 'quic' ? 'tcp' : 'quic'"
            >
              <span
                class="toggle-thumb"
                :class="local.transportMode === 'quic' ? 'toggle-thumb--on' : ''"
              />
            </button>
          </div>

          <div class="flex items-start justify-between gap-6 py-4">
            <div class="min-w-0">
              <div class="text-sm font-medium text-content">Auto-accept files</div>
              <p class="meta mt-1">
                Incoming files are saved without asking. Only use this on a network you trust.
              </p>
            </div>
            <button
              class="toggle"
              :class="local.autoAccept ? 'toggle--on' : ''"
              :aria-pressed="local.autoAccept"
              aria-label="Toggle auto-accept files"
              @click="local.autoAccept = !local.autoAccept"
            >
              <span class="toggle-thumb" :class="local.autoAccept ? 'toggle-thumb--on' : ''" />
            </button>
          </div>

          <div v-if="wifiDirectSupported" class="flex items-start justify-between gap-6 py-4">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-medium text-content">Wi-Fi Direct</span>
                <span class="text-meta text-content-faint">Experimental</span>
              </div>
              <p class="meta mt-1">
                Connect two devices over a direct Wi-Fi link when they are not on the same network.
              </p>
            </div>
            <button
              class="toggle"
              :class="local.wifiDirect ? 'toggle--on' : ''"
              :aria-pressed="local.wifiDirect"
              aria-label="Toggle Wi-Fi Direct"
              @click="local.wifiDirect = !local.wifiDirect"
            >
              <span class="toggle-thumb" :class="local.wifiDirect ? 'toggle-thumb--on' : ''" />
            </button>
          </div>
        </div>
      </section>

      <!-- Save -->
      <section class="border-t border-line pt-6">
        <button class="btn btn-primary w-full text-sm sm:w-auto" @click="save">Save changes</button>
      </section>

      <!-- Updates -->
      <section class="border-t border-line pt-6">
        <h2 class="section-title mb-4">Updates</h2>
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div class="min-w-0">
            <div class="num text-sm text-content">{{ versionLine }}</div>
            <div v-if="updateStatus.word" class="text-meta mt-1" :class="updateStatus.tone">
              {{ updateStatus.word }}
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              class="btn btn-secondary text-sm"
              :disabled="updatePhase === 'checking'"
              @click="runUpdateAction(checkForUpdates)"
            >
              <Icon name="refresh" :size="16" />
              Check for updates
            </button>
            <button
              v-if="updateInfo?.available && updateInfo.canInstall && updatePhase !== 'ready'"
              class="btn btn-primary text-sm"
              @click="runUpdateAction(installUpdate)"
            >
              <Icon name="download" :size="16" />
              Update now
            </button>
            <button
              v-if="updatePhase === 'ready'"
              class="btn btn-primary text-sm"
              @click="runUpdateAction(restartUpdate)"
            >
              <Icon name="refresh" :size="16" />
              Restart to apply
            </button>
            <button
              v-if="updateInfo?.available && !updateInfo.canInstall"
              class="btn btn-secondary text-sm"
              @click="openReleasePage"
            >
              <Icon name="link" :size="16" />
              Open release
            </button>
          </div>
        </div>

        <p v-if="updatePhase === 'error'" class="text-meta mt-4 text-danger">{{ updateError }}</p>
        <p v-else-if="updatePhase === 'ready'" class="text-meta mt-4 text-ok">
          The update is downloaded and ready to apply.
        </p>
        <p
          v-else-if="updateInfo?.available && !updateInfo.canInstall"
          class="text-meta mt-4 text-content-muted"
        >
          This platform can check releases but needs the downloaded package to be installed
          manually.
        </p>
      </section>
    </div>
  </div>
</template>
