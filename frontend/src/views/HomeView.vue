<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icon from '../components/common/Icon.vue'
import { MODULES } from '../modules/registry'
import { useLauncher } from '../composables/useLauncher'

const route = useRoute()
const router = useRouter()
const { favouriteModules, recentModules, recordRecent } = useLauncher()

const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
watch(() => route.query.q, (q) => { if (typeof q === 'string') query.value = q })

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return MODULES
  return MODULES.filter((m) => [m.name, m.description, ...m.keywords].join(' ').toLowerCase().includes(q))
})

function openModule(id: string, routePath: string) {
  recordRecent(id)
  router.push(routePath)
}
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-medium text-content sm:text-title">Everything in one place.</h1>
        <p class="meta mt-1">Private file sharing and money tracking on your own devices.</p>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          v-for="(m, i) in filtered"
          :key="m.id"
          type="button"
          class="card flex min-h-32 flex-col items-center justify-center gap-2 p-6 text-center transition-colors duration-fast ease-base hover:bg-surface-2 motion-safe:animate-rise"
          :class="m.route === '/sharing' ? 'border-accent/60' : ''"
          :style="{ animationDelay: (i * 60) + 'ms' }"
          @click="openModule(m.id, m.route)"
        >
          <span class="grid h-12 w-12 place-items-center rounded-xl bg-surface-2 text-accent">
            <Icon :name="m.icon as any" :size="24" />
          </span>
          <span class="text-base font-medium text-content">{{ m.name }}</span>
          <span class="meta">{{ m.description }}</span>
        </button>
      </div>

      <section class="card flex flex-col items-start gap-4 p-5 motion-safe:animate-rise sm:flex-row sm:items-center" style="animation-delay: 120ms">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-ink">
          <Icon name="send" :size="22" />
        </span>
        <div class="min-w-0 flex-1">
          <h2 class="section-title">Lightning Fast Sharing</h2>
          <p class="meta mt-0.5">Send files, text and more across your devices in seconds.</p>
        </div>
        <button type="button" class="btn btn-primary w-full text-sm sm:w-auto" @click="openModule('sharing', '/send')">
          Share now
          <Icon name="arrow-right" :size="16" />
        </button>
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
