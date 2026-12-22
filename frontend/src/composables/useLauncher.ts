import { computed } from 'vue'
import { useLocalStore } from './useLocalStore'
import { MODULES } from '../modules/registry'

const FAV_KEY = 'light:launcher:favourites'
const RECENT_KEY = 'light:launcher:recent'
const REMINDERS_KEY = 'light:launcher:reminders'

export interface Reminder {
  id: string
  title: string
  due: string
  done: boolean
}

export function useLauncher() {
  const favourites = useLocalStore<string[]>(FAV_KEY, [])
  const recent = useLocalStore<string[]>(RECENT_KEY, [])
  const reminders = useLocalStore<Reminder[]>(REMINDERS_KEY, [])

  const moduleById = computed(() => Object.fromEntries(MODULES.map((m) => [m.id, m])))

  function toggleFavourite(id: string) {
    const i = favourites.value.indexOf(id)
    if (i >= 0) favourites.value.splice(i, 1)
    else favourites.value.push(id)
  }

  function isFavourite(id: string) {
    return favourites.value.includes(id)
  }

  function recordRecent(id: string) {
    const next = [id, ...recent.value.filter((x) => x !== id)]
    recent.value = next.slice(0, 8)
  }

  function addReminder(title: string, due: string) {
    reminders.value.unshift({ id: crypto.randomUUID(), title, due, done: false })
  }

  function toggleReminder(id: string) {
    const r = reminders.value.find((x) => x.id === id)
    if (r) r.done = !r.done
  }

  function removeReminder(id: string) {
    reminders.value = reminders.value.filter((x) => x.id !== id)
  }

  const favouriteModules = computed(() => favourites.value.map((id) => moduleById.value[id]).filter(Boolean))
  const recentModules = computed(() => recent.value.map((id) => moduleById.value[id]).filter(Boolean))

  return {
    favourites,
    recent,
    reminders,
    moduleById,
    toggleFavourite,
    isFavourite,
    recordRecent,
    addReminder,
    toggleReminder,
    removeReminder,
    favouriteModules,
    recentModules,
  }
}
