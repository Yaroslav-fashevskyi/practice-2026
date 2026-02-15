<script setup lang="ts">
import type { Incident } from "~~/server/db/types"

const props = defineProps<{
  incidents: Incident[]
  compact?: boolean
}>()

const sorted = computed(() =>
  [...props.incidents].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
)
</script>

<template>
  <div class="grid gap-4">
    <div v-for="incident in sorted" :key="incident.id" class="glass rounded-2xl p-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="font-semibold">{{ incident.title }}</p>
          <p class="text-xs text-slate-400">
            {{ incident.type === 'maintenance' ? 'Maintenance' : 'Incident' }} ·
            {{ new Date(incident.createdAt).toLocaleString() }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <StatusBadge :status="incident.severity" />
          <StatusBadge :status="incident.status" />
        </div>
      </div>
      <p class="mt-3 text-sm text-slate-300" v-if="incident.description">
        {{ incident.description }}
      </p>
      <div v-if="!compact && incident.notes?.length" class="mt-3 space-y-2">
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Notes</p>
        <ul class="space-y-1 text-sm text-slate-300">
          <li v-for="note in incident.notes" :key="note.id">
            • {{ note.text }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
