<script setup lang="ts">
import { RouterLink } from 'vue-router'
import Icon from '../common/Icon.vue'
import type { IconName } from '../common/Icon.vue'
import StatusDot from '../common/StatusDot.vue'
import { useDiscovery } from '../../composables/useDiscovery'
import { useUI } from '../../composables/useUI'

const { count } = useDiscovery()
const { showPair } = useUI()

const nav: { to: string; label: string; icon: IconName }[] = [
  { to: '/send', label: 'Send', icon: 'send' },
  { to: '/receive', label: 'Receive', icon: 'receive' },
  { to: '/history', label: 'History', icon: 'history' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
]
</script>

<template>
  <div class="app-shell flex min-h-0 flex-col md:flex-row">
    <!-- Tablet rail / desktop sidebar -->
    <aside class="hidden w-[72px] shrink-0 flex-col border-r border-line bg-surface-0 md:flex lg:w-62">
      <div class="drag-region flex min-h-20 items-center justify-center px-3 lg:justify-start lg:px-5">
        <div class="brand-lockup">
          <img src="/logo.png" alt="" class="brand-logo" />
          <div class="hidden min-w-0 lg:block">
            <div class="text-base font-semibold leading-none text-content">Light</div>
            <div class="mt-1 text-meta text-content-muted">Local transfer</div>
          </div>
        </div>
      </div>

      <nav class="flex flex-col gap-1 px-2 pt-4 lg:px-3">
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

      <div class="mt-auto border-t border-line p-3">
        <button class="btn-quiet w-full justify-center lg:justify-start" @click="showPair = true">
          <Icon name="qrcode" :size="18" />
          <span class="hidden lg:inline">Pair device</span>
        </button>
        <div class="mt-3 hidden items-center gap-2 px-2 text-meta text-content-faint lg:flex">
          <StatusDot :status="count ? 'online' : 'offline'" />
          <span class="truncate"><span class="num">{{ count }}</span> {{ count === 1 ? 'device' : 'devices' }} nearby</span>
        </div>
      </div>
    </aside>

    <!-- Mobile header -->
    <header
      class="mobile-header drag-region flex min-h-14 items-center justify-between border-b border-line bg-surface-0 px-4 pb-2 md:hidden"
    >
      <div class="brand-lockup">
        <img src="/logo.png" alt="" class="brand-logo h-7 w-7" />
        <span class="text-base font-semibold leading-none text-content">Light</span>
      </div>
      <button
        class="no-drag grid h-11 w-11 place-items-center rounded-md text-content-muted transition-colors duration-fast ease-base hover:bg-surface-2 hover:text-content"
        aria-label="Pair device"
        @click="showPair = true"
      >
        <Icon name="qrcode" :size="20" />
      </button>
    </header>

    <!-- Content -->
    <main class="min-h-0 flex-1 overflow-hidden">
      <slot />
    </main>

    <!-- Mobile bottom nav -->
    <nav class="mobile-nav grid grid-cols-4 border-t border-line bg-surface-0 md:hidden">
      <RouterLink
        v-for="n in nav"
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
