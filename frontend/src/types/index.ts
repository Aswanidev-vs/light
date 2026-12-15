import type { Device, Settings, Transfer, TransferStatus, Diagnostics } from '../../bindings/light/internal/light'

export type { Device, Settings, Transfer, Diagnostics }
// Re-exported as values so a component can build a Device or compare a status
// without reaching into the generated bindings.
export { DeviceType, TransferStatus } from '../../bindings/light/internal/light'

/**
 * Status a transfer row can show in the UI. The backend only knows the
 * TransferStatus values; `saving` is the Android-only phase while a received
 * file is copied out of app staging into the folder the user picked.
 */
export type UiTransferStatus = TransferStatus | 'saving'

export interface PendingFile {
  name: string
  size: number
  checksum: string
}

export interface PendingReceive {
  transferId: string
  senderId: string
  senderName: string
  senderAddr: string
  senderType: string
  files: PendingFile[]
  selected: string[]
}

/** Payload of the `transfer-progress` event. */
export interface TransferProgressPayload {
  id: string
  filename: string
  size: number
  transferred: number
  /** bytes per second */
  speed: number
}

/** Payload of the `transfer-complete` event. */
export interface TransferCompletePayload {
  id: string
  filename: string
  size: number
  filePath?: string
  checksum?: string
  /** Receiver-side download directory. */
  destination?: string
  /** Android SAF tree URI the file still has to be copied into. */
  destinationUri?: string
  senderId?: string
  senderAddr?: string
  senderName?: string
  senderType?: string
}

/** Payload of the `transfer-error` event. */
export interface TransferErrorPayload {
  id: string
  filename: string
  error: string
}

/** `transfer-paused`, `transfer-resume` and `transfer-cancelled` carry only the id. */
export interface TransferIdPayload {
  id: string
}

/** Payload of the `prepare-receive` event: an incoming batch awaiting a decision. */
export interface PrepareReceivePayload {
  transferId: string
  senderId?: string
  senderName?: string
  senderAddr?: string
  senderType?: string
  files?: PendingFile[]
}

/**
 * Payload of the `device-found` event. The backend emits its Device struct;
 * `lastSeen` arrives as an ISO string over the event transport rather than a
 * Date, so it has to be revived before it is stored as a Device.
 */
export interface DeviceFoundPayload {
  id: string
  name?: string
  type?: string
  address: string
  code?: string
  lastSeen?: Date | string
}

/** Payload of the `device-lost` event. */
export interface DeviceLostPayload {
  id: string
}

/** Payload of the Android bridge's `android:copyProgress` event. */
export interface AndroidCopyProgressPayload {
  id: string
  transferred: number
  size: number
}

/**
 * Payload of the Android bridge's `android:copyDone` event. A failed copy
 * reports no id, so the row is resolved from the transfers still saving.
 */
export interface AndroidCopyDonePayload {
  id?: string
  ok?: boolean
  error?: string
  fileName?: string
  deleted?: boolean
}
