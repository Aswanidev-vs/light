import { ref } from 'vue'
import { DeviceType, FileTransferService, TransferManager, TransferStatus } from '../../bindings/light/internal/light'
import { listen } from '../lib/events'
import { isAndroid } from '../lib/platform'
import { useUI } from './useUI'
import { useSettings } from './useSettings'
import { useDiscovery } from './useDiscovery'
import type {
  AndroidCopyDonePayload,
  AndroidCopyProgressPayload,
  Device,
  PendingReceive,
  PrepareReceivePayload,
  Transfer,
  TransferCompletePayload,
  TransferErrorPayload,
  TransferIdPayload,
  TransferProgressPayload,
} from '../types'

const { toast } = useUI()

// UI-only phase: on Android the finished download is copied into the SAF
// folder after the network transfer completes. Shown as a "Saving" row with
// live copy progress so the user never sees 100% while the copy still runs.
const STATUS_SAVING = 'saving' as TransferStatus

const HISTORY_LIMIT = 100

const TERMINAL: TransferStatus[] = [
  TransferStatus.StatusCompleted,
  TransferStatus.StatusFailed,
  TransferStatus.StatusCancelled,
]

const transfers = ref<Transfer[]>([])
const history = ref<Transfer[]>([])
const pendingReceive = ref<PendingReceive | null>(null)
const lastIncomingPeer = ref<Device | null>(null)
let inited = false
let initing = false
let listenersBound = false

const discovery = useDiscovery()

function isTerminal(status: TransferStatus): boolean {
  return TERMINAL.includes(status)
}

// Fields every event payload may carry about the peer that sent the files.
interface PeerFields {
  senderId?: string
  senderName?: string
  senderAddr?: string
  senderType?: string
}

function rememberIncomingPeer(payload: PeerFields | null | undefined) {
  if (!payload?.senderAddr) return
  const peer: Device = {
    id: payload.senderId || payload.senderAddr,
    name: payload.senderName || 'Light device',
    type: payload.senderType === 'mobile' ? DeviceType.DeviceTypeMobile : DeviceType.DeviceTypeDesktop,
    address: payload.senderAddr,
    code: '',
    lastSeen: new Date(),
  }
  lastIncomingPeer.value = peer
  discovery.rememberPeer(peer)
}

type TransferPatch = Partial<Transfer> & { id: string }

function toTransfer(patch: TransferPatch): Transfer {
  return {
    id: patch.id,
    filename: patch.filename ?? '',
    size: patch.size ?? 0,
    transferred: patch.transferred ?? 0,
    percent: patch.percent ?? 0,
    speed: patch.speed ?? 0,
    status: patch.status ?? TransferStatus.StatusPending,
    startedAt: patch.startedAt ?? new Date(),
    error: patch.error,
    filePath: patch.filePath,
    batchDir: patch.batchDir,
    checksum: patch.checksum,
    completedAt: patch.completedAt,
  }
}

/**
 * History reflects this session: a transfer that reaches a terminal state is
 * put at the top of the list straight from the live event, so HistoryView is
 * current without re-fetching. Newest first, one row per id, same cap as
 * GetHistory.
 */
function recordInHistory(t: Transfer) {
  if (!isTerminal(t.status)) return
  const rest = history.value.filter((x) => x.id !== t.id)
  history.value = [t, ...rest].slice(0, HISTORY_LIMIT)
}

function upsert(patch: TransferPatch) {
  const i = transfers.value.findIndex((x) => x.id === patch.id)
  const next = i >= 0 ? { ...transfers.value[i], ...patch } : toTransfer(patch)
  if (i >= 0) transfers.value[i] = next
  else transfers.value.unshift(next)
  recordInHistory(next)
  updateWifiLock()
}

function mark(id: string, status: TransferStatus) {
  const i = transfers.value.findIndex((x) => x.id === id)
  if (i < 0) return
  const next = { ...transfers.value[i], status }
  transfers.value[i] = next
  recordInHistory(next)
  updateWifiLock()
}

function markAllSaving(status: TransferStatus) {
  for (const t of transfers.value) {
    if (t.status === STATUS_SAVING) mark(t.id, status)
  }
}

