import { ref } from 'vue'
import { DeviceType, DiscoveryService, SettingsService } from '../../bindings/light/internal/light'
import type { WifiDirectPeer } from '../../bindings/light/internal/light'
import { useUI } from './useUI'
import { useDiscovery } from './useDiscovery'
import type { Device } from '../types'

const peers = ref<WifiDirectPeer[]>([])
const scanning = ref(false)
const connectingId = ref<string | null>(null)
const connectedId = ref<string | null>(null)
// Set when this device became the group owner: the peer's endpoint is unknown
// until it dials us, so the UI explains to start the transfer from the other
// device. The peer appears in the regular device list once the link is up.
const ownerNotice = ref(false)
const ownerId = ref<string | null>(null)
const supported = ref(false)

// The Go backend surfaces two sentinel errors we want to present with
// friendly, user-facing copy instead of the raw error string.
function isUnsupported(msg: string): boolean {
  const m = msg.toLowerCase()
  return m.includes('not supported') || m.includes('unsupported')
}

function messageOf(e: unknown): string {
  if (typeof e === 'string') return e
  if (e && typeof e === 'object' && 'message' in e) {
    const m = (e as { message?: unknown }).message
    if (typeof m === 'string') return m
  }
  return ''
}

// True once at least one scan has finished, so the panel can distinguish
// "no scan yet" from "scanned and found nothing".
const hasScanned = ref(false)
let probed = false

export function useWifiDirect() {
  const { toast } = useUI()
  const { select, selectedId, refresh, upsert } = useDiscovery()

  async function init() {
    if (probed) return
    probed = true
    try {
      supported.value = await SettingsService.WifiDirectSupported()
    } catch {
      // probed stays true on purpose: one failed probe would otherwise re-run
      // on every panel open. Wi-Fi Direct is opt-in and the LAN list still
      // works without it, so the panel simply stays hidden for this session.
      supported.value = false
    }
  }

  async function scan() {
    if (scanning.value) return
    scanning.value = true
    ownerNotice.value = false
    try {
      const found = await DiscoveryService.WifiDirectPeers()
      peers.value = found || []
    } catch (e: unknown) {
      peers.value = []
      const msg = messageOf(e)
      if (isUnsupported(msg)) {
        toast("Wi-Fi Direct isn't available on this device or link.", 'error')
      } else {
        toast(msg ? `Could not scan for Wi-Fi Direct peers: ${msg}` : 'Could not scan for Wi-Fi Direct peers. Try again.', 'error')
      }
    } finally {
      scanning.value = false
      hasScanned.value = true
    }
  }

  async function connect(peer: WifiDirectPeer) {
    if (connectingId.value) return
    connectingId.value = peer.id
    try {
      const addr = await DiscoveryService.ConnectWifiDirect(peer.id, peer.name)
      connectedId.value = peer.id
      // The backend also emits device-found; upsert here too so the device is
      // selected immediately without waiting for the event round-trip.
      const dev: Device = {
        id: peer.id,
        name: peer.name || 'Wi-Fi Direct peer',
        type: DeviceType.DeviceTypeDesktop,
        address: addr,
        code: '',
        lastSeen: new Date(),
      }
      upsert(dev)
      if (selectedId.value !== peer.id) select(peer.id)
      peers.value = []
      toast('Wi-Fi Direct link is up', 'success')
    } catch (e: unknown) {
      const msg = messageOf(e)
      if (msg.toLowerCase().includes('group owner')) {
        // Link formed, but as group owner our peer's address is only known
        // once it connects to us. The usual LAN beacons flow across the fresh
        // link, so the peer shows up in the device list shortly. Keep the
        // group alive and offer a disconnect so it can still be torn down.
        ownerId.value = peer.id
        ownerNotice.value = true
        void refresh()
      } else if (isUnsupported(msg)) {
        toast("Wi-Fi Direct isn't available on this device or link.", 'error')
      } else {
        toast(msg ? `Could not connect over Wi-Fi Direct: ${msg}` : 'Could not connect over Wi-Fi Direct. Try again.', 'error')
      }
    } finally {
      connectingId.value = null
    }
  }

  async function disconnect(peerId?: string) {
    const id = peerId || connectedId.value || ownerId.value
    if (!id) return
    try {
      await DiscoveryService.DisconnectWifiDirect(id)
    } catch {
      // Best-effort teardown: the group goes away on its own when the peer
      // stops responding, so a failed disconnect is not worth a toast.
    }
    if (connectedId.value === id) connectedId.value = null
    if (ownerId.value === id) {
      ownerId.value = null
      ownerNotice.value = false
    }
  }

  return { peers, scanning, connectingId, connectedId, ownerNotice, ownerId, hasScanned, supported, init, scan, connect, disconnect }
}
