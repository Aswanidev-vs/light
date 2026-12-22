<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import Icon from '../components/common/Icon.vue'
import { MODULES } from '../modules/registry'
import { useLauncher } from '../composables/useLauncher'

const router = useRouter()
const { favouriteModules, recentModules, reminders, isFavourite, toggleFavourite, recordRecent, addReminder, toggleReminder, removeReminder } = useLauncher()

const query = ref('')
const reminderTitle = ref('')
const reminderDue = ref('')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return MODULES
  return MODULES.filter((m) =>
    [m.name, m.description, ...m.keywords].join(' ').toLowerCase().includes(q),
  )
})

function openModule(id: string, route: string) {
  recordRecent(id)
  router.push(route)
}

function submitReminder() {
  const title = reminderTitle.value.trim()
  if (!title) return
  addReminder(title, reminderDue.value || new Date().toISOString().slice(0, 10))
  reminderTitle.value = ''
  reminderDue.value = ''
}
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <div>
        <h1 class="page-title">Light</h1>
        <p class="meta mt-1">Everything in one place.</p>
      </div>

      <div class="card flex items-center gap-2 px-3 py-2">
        <Icon name="search" :size="18" class="text-content-faint" />
        <input
          v-model="query"
          type="search"
          class="min-h-11 flex-1 bg-transparent text-sm text-content placeholder:text-content-faint focus:outline-none"
          placeholder="Search modules and tools"
          aria-label="Search modules and tools"
        />
      </div>

      <section v-if="recentModules.length" class="flex flex-col gap-3">
        <h2 class="section-title">Recently used</h2>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          <button
            v-for="m in recentModules"
            :key="m.id"
            type="button"
            class="card flex items-center gap-3 p-3 text-left transition-colors duration-fast ease-base hover:bg-surface-2"
            @click="openModule(m.id, m.route)"
          >
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
              <Icon :name="m.icon as any" :size="18" />
            </span>
            <span class="min-w-0 truncate text-sm font-medium text-content">{{ m.name }}</span>
          </button>
        </div>
      </section>

      <section v-if="favouriteModules.length" class="flex flex-col gap-3">
        <h2 class="section-title">Favourites</h2>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          <button
            v-for="m in favouriteModules"
            :key="m.id"
            type="button"
            class="card flex items-center gap-3 p-3 text-left transition-colors duration-fast ease-base hover:bg-surface-2"
            @click="openModule(m.id, m.route)"
          >
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-accent/12 text-accent">
              <Icon :name="m.icon as any" :size="18" />
            </span>
            <span class="min-w-0 truncate text-sm font-medium text-content">{{ m.name }}</span>
          </button>
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="section-title">Modules</h2>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="m in filtered"
            :key="m.id"
            class="card flex flex-col gap-3 p-4 transition-colors duration-fast ease-base hover:bg-surface-2"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex min-w-0 items-center gap-3">
                <span class="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
                  <Icon :name="m.icon as any" :size="20" />
                </span>
                <div class="min-w-0">
                  <h3 class="truncate text-sm font-medium text-content">{{ m.name }}</h3>
                  <p class="meta mt-0.5 line-clamp-2">{{ m.description }}</p>
                </div>
              </div>
              <button
                type="button"
                class="btn btn-quiet min-h-9 min-w-9 px-0"
                :aria-pressed="isFavourite(m.id)"
                :aria-label="isFavourite(m.id) ? 'Remove from favourites' : 'Add to favourites'"
                @click="toggleFavourite(m.id)"
              >
                <Icon name="check" :size="16" :class="isFavourite(m.id) ? 'text-accent' : 'text-content-faint'" />
              </button>
            </div>
            <button type="button" class="btn btn-secondary mt-auto text-sm" @click="openModule(m.id, m.route)">
              Open
            </button>
          </article>
        </div>
        <p v-if="!filtered.length" class="meta">No modules match your search.</p>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="section-title">Reminders</h2>
        <form class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end" @submit.prevent="submitReminder">
          <div class="flex-1">
            <label class="field-label" for="reminder-title">New reminder</label>
            <input id="reminder-title" v-model="reminderTitle" class="field-input" placeholder="Pay rent, renew subscription…" />
          </div>
          <div class="sm:w-40">
            <label class="field-label" for="reminder-due">Due</label>
            <input id="reminder-due" v-model="reminderDue" type="date" class="field-input" />
          </div>
          <button type="submit" class="btn btn-primary text-sm">Add</button>
        </form>
        <ul v-if="reminders.length" class="flex flex-col gap-2">
          <li
            v-for="r in reminders"
            :key="r.id"
            class="card flex items-center gap-3 p-3"
          >
            <button
              type="button"
              class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted"
              :aria-pressed="r.done"
              @click="toggleReminder(r.id)"
            >
              <Icon name="check" :size="16" :class="r.done ? 'text-ok' : 'text-content-faint'" />
            </button>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm text-content" :class="r.done ? 'line-through text-content-faint' : ''">{{ r.title }}</p>
              <p class="meta num">{{ r.due }}</p>
            </div>
            <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove reminder" @click="removeReminder(r.id)">
              <Icon name="close" :size="16" />
            </button>
          </li>
        </ul>
        <p v-else class="meta">No reminders yet. Add one above.</p>
      </section>
    </div>
  </div>
</template>