// Hold the Wi-Fi radio in high-perf mode only while transfers are in flight;
// otherwise Android downshifts it into power-save and caps throughput. Cached
// so the JS bridge is only crossed when the busy state actually changes.
let wifiLockHeld = false
function updateWifiLock() {
  if (!isAndroid()) return
  const busy = transfers.value.some((t) =>
    [TransferStatus.StatusActive, TransferStatus.StatusPaused, STATUS_SAVING].includes(t.status),
  )
  if (busy === wifiLockHeld) return
  wifiLockHeld = busy
  try {
    const wails = (window as any).wails
    if (busy) wails?.acquireTransferWifiLock?.()
    else wails?.releaseTransferWifiLock?.()
  } catch {
    // The radio simply keeps whatever power state it is already in.
  }
}

// The SAF copy never starts if the bridge is missing or throws, and the row
// would sit in "saving" forever. Fall back to completed: the file was received
// and is still in the app's staging folder.
function safCopyFailed(id: string, reason?: string) {
  const detail = reason ? ` (${reason})` : ''
  toast(`Could not save the file to your folder${detail}. It is still in the app staging folder.`, 'error')
  mark(id, TransferStatus.StatusCompleted)
}

function copyToSafFolder(p: TransferCompletePayload) {
  const wails = (window as any).wails
  if (typeof wails?.copyToFolder !== 'function') {
    safCopyFailed(p.id)
    return
  }
  try {
    wails.copyToFolder(
      JSON.stringify({
        uri: p.destinationUri,
        fileName: p.filename,
        sourcePath: p.filePath,
        transferId: p.id,
      }),
    )
  } catch (e: unknown) {
    safCopyFailed(p.id, e instanceof Error ? e.message : undefined)
  }
}

async function decline(transferId: string) {
  try {
    await FileTransferService.RejectReceive(transferId)
  } catch {
    toast('Could not decline the incoming transfer.', 'error')
  }
}

function bindListeners() {
  if (listenersBound) return
  listenersBound = true

  listen<TransferProgressPayload>('transfer-progress', (p) => {
    if (!p?.id) return
    upsert({
      id: p.id,
      filename: p.filename,
      size: p.size,
      transferred: p.transferred,
      percent: p.size ? Math.round((p.transferred * 100) / p.size) : 0,
      speed: p.speed,
      status: TransferStatus.StatusActive,
    })
  })

  listen<TransferCompletePayload>('transfer-complete', (p) => {
    if (!p?.id) return
    rememberIncomingPeer(p)
    const previous = transfers.value.find((t) => t.id === p.id)
    const size = p.size ?? previous?.size ?? 0
    // On Android the receiver stages files app-internal (scoped storage
    // blocks raw writes to shared storage). Move the finished file into the
    // SAF folder the user picked via the native bridge; the UI shows a
    // "Saving" phase fed by android:copyProgress until it finishes.
    const needsSAFCopy = isAndroid() && Boolean(p.destinationUri && p.filePath)
    upsert({
      id: p.id,
      filename: p.filename,
      status: needsSAFCopy ? STATUS_SAVING : TransferStatus.StatusCompleted,
      size,
      transferred: needsSAFCopy ? 0 : size,
      percent: needsSAFCopy ? 0 : 100,
      speed: 0,
      filePath: p.filePath || previous?.filePath,
      checksum: p.checksum,
      completedAt: new Date(),
    })
    if (needsSAFCopy) copyToSafFolder(p)
  })

  listen<TransferErrorPayload>('transfer-error', (p) => {
    if (!p?.id) return
    upsert({ id: p.id, filename: p.filename, status: TransferStatus.StatusFailed, error: p.error })
  })

  listen<TransferIdPayload>('transfer-paused', (p) => mark(p?.id, TransferStatus.StatusPaused))
  listen<TransferIdPayload>('transfer-resume', (p) => mark(p?.id, TransferStatus.StatusActive))
  listen<TransferIdPayload>('transfer-cancelled', (p) => mark(p?.id, TransferStatus.StatusCancelled))

  // Android SAF copy of a staged download into the chosen folder.
  listen<AndroidCopyProgressPayload>('android:copyProgress', (p) => {
    if (!p?.id) return
    upsert({
      id: p.id,
      status: STATUS_SAVING,
      size: p.size,
      transferred: p.transferred,
      percent: p.size ? Math.round((p.transferred * 100) / p.size) : 0,
      speed: 0,
    })
  })

  listen<AndroidCopyDonePayload>('android:copyDone', (p) => {
    if (p && p.ok === false) {
      const detail = p.error ? ` (${p.error})` : ''
      toast(`Could not save the file to your folder${detail}. It is still in the app staging folder.`, 'error')
      // A failed copy reports no id, so every row still saving has to be
      // resolved; the file was received either way.
      if (p.id) mark(p.id, TransferStatus.StatusCompleted)
      else markAllSaving(TransferStatus.StatusCompleted)
      return
    }
    if (p?.id) mark(p.id, TransferStatus.StatusCompleted)
  })

  listen<PrepareReceivePayload>('prepare-receive', (p) => {
    if (!p?.transferId) return
    rememberIncomingPeer(p)
    // On Android, receiving requires a SAF folder: without one the finished
    // file would be stranded in app-internal storage. Reject the transfer
    // and tell the user to set a download folder first.
    const { settings } = useSettings()
    if (isAndroid() && !settings.value.downloadDirUri) {
      toast('Set a download folder in Settings to receive files.', 'error')
      void decline(p.transferId)
      return
    }
    const files = p.files || []
    pendingReceive.value = {
      transferId: p.transferId,
      senderId: p.senderId || p.senderAddr || '',
      senderName: p.senderName || 'Light device',
      senderAddr: p.senderAddr || '',
      senderType: p.senderType || 'desktop',
      files,
      selected: files.map((f) => f.name),
    }
  })
}

