<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icon from '../components/common/Icon.vue'
import HeroBanner from '../components/common/HeroBanner.vue'
import { MODULES } from '../modules/registry'
import { useLauncher } from '../composables/useLauncher'
import { useLocalStore } from '../composables/useLocalStore'
import { useSettings } from '../composables/useSettings'

const route = useRoute()
const router = useRouter()
const { favouriteModules, recentModules, reminders, isFavourite, toggleFavourite, recordRecent } = useLauncher()
const { settings } = useSettings()

const goals = useLocalStore<any[]>('light:goals:items', [])
const monitoring = useLocalStore<any[]>('light:monitoring:items', [])

const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
watch(() => route.query.q, (q) => { if (typeof q === 'string') query.value = q })

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
})

const name = computed(() => settings.value.deviceName || 'there')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return MODULES
  return MODULES.filter((m) => [m.name, m.description, ...m.keywords].join(' ').toLowerCase().includes(q))
})

const toolCount = computed(() => recentModules.value.length)
const activeGoals = computed(() => goals.value.length)
const goalProgress = computed(() => {
  if (!goals.value.length) return 0
  const sum = goals.value.reduce((n: number, g: any) => n + (g.progress || 0) / (g.target || 1), 0)
  return Math.round((sum / goals.value.length) * 100)
})
const upcoming = computed(() => [
  ...reminders.value.filter((r: any) => !r.done).map((r: any) => ({ title: r.title, due: r.due })),
  ...monitoring.value.filter((m: any) => m.due).map((m: any) => ({ title: m.name, due: m.due })),
].sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3))

function openModule(id: string, routePath: string) {
  recordRecent(id)
  router.push(routePath)
}
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-medium text-content sm:text-title">{{ greeting }},</h1>
        <p class="text-2xl font-medium text-content sm:text-title">{{ name }}</p>
        <p class="meta mt-1">A little world of useful tools.</p>
      </div>

      <HeroBanner>
        <div class="absolute inset-0 bg-gradient-to-t from-[#100c09]/80 via-transparent to-transparent"></div>
      </HeroBanner>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div class="card flex items-center justify-between gap-3 p-4">
          <div>
            <p class="meta">Tools Used This Month</p>
            <p class="num mt-1 text-2xl text-content">{{ toolCount }}</p>
          </div>
          <div class="flex h-10 items-end gap-1" aria-hidden="true">
            <span
              v-for="i in 7"
              :key="i"
              class="w-1.5 rounded-sm bg-accent"
              :style="{ height: 8 + Math.min(i, toolCount) * 4 + 'px', opacity: 0.35 + (i / 7) * 0.55 }"
            />
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center gap-2 text-content-muted">
            <Icon name="target" :size="16" class="text-accent" />
            <p class="meta">Your Goals</p>
          </div>
          <p class="num mt-1 text-2xl text-content">{{ activeGoals }} <span class="text-sm text-content-muted">Active</span></p>
          <div class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div class="h-full origin-left rounded-full bg-accent transition-[transform] duration-base ease-base" :style="{ transform: `scaleX(${goalProgress / 100})` }" />
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Icon name="bell" :size="16" class="text-accent" />
              <p class="meta">Upcoming</p>
            </div>
            <button type="button" class="btn btn-quiet min-h-8 px-2 text-meta" @click="router.push('/monitoring')">View all →</button>
          </div>
          <p class="num mt-1 text-2xl text-content">{{ upcoming.length }} <span class="text-sm text-content-muted">Items</span></p>
        </div>
      </div>

      <section class="flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <h2 class="section-title">Explore Utilities</h2>
          <button type="button" class="btn btn-quiet min-h-8 px-2 text-meta" @click="query = ''">View all →</button>
        </div>

        <form class="card flex items-center gap-2 px-3 py-2 md:hidden" @submit.prevent>
          <Icon name="search" :size="16" class="text-content-faint" />
          <input v-model="query" type="search" class="min-h-10 flex-1 bg-transparent text-sm text-content placeholder:text-content-faint focus:outline-none" placeholder="Search for tools…" />
        </form>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <button
            v-for="m in filtered"
            :key="m.id"
            type="button"
            class="card flex min-h-32 flex-col items-center justify-center gap-2 p-4 text-center transition-colors duration-fast ease-base hover:bg-surface-2"
            :class="m.route === '/sharing' ? 'border-accent/60' : ''"
            @click="openModule(m.id, m.route)"
          >
            <span class="grid h-12 w-12 place-items-center rounded-xl bg-surface-2 text-accent" :class="m.route === '/sharing' ? 'relative' : ''">
              <Icon :name="m.icon as any" :size="22" />
              <span v-if="m.route === '/sharing'" class="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent" />
            </span>
            <span class="text-sm font-medium text-content">{{ m.name }}</span>
            <span class="meta">{{ m.description }}</span>
          </button>
        </div>
        <p v-if="!filtered.length" class="meta">No utilities match your search.</p>
      </section>

      <section class="card flex flex-wrap items-center gap-4 p-5">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-ink">
          <Icon name="send" :size="22" />
        </span>
        <div class="min-w-0 flex-1">
          <h2 class="section-title">Lightning Fast Sharing</h2>
          <p class="meta mt-0.5">Send files, text and more across your devices in seconds.</p>
        </div>
        <button type="button" class="btn btn-primary text-sm" @click="openModule('sharing', '/send')">
          Share now
          <Icon name="arrow-right" :size="16" />
        </button>
      </section>

      <section v-if="upcoming.length" class="flex flex-col gap-2">
        <h2 class="section-title">Upcoming</h2>
        <ul class="flex flex-col gap-2">
          <li v-for="(u, i) in upcoming" :key="i" class="card flex items-center gap-3 p-3">
            <Icon name="clock" :size="16" class="text-accent" />
            <span class="min-w-0 flex-1 truncate text-sm text-content">{{ u.title }}</span>
            <span class="meta num">{{ u.due }}</span>
          </li>
        </ul>
      </section>

      <section v-if="favouriteModules.length" class="flex flex-col gap-2">
        <h2 class="section-title">Favourites</h2>
        <div class="flex flex-wrap gap-2">
          <button v-for="m in favouriteModules" :key="m.id" type="button" class="btn btn-secondary text-sm" @click="openModule(m.id, m.route)">
            <Icon :name="m.icon as any" :size="16" />
            {{ m.name }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
