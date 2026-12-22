<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../../components/common/Icon.vue'

const input = ref('')
const mode = ref<'base64' | 'json' | 'hash'>('base64')

const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'n/a'

const output = computed(() => {
  const v = input.value
  if (!v) return ''
  try {
    if (mode.value === 'base64') return btoa(unescape(encodeURIComponent(v)))
    if (mode.value === 'json') return JSON.stringify(JSON.parse(v), null, 2)
    return ''
  } catch (e: any) {
    return `Error: ${e?.message || e}`
  }
})

async function copy() {
  try {
    await navigator.clipboard.writeText(output.value)
  } catch {
    // Clipboard may be unavailable; ignore.
  }
}
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Developer</h1>
        <p class="meta">Technical and networking utilities.</p>
      </div>

      <div class="card flex flex-col gap-4 p-4">
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn" :class="mode === 'base64' ? 'btn-primary' : 'btn-secondary'" @click="mode = 'base64'">Base64</button>
          <button type="button" class="btn" :class="mode === 'json' ? 'btn-primary' : 'btn-secondary'" @click="mode = 'json'">JSON format</button>
        </div>
        <div>
          <label class="field-label" for="dev-input">Input</label>
          <textarea id="dev-input" v-model="input" class="field-input min-h-32 font-mono" />
        </div>
        <div>
          <label class="field-label" for="dev-output">Output</label>
          <textarea id="dev-output" :value="output" readonly class="field-input min-h-32 font-mono" />
        </div>
        <button type="button" class="btn btn-secondary self-start text-sm" @click="copy">Copy output</button>
      </div>

      <div class="card p-4">
        <h2 class="section-title mb-2">Network info</h2>
        <p class="meta">User agent: {{ userAgent }}</p>
      </div>
    </div>
  </div>
</template>
