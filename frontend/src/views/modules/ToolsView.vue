<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import Icon from '../../components/common/Icon.vue'
import { useLocalStore } from '../../composables/useLocalStore'

// Length converter
const meters = ref<number | null>(null)
const feet = computed(() => (meters.value == null ? null : meters.value * 3.28084))

// Password generator
const pwLength = ref(16)
const password = ref('')
function genPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%'
  let out = ''
  for (let i = 0; i < pwLength.value; i++) out += chars[Math.floor(Math.random() * chars.length)]
  password.value = out
}

// Countdown timer
const timerMinutes = ref(5)
const secondsLeft = ref(0)
let interval: ReturnType<typeof setInterval> | null = null

function startTimer() {
  if (interval) return
  secondsLeft.value = Math.max(1, timerMinutes.value) * 60
  interval = setInterval(() => {
    secondsLeft.value--
    if (secondsLeft.value <= 0) stopTimer()
  }, 1000)
}

function stopTimer() {
  if (interval) clearInterval(interval)
  interval = null
}

const timerLabel = computed(() => {
  const s = secondsLeft.value
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
})

onBeforeUnmount(stopTimer)

// Quick notes
const notes = useLocalStore<{ id: string; text: string }[]>('light:tools:notes', [])
const draft = ref('')
function addNote() {
  const t = draft.value.trim()
  if (!t) return
  notes.value.unshift({ id: crypto.randomUUID(), text: t })
  draft.value = ''
}
function removeNote(id: string) {
  notes.value = notes.value.filter((n) => n.id !== id)
}
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <div>
          <h1 class="page-title">Tools</h1>
          <p class="meta mt-1">Everyday utilities, nothing extra.</p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section class="card p-4">
          <div class="mb-3 flex items-center gap-2">
            <Icon name="clock" :size="18" class="text-accent" />
            <h2 class="section-title">Timer</h2>
          </div>
          <div class="flex items-center gap-2">
            <input v-model.number="timerMinutes" type="number" min="1" max="180" class="field-input num w-24" aria-label="Minutes" />
            <button v-if="!interval" type="button" class="btn btn-primary text-sm" @click="startTimer">Start</button>
            <button v-else type="button" class="btn btn-secondary text-sm" @click="stopTimer">Stop</button>
          </div>
          <p v-if="secondsLeft > 0 || interval" class="num mt-3 text-3xl text-content">{{ timerLabel }}</p>
        </section>

        <section class="card p-4">
          <div class="mb-3 flex items-center gap-2">
            <Icon name="wrench" :size="18" class="text-accent" />
            <h2 class="section-title">Length</h2>
          </div>
          <input v-model.number="meters" type="number" class="field-input num" placeholder="Meters" />
          <p class="meta num mt-2">{{ feet == null ? '—' : feet.toFixed(3) + ' ft' }}</p>
        </section>

        <section class="card p-4">
          <div class="mb-3 flex items-center gap-2">
            <Icon name="settings" :size="18" class="text-accent" />
            <h2 class="section-title">Password generator</h2>
          </div>
          <div class="flex items-center gap-2">
            <input v-model.number="pwLength" type="number" min="4" max="64" class="field-input num w-24" />
            <button type="button" class="btn btn-primary text-sm" @click="genPassword">Generate</button>
          </div>
          <p class="meta num mt-2 break-all">{{ password || '—' }}</p>
        </section>

        <section class="card p-4">
          <div class="mb-3 flex items-center gap-2">
            <Icon name="file" :size="18" class="text-accent" />
            <h2 class="section-title">Quick notes</h2>
          </div>
          <form class="flex gap-2" @submit.prevent="addNote">
            <input v-model="draft" class="field-input min-w-0 flex-1" placeholder="Jot something down…" />
            <button type="submit" class="btn btn-primary shrink-0 text-sm">Add</button>
          </form>
          <ul v-if="notes.length" class="mt-3 flex flex-col gap-2">
            <li v-for="n in notes" :key="n.id" class="flex items-center gap-2 rounded-md bg-surface-0 p-2">
              <span class="min-w-0 flex-1 break-words text-sm text-content">{{ n.text }}</span>
              <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="removeNote(n.id)">
                <Icon name="close" :size="16" />
              </button>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>
