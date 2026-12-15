import { ref } from 'vue'
import { SettingsService } from '../../bindings/light/internal/light'
import { listen } from '../lib/events'
import { isAndroid } from '../lib/platform'
import { useUI } from './useUI'
import type { Settings } from '../types'

const { toast } = useUI()

const settings = ref<Settings>({
  deviceName: '',
  port: 9120,
  downloadDir: '',
  downloadDirUri: '',
  autoAccept: false,
  theme: 'dark',
  enableEncryption: false,
  // Matches the backend default: QUIC is preferred and the client falls back
  // to TCP automatically when UDP is unavailable.
  transportMode: 'quic',
  wifiDirect: false,
})

let inited = false
let initing = false
let listenersBound = false

// The SAF picker hands back an opaque tree path; show the folder name instead
// when the Android bridge can resolve one.
function normalizeDownloadDir(value: Settings): Settings {
  if (!isAndroid() || !value.downloadDir.startsWith('/tree/') || !value.downloadDirUri) {
    return value
  }
  try {
    const wails = (window as any).wails
    if (typeof wails?.getFolderDisplayName !== 'function') return value
    const displayName = wails.getFolderDisplayName(value.downloadDirUri)
    return displayName ? { ...value, downloadDir: displayName } : value
  } catch {
    return value
  }
}

function bindListeners() {
  if (listenersBound) return
  listenersBound = true
  listen<Settings>('settings-changed', (s) => {
    if (!s) return
    settings.value = normalizeDownloadDir(s)
  })
}

export function useSettings() {
  async function init() {
    if (inited || initing) return
    initing = true
    try {
      settings.value = normalizeDownloadDir(await SettingsService.GetSettings())
      bindListeners()
      inited = true
    } catch {
      // Not latched: a later init() call retries the load.
      toast('Could not load settings.', 'error')
    } finally {
      initing = false
    }
  }
  return { settings, init }
}
