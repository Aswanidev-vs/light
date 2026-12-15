import { computed, ref } from 'vue'
import { DeviceType, DiscoveryService } from '../../bindings/light/internal/light'
import { listen } from '../lib/events'
import { useUI } from './useUI'
import type { Device, DeviceFoundPayload, DeviceLostPayload } from '../types'

const { toast } = useUI()

const devices = ref<Device[]>([])
const selectedId = ref<string | null>(null)
const remembered = ref<Record<string, Device>>({})
const refreshing = ref(false)
let inited = false
let initing = false
let listenersBound = false

const rememberedStorageKey = 'light:paired-devices'

// A peer is only reachable at host:port, so anything else (empty, a scheme, a
// bare URL, a stray code) is not a device we can dial.
const HOST_PORT = /^(\[[0-9a-fA-F:]+\]|[^\s/:]+):\d{1,5}$/

function isDialable(address: unknown): address is string {
  return typeof address === 'string' && HOST_PORT.test(address.trim())
}

function saveRemembered() {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(rememberedStorageKey, JSON.stringify(Object.values(remembered.value)))
}

function loadRemembered() {
  if (typeof localStorage === 'undefined') return
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(rememberedStorageKey) || '[]')
    if (!Array.isArray(saved)) return
    for (const raw of saved) {
      if (!raw || typeof raw.id !== 'string' || !raw.id || !isDialable(raw.address)) continue
      const peer: Device = {
        id: raw.id,
        name: typeof raw.name === 'string' ? raw.name : 'Light device',
        type: raw.type === 'mobile' ? DeviceType.DeviceTypeMobile : DeviceType.DeviceTypeDesktop,
        address: raw.address.trim(),
        code: typeof raw.code === 'string' ? raw.code : '',
        lastSeen: raw.lastSeen ? new Date(raw.lastSeen) : new Date(0),
      }
      remembered.value[peer.id] = peer
      upsert(peer)
    }
  } catch {
    localStorage.removeItem(rememberedStorageKey)
  }
}

// device-found carries the Device struct, but over the event transport
// lastSeen is an ISO string rather than a Date.
function normalizeFound(raw: DeviceFoundPayload): Device {
  const lastSeen =
    raw.lastSeen instanceof Date ? raw.lastSeen : raw.lastSeen ? new Date(raw.lastSeen) : new Date()
  return {
    id: raw.id,
    name: raw.name || 'Light device',
    type: raw.type === 'mobile' ? DeviceType.DeviceTypeMobile : DeviceType.DeviceTypeDesktop,
    address: raw.address || '',
    code: raw.code || '',
    lastSeen,
  }
}

function upsert(d: Device) {
  const i = devices.value.findIndex((x) => x.id === d.id)
  if (i >= 0) {
    devices.value[i] = { ...devices.value[i], ...d }
  } else {
    devices.value.push(d)
  }
  if (remembered.value[d.id]) {
    remembered.value[d.id] = { ...remembered.value[d.id], ...d }
    saveRemembered()
  }
}

function remove(id: string) {
  // Remembered peers stay available for reverse sharing even when their
  // latest discovery beacon has expired. A later beacon refreshes the address.
  if (remembered.value[id]) return
  devices.value = devices.value.filter((x) => x.id !== id)
  if (selectedId.value === id) selectedId.value = null
}

function bindListeners() {
  if (listenersBound) return
  listenersBound = true
  listen<DeviceFoundPayload>('device-found', (d) => {
    if (!d?.id) return
    upsert(normalizeFound(d))
  })
  listen<DeviceLostPayload>('device-lost', (p) => {
    if (p?.id) remove(p.id)
  })
}

export function useDiscovery() {
  const selected = computed(() => devices.value.find((d) => d.id === selectedId.value) || null)
  const count = computed(() => devices.value.length)

  async function init() {
    if (inited || initing) return
    initing = true
    loadRemembered()
    try {
      const found = await DiscoveryService.GetDevices()
      devices.value = found || []
      for (const peer of Object.values(remembered.value)) upsert(peer)
      bindListeners()
      inited = true
    } catch {
      // Not latched: a later init() call retries the load.
      toast('Could not load nearby devices. Pull to refresh to try again.', 'error')
    } finally {
      initing = false
    }
  }

  async function refresh() {
    if (refreshing.value) return
    refreshing.value = true
    try {
      const found = await DiscoveryService.Refresh()
      devices.value = found || []
      for (const peer of Object.values(remembered.value)) upsert(peer)
    } catch {
      toast('Could not refresh nearby devices. Try again in a moment.', 'error')
    } finally {
      refreshing.value = false
    }
  }

  function select(id: string) {
    selectedId.value = selectedId.value === id ? null : id
  }

  // Used by pairing: add a scanned/entered peer explicitly and select it.
  // Returns false when the peer is not addressable, so the caller can tell the
  // user instead of silently selecting nothing.
  function addPeer(d: Device): boolean {
    const ok = rememberPeer(d)
    if (ok) selectedId.value = d.id
    return ok
  }

  function rememberPeer(d: Device): boolean {
    if (!d?.id || !isDialable(d.address)) return false
    const peer: Device = { ...d, address: d.address.trim() }
    remembered.value[peer.id] = peer
    saveRemembered()
    upsert(peer)
    return true
  }

  function forgetPeer(id: string) {
    delete remembered.value[id]
    saveRemembered()
    devices.value = devices.value.filter((x) => x.id !== id)
    if (selectedId.value === id) selectedId.value = null
  }

  return { devices, selectedId, selected, count, refreshing, init, refresh, select, addPeer, rememberPeer, forgetPeer, upsert }
}
