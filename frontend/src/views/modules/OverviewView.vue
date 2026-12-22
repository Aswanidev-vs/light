<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../../components/common/Icon.vue'
import { useLocalStore } from '../../composables/useLocalStore'

const expenses = useLocalStore<any[]>('light:finance:expenses', [])
const goals = useLocalStore<any[]>('light:goals:items', [])
const assets = useLocalStore<any[]>('light:assets:items', [])
const chores = useLocalStore<any[]>('light:lifestyle:chores', [])
const reminders = useLocalStore<any[]>('light:launcher:reminders', [])

const totalSpent = computed(() => expenses.value.reduce((n: number, e: any) => n + (e.amount || 0), 0))
const openChores = computed(() => chores.value.filter((c: any) => !c.done).length)
const openReminders = computed(() => reminders.value.filter((r: any) => !r.done).length)
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header">
        <h1 class="page-title">Overview</h1>
        <p class="meta">Personal dashboard and recent activity.</p>
      </div>

      <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div class="card p-4">
          <p class="meta">Total spent</p>
          <p class="num mt-1 text-xl text-content">{{ totalSpent.toFixed(2) }}</p>
        </div>
        <div class="card p-4">
          <p class="meta">Goals</p>
          <p class="num mt-1 text-xl text-content">{{ goals.length }}</p>
        </div>
        <div class="card p-4">
          <p class="meta">Assets</p>
          <p class="num mt-1 text-xl text-content">{{ assets.length }}</p>
        </div>
        <div class="card p-4">
          <p class="meta">Open chores</p>
          <p class="num mt-1 text-xl text-content">{{ openChores }}</p>
        </div>
      </div>

      <section class="card p-4">
        <h2 class="section-title mb-3">Reminders</h2>
        <p v-if="!openReminders" class="meta">No open reminders.</p>
        <ul v-else class="flex flex-col gap-2">
          <li v-for="r in reminders.filter((x: any) => !x.done)" :key="r.id" class="flex items-center gap-2">
            <Icon name="clock" :size="16" class="text-content-muted" />
            <span class="text-sm text-content">{{ r.title }}</span>
            <span class="meta num ml-auto">{{ r.due }}</span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
