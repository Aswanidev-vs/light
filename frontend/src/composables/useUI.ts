import { ref } from 'vue'

export type ToastKind = 'info' | 'success' | 'error' | 'warning'

export interface ToastItem {
  id: number
  msg: string
  type: ToastKind
}

const TOAST_MS = 3500

const showPair = ref(false)
const toasts = ref<ToastItem[]>([])
let counter = 0

function toast(msg: string, type: ToastKind = 'info') {
  const id = ++counter
  toasts.value.push({ id, msg, type })
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }, TOAST_MS)
}

export function useUI() {
  return { showPair, toasts, toast }
}
