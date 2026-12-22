<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import Icon from '../common/Icon.vue'
import type { IconName } from '../common/Icon.vue'
import StatusDot from '../common/StatusDot.vue'
import { useDiscovery } from '../../composables/useDiscovery'
import { useUI } from '../../composables/useUI'

const { count } = useDiscovery()
const { showPair } = useUI()
const router = useRouter()
const search = ref('')
const searchInput = ref<HTMLInputElement | null>(null)

const nav: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/finance', label: 'Finance', icon: 'wallet' },
  { to: '/goals', label: 'Goals', icon: 'target' },
  { to: '/monitoring', label: 'Monitoring', icon: 'activity' },
  { to: '/assets', label: 'Assets', icon: 'box' },
  { to: '/lifestyle', label: 'Lifestyle', icon: 'home' },
  { to: '/developer', label: 'Developer', icon: 'code' },
  { to: '/tools', label: 'Tools', icon: 'wrench' },
  { to: '/documents', label: 'Documents', icon: 'folder' },
  { to: '/send', label: 'Sharing', icon: 'send' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
  { to: '/overview', label: 'About', icon: 'info' },
]

const mobileNav: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/tools', label: 'Tools', icon: 'wrench' },
  { to: '/send', label: 'Share', icon: 'send' },
  { to: '/settings', label: 'More', icon: 'settings' },
]

function onKey(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchInput.value?.focus()
  }
}

function onSearch() {
  const q = search.value.trim()
  router.push(q ? { path: '/', query: { q } } : '/')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="app-shell flex min-h-0 flex-col md:flex-row">
    <aside class="hidden w-[72px] shrink-0 flex-col border-r border-line bg-surface-0 md:flex lg:w-62">
      <div class="drag-region flex min-h-20 items-center justify-center px-3 lg:justify-start lg:px-5">
        <div class="brand-lockup">
          <img src="/logo.png" alt="" class="brand-logo" />
          <span class="hidden text-base font-semibold leading-none text-content lg:inline">Light</span>
        </div>
      </div>

      <nav class="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pt-2 lg:px-3">
        <RouterLink
          v-for="n in nav"
          :key="n.to"
          :to="n.to"
          :title="n.label"
          class="nav-item justify-center lg:justify-start"
          active-class="nav-item--active"
        >
          <Icon :name="n.icon" :size="18" />
          <span class="hidden lg:inline">{{ n.label }}</span>
        </RouterLink>
      </nav>

      <div class="border-t border-line p-3">
        <button class="btn-quiet w-full justify-center lg:justify-start" @click="showPair = true">
          <Icon name="qrcode" :size="18" />
          <span class="hidden lg:inline">Pair device</span>
        </button>
        <div class="mt-3 hidden items-center gap-2 px-2 text-meta text-content-faint lg:flex">
          <StatusDot :status="count ? 'online' : 'offline'" />
          <span class="truncate"><span class="num">{{ count }}</span> nearby</span>
        </div>
      </div>
    </aside>

    <div class="flex min-h-0 min-w-0 flex-1 flex-col">
      <!-- Top bar -->
      <header class="drag-region flex min-h-14 shrink-0 items-center gap-3 border-b border-line bg-surface-0 px-4 pb-2 md:px-6 md:pb-0">
        <div class="brand-lockup md:hidden">
          <img src="/logo.png" alt="" class="brand-logo h-7 w-7" />
          <span class="text-base font-semibold leading-none text-content">Light</span>
        </div>

        <form class="no-drag relative hidden max-w-lg flex-1 md:block" @submit.prevent="onSearch">
          <Icon name="search" :size="16" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-content-faint" />
          <input
            ref="searchInput"
            v-model="search"
            type="search"
            class="field-input min-h-10 pl-9 pr-16"
            placeholder="Search for tools… (e.g. QR, calculator, tracker)"
            aria-label="Search for tools"
          />
          <kbd class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-sm border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] text-content-faint">Ctrl + K</kbd>
        </form>

        <button
          class="no-drag ml-auto grid h-10 w-10 place-items-center rounded-md text-content-muted md:hidden"
          aria-label="Search"
          @click="router.push('/')"
        >
          <Icon name="search" :size="18" />
        </button>

        <button
          class="no-drag grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-[#c46325] text-sm font-semibold text-accent-ink"
          title="Local profile"
          @click="showPair = true"
        >
          L
        </button>
      </header>

      <main class="min-h-0 flex-1 overflow-hidden">
        <slot />
      </main>
    </div>

    <nav class="mobile-nav grid grid-cols-4 border-t border-line bg-surface-0 md:hidden">
      <RouterLink
        v-for="n in mobileNav"
        :key="n.to"
        :to="n.to"
        class="nav-item-mobile"
        active-class="nav-item-mobile--active"
      >
        <Icon :name="n.icon" :size="18" />
        <span class="truncate">{{ n.label }}</span>
      </RouterLink>
    </nav>
  </div>
</template>
