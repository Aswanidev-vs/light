<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../../components/common/Icon.vue'

// Length converter
const meters = ref<number | null>(null)
const feet = computed(() => (meters.value == null ? null : meters.value * 3.28084))

// Temperature
const celsius = ref<number | null>(null)
const fahrenheit = computed(() => (celsius.value == null ? null : celsius.value * 9 / 5 + 32))

// Password generator
const pwLength = ref(16)
const password = ref('')
function genPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%'
  let out = ''
  for (let i = 0; i < pwLength.value; i++) out += chars[Math.floor(Math.random() * chars.length)]
  password.value = out
}

// UUID
const uuid = ref('')
function genUuid() {
  uuid.value = crypto.randomUUID()
}

// BMI
const weight = ref<number | null>(null)
const height = ref<number | null>(null)
const bmi = computed(() => {
  if (!weight.value || !height.value) return null
  const h = height.value / 100
  return weight.value / (h * h)
})
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Tools</h1>
        <p class="meta">Converters, calculators, generators and miscellaneous utilities.</p>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section class="card p-4">
          <h2 class="section-title mb-3">Length</h2>
          <div class="flex flex-col gap-2">
            <input v-model.number="meters" type="number" class="field-input num" placeholder="Meters" />
            <p class="meta num">{{ feet == null ? '—' : feet.toFixed(3) + ' ft' }}</p>
          </div>
        </section>

        <section class="card p-4">
          <h2 class="section-title mb-3">Temperature</h2>
          <div class="flex flex-col gap-2">
            <input v-model.number="celsius" type="number" class="field-input num" placeholder="Celsius" />
            <p class="meta num">{{ fahrenheit == null ? '—' : fahrenheit.toFixed(2) + ' °F' }}</p>
          </div>
        </section>

        <section class="card p-4">
          <h2 class="section-title mb-3">Password generator</h2>
          <div class="flex items-center gap-2">
            <input v-model.number="pwLength" type="number" min="4" max="64" class="field-input num w-24" />
            <button type="button" class="btn btn-primary text-sm" @click="genPassword">Generate</button>
          </div>
          <p class="meta num mt-2 break-all">{{ password || '—' }}</p>
        </section>

        <section class="card p-4">
          <h2 class="section-title mb-3">UUID</h2>
          <button type="button" class="btn btn-primary text-sm" @click="genUuid">Generate UUID</button>
          <p class="meta num mt-2 break-all">{{ uuid || '—' }}</p>
        </section>

        <section class="card p-4">
          <h2 class="section-title mb-3">BMI calculator</h2>
          <div class="flex flex-col gap-2">
            <input v-model.number="weight" type="number" class="field-input num" placeholder="Weight (kg)" />
            <input v-model.number="height" type="number" class="field-input num" placeholder="Height (cm)" />
            <p class="meta num">{{ bmi == null ? '—' : 'BMI ' + bmi.toFixed(1) }}</p>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
