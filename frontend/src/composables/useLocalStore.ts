import { ref, watch } from 'vue'

export function useLocalStore<T>(key: string, initial: T) {
  const stored = (() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })()
  const state = ref<T>(stored)
  watch(
    state,
    (v) => {
      try {
        localStorage.setItem(key, JSON.stringify(v))
      } catch {
        // Ignore quota errors; the in-memory state still works.
      }
    },
    { deep: true },
  )
  return state
}
