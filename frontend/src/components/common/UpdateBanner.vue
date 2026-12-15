<script setup lang="ts">
import { computed } from 'vue'
import Icon from './Icon.vue'
import type { IconName } from './Icon.vue'
import { useUpdater } from '../../composables/useUpdater'
import { formatBytes } from '../../lib/format'

const { info, phase, error, progress, updateAvailable, install, restart, openRelease, dismiss } = useUpdater()

const visible = computed(
  () =>
    updateAvailable.value ||
    phase.value === 'downloading' ||
    phase.value === 'verifying' ||
    phase.value === 'installing' ||
    phase.value === 'ready' ||
    (phase.value === 'error' && Boolean(info.value?.available)),
)

const title = computed(() => (info.value?.version ? `Light ${info.value.version}` : 'Light update'))

const mark = computed<IconName>(() => (phase.value === 'error' ? 'warning' : phase.value === 'ready' ? 'check' : 'download'))

const ratio = computed(() => {
  const { written, total } = progress.value
  if (!total) return 0
  return Math.min(1, Math.max(0, written / total))
})

function progressPercent() {
  return Math.round(ratio.value * 100)
}

function phaseLabel() {
  if (phase.value === 'downloading') return `Downloading update · ${progressPercent()}%`
  if (phase.value === 'verifying') return 'Verifying download'
  if (phase.value === 'installing') return 'Preparing to restart'
  if (phase.value === 'ready') return 'Ready to apply on restart'
  if (phase.value === 'error') return error.value
  return info.value?.canInstall ? 'A newer version is ready to install' : 'A newer release is available'
}
</script>

<template>
  <Transition name="banner">
    <section
      v-if="visible"
      class="fixed right-[max(1rem,var(--app-inset-right))] top-[max(1rem,var(--app-inset-top))] z-[900] w-96 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface-1 p-4 shadow-2xl"
      aria-live="polite"
    >
      <div class="flex items-start gap-3">
        <div class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-surface-2 text-content-muted">
          <Icon :name="mark" :size="18" />
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-start justify-between gap-3">
            <h2 class="min-w-0 truncate text-sm font-medium text-content">{{ title }}</h2>
            <button
              class="-mr-2 -mt-2 grid h-9 w-9 shrink-0 place-items-center rounded-md text-content-muted transition-colors duration-fast ease-base hover:bg-surface-2 hover:text-content"
              aria-label="Dismiss update"
              @click="dismiss"
            >
              <Icon name="close" :size="16" />
            </button>
          </div>

          <p class="mt-1 text-meta text-content-muted">{{ phaseLabel() }}</p>

          <div v-if="phase === 'downloading'" class="mt-3 h-1 overflow-hidden rounded-full bg-surface-3">
            <div
              class="h-full origin-left rounded-full bg-accent motion-safe:transition-transform motion-safe:duration-base motion-safe:ease-base"
              :style="{ transform: `scaleX(${ratio})` }"
            />
          </div>

          <div v-if="phase === 'error'" class="mt-3 flex flex-wrap items-center gap-2">
            <button v-if="info?.canInstall" class="btn-primary min-h-9 px-3" @click="install">Try again</button>
            <button class="btn-secondary min-h-9 px-3" @click="openRelease">View release</button>
          </div>

          <div v-else-if="phase === 'ready'" class="mt-3 flex flex-wrap items-center gap-2">
            <button class="btn-primary min-h-9 px-3" @click="restart">
              <Icon name="refresh" :size="16" />
              Restart to apply
            </button>
            <button class="btn-secondary min-h-9 px-3" @click="openRelease">View release</button>
          </div>

          <div
            v-else-if="phase !== 'downloading' && phase !== 'verifying' && phase !== 'installing'"
            class="mt-3 flex flex-wrap items-center gap-2"
          >
            <button v-if="info?.canInstall" class="btn-primary min-h-9 px-3" @click="install">
              <Icon name="download" :size="16" />
              Update now
            </button>
            <button class="btn-secondary min-h-9 px-3" @click="openRelease">
              <Icon name="link" :size="16" />
              View release
            </button>
          </div>

          <p v-if="info?.artifactSize" class="mt-2 text-meta text-content-faint">
            <span class="num">{{ formatBytes(info.artifactSize) }}</span> download · verified before install
          </p>
        </div>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.banner-enter-active,
.banner-leave-active {
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

.banner-enter-from,
.banner-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* Same effect as motion-reduce:transition-none, at the specificity the scoped
   transition classes need. */
@media (prefers-reduced-motion: reduce) {
  .banner-enter-active,
  .banner-leave-active {
    transition: none;
  }
}
</style>
