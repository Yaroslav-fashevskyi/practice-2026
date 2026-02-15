<script setup lang="ts">
import type { Incident } from "~~/server/db/types"

const { data, refresh } = useStatusData()
const { admin, refresh: refreshAdmin } = useAdmin()

const incidents = computed(() => data.value?.incidents ?? [])
const selected = ref<Incident | null>(null)
const noteText = ref("")
const isOpen = computed({
  get: () => Boolean(selected.value),
  set: (value) => {
    if (!value) closeIncident()
  },
})

const openIncident = (incident: Incident) => {
  selected.value = incident
  noteText.value = ""
}

const closeIncident = () => {
  selected.value = null
  noteText.value = ""
}

const addNote = async () => {
  if (!selected.value || !noteText.value.trim()) return
  await $fetch(`/api/admin/incident/${selected.value.id}/note`, {
    method: "POST",
    body: { text: noteText.value.trim() },
  })
  noteText.value = ""
  await refresh()
  const refreshed = incidents.value.find((incident) => incident.id === selected.value?.id)
  selected.value = refreshed ?? null
}

const resolveIncident = async () => {
  if (!selected.value) return
  await $fetch(`/api/admin/incident/${selected.value.id}/resolve`, { method: "POST" })
  await refresh()
  const refreshed = incidents.value.find((incident) => incident.id === selected.value?.id)
  selected.value = refreshed ?? null
}

onMounted(() => {
  refreshAdmin()
})
</script>

<template>
  <div class="space-y-6">
    <div class="glass rounded-3xl p-6">
      <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Incidents</p>
      <h2 class="text-2xl font-semibold">Active + history</h2>
      <p class="mt-2 text-sm text-slate-400">
        Click an incident to view updates. Admin can add notes or resolve.
      </p>
    </div>

    <div class="grid gap-4">
      <div
        v-for="incident in incidents"
        :key="incident.id"
        class="glass rounded-2xl p-4 flex flex-col gap-3"
      >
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
        <p class="text-sm text-slate-300" v-if="incident.description">
          {{ incident.description }}
        </p>
        <div class="flex justify-end">
          <UButton color="cyan" variant="soft" size="sm" @click="openIncident(incident)">
            View details
          </UButton>
        </div>
      </div>
    </div>

    <UModal v-model="isOpen">
      <UCard v-if="selected" class="max-w-2xl">
        <template #header>
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Incident detail</p>
              <h3 class="text-lg font-semibold">{{ selected.title }}</h3>
            </div>
            <div class="flex items-center gap-2">
              <StatusBadge :status="selected.severity" />
              <StatusBadge :status="selected.status" />
            </div>
          </div>
        </template>

        <div class="space-y-4">
          <p class="text-sm text-slate-300" v-if="selected.description">
            {{ selected.description }}
          </p>
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Timeline</p>
            <p class="text-sm text-slate-300">
              Started: {{ new Date(selected.createdAt).toLocaleString() }}
            </p>
            <p class="text-sm text-slate-300" v-if="selected.resolvedAt">
              Resolved: {{ new Date(selected.resolvedAt).toLocaleString() }}
            </p>
          </div>

          <div v-if="selected.notes.length">
            <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Notes</p>
            <ul class="mt-2 space-y-2 text-sm text-slate-300">
              <li v-for="note in selected.notes" :key="note.id">• {{ note.text }}</li>
            </ul>
          </div>

          <div v-if="admin.loggedIn" class="space-y-3">
            <UTextarea v-model="noteText" placeholder="Add an update" />
            <div class="flex flex-wrap gap-2">
              <UButton color="cyan" variant="soft" @click="addNote">Add update</UButton>
              <UButton color="red" variant="solid" @click="resolveIncident">Resolve</UButton>
              <UButton variant="ghost" @click="closeIncident">Close</UButton>
            </div>
          </div>
          <div v-else class="text-sm text-slate-400">
            Admin login required to add updates or resolve incidents.
          </div>
        </div>
      </UCard>
    </UModal>
  </div>
</template>