export function useTransfers() {
  async function init() {
    if (inited || initing) return
    initing = true
    // Listeners go up before the history fetch so progress for a transfer that
    // starts during the load is never dropped.
    bindListeners()
    try {
      const rows = await TransferManager.GetHistory(HISTORY_LIMIT)
      const loaded = (rows || []).filter((t): t is Transfer => t != null)
      // Rows that finished while the fetch was in flight stay at the top.
      const live = history.value
      const liveIds = new Set(live.map((t) => t.id))
      history.value = [...live, ...loaded.filter((t) => !liveIds.has(t.id))].slice(0, HISTORY_LIMIT)
      inited = true
    } catch {
      toast('Could not load transfer history.', 'error')
    } finally {
      initing = false
    }
  }

  async function acceptReceive() {
    const pr = pendingReceive.value
    if (!pr) return
    try {
      await FileTransferService.AcceptReceive(pr.transferId, pr.selected)
      pendingReceive.value = null
    } catch {
      // Keep the request open so the decision can be retried.
      toast('Could not accept the files. Try again.', 'error')
    }
  }

  async function rejectReceive() {
    const pr = pendingReceive.value
    if (!pr) return
    pendingReceive.value = null
    try {
      await FileTransferService.RejectReceive(pr.transferId)
    } catch {
      // The request is dismissed locally either way; the sender times out.
      toast('Could not decline the incoming transfer.', 'error')
    }
  }

  async function cancel(id: string) {
    try {
      await FileTransferService.CancelTransfer(id)
    } catch {
      toast('Could not cancel the transfer.', 'error')
    }
  }

  async function pause(id: string) {
    try {
      await FileTransferService.PauseTransfer(id)
    } catch {
      toast('Could not pause the transfer.', 'error')
    }
  }

  async function resume(id: string) {
    try {
      await FileTransferService.ResumeTransfer(id)
    } catch {
      toast('Could not resume the transfer.', 'error')
    }
  }

  async function clearHistory() {
    try {
      await TransferManager.ClearHistory()
      history.value = []
    } catch {
      toast('Could not clear history.', 'error')
    }
  }

  // Merge terminal rows from the live store into history without duplicating
  // an id and without dropping rows loaded from GetHistory.
  function syncHistory() {
    const terminal = transfers.value.filter((t) => isTerminal(t.status))
    if (!terminal.length) return
    const ids = new Set(terminal.map((t) => t.id))
    const rest = history.value.filter((t) => !ids.has(t.id))
    history.value = [...terminal, ...rest].slice(0, HISTORY_LIMIT)
  }

  return {
    transfers,
    history,
    pendingReceive,
    lastIncomingPeer,
    init,
    acceptReceive,
    rejectReceive,
    cancel,
    pause,
    resume,
    clearHistory,
    syncHistory,
  }
}
