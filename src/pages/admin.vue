<script setup lang="ts">
import type { ComponentNode, Incident } from "~~/server/db/types"

const { data, refresh } = useStatusData()
const { admin, refresh: refreshAdmin, login, logout } = useAdmin()

const password = ref("")
const loginError = ref("")

const form = reactive({
  title: "",
  description: "",
  type: "incident" as "incident" | "maintenance",
  severity: "minor" as "minor" | "major" | "critical",
})

const selectedComponents = ref<string[]>([])

const components = computed(() => data.value?.components ?? [])
const manualComponents = computed(() =>
  components.value.filter((component) => component.type !== "router"),
)

const incidents = computed(() => data.value?.incidents ?? [])
const activeIncidents = computed(() =>
  incidents.value.filter((incident) => !["resolved", "completed"].includes(incident.status)),
)

const noteDrafts = reactive<Record<string, string>>({})

const handleLogin = async () => {
  loginError.value = ""
  try {
    await login(password.value)
    password.value = ""
  } catch {
    loginError.value = "Invalid password"
  }
}

const createIncident = async () => {
  if (!form.title.trim()) return
  await $fetch("/api/admin/incident", {
    method: "POST",
    body: {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      type: form.type,
      severity: form.severity,
      componentIds: selectedComponents.value,
    },
  })
  form.title = ""
  form.description = ""
  form.type = "incident"
  form.severity = "minor"
  selectedComponents.value = []
  await refresh()
}

const updateComponentStatus = async (component: ComponentNode, status: "up" | "down") => {
  await $fetch(`/api/admin/component/${component.id}/status`, {
    method: "POST",
    body: { status },
  })
  await refresh()
}

const addNote = async (incident: Incident) => {
  const text = noteDrafts[incident.id]?.trim()
  if (!text) return
  await $fetch(`/api/admin/incident/${incident.id}/note`, {
    method: "POST",
    body: { text },
  })
  noteDrafts[incident.id] = ""
  await refresh()
}

const resolveIncident = async (incident: Incident) => {
  await $fetch(`/api/admin/incident/${incident.id}/resolve`, { method: "POST" })
  await refresh()
}

onMounted(async () => {
  await refreshAdmin()
})
</script>

<template>
  <div class="space-y-6">
    <div class="glass rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Admin</p>
        <h2 class="text-2xl font-semibold">Control panel</h2>
      </div>
      <UButton v-if="admin.loggedIn" variant="soft" color="orange" @click="logout">
        Log out
      </UButton>
    </div>

    <div v-if="!admin.loggedIn" class="glass rounded-3xl p-6 max-w-xl">
      <p class="text-sm text-slate-300">Enter admin password to unlock incident controls.</p>
      <div class="mt-4 flex flex-wrap gap-2">
        <UInput v-model="password" type="password" placeholder="Admin password" class="flex-1" />
        <UButton color="cyan" @click="handleLogin">Sign in</UButton>
      </div>
      <p v-if="loginError" class="mt-2 text-sm text-red-300">{{ loginError }}</p>
    </div>

    <template v-else>
      <div class="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div class="glass rounded-3xl p-6">
          <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Create</p>
          <h3 class="text-lg font-semibold">New incident / maintenance</h3>
          <div class="mt-4 space-y-3">
            <UInput v-model="form.title" placeholder="Title" />
            <UTextarea v-model="form.description" placeholder="Description" />
            <div class="grid gap-3 sm:grid-cols-2">
              <USelect v-model="form.type" :options="['incident', 'maintenance']" />
              <USelect v-model="form.severity" :options="['minor', 'major', 'critical']" />
            </div>
            <div>
              <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Affected components</p>
              <div class="mt-2 grid gap-2 sm:grid-cols-2">
                <label
                  v-for="component in components"
                  :key="component.id"
                  class="flex items-center gap-2 text-sm text-slate-300"
                >
                  <input
                    type="checkbox"
                    class="h-4 w-4"
                    :value="component.id"
                    v-model="selectedComponents"
                  />
                  <span>{{ component.name }}</span>
                </label>
              </div>
            </div>
            <UButton color="cyan" @click="createIncident">Create</UButton>
          </div>
        </div>

        <div class="glass rounded-3xl p-6">
          <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Manual status</p>
          <h3 class="text-lg font-semibold">Links & racks</h3>
          <div class="mt-4 space-y-3">
            <div
              v-for="component in manualComponents"
              :key="component.id"
              class="glass-strong rounded-2xl p-3 flex items-center justify-between gap-3"
            >
              <div>
                <p class="text-sm font-semibold">{{ component.name }}</p>
                <p class="text-xs text-slate-400">{{ component.ip || component.location || "-" }}</p>
              </div>
              <div class="flex items-center gap-2">
                <StatusBadge :status="component.status" />
                <UButton
                  v-if="component.status !== 'down'"
                  size="xs"
                  color="red"
                  variant="soft"
                  @click="updateComponentStatus(component, 'down')"
                >
                  Mark down
                </UButton>
                <UButton
                  v-else
                  size="xs"
                  color="green"
                  variant="soft"
                  @click="updateComponentStatus(component, 'up')"
                >
                  Restore
                </UButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="glass rounded-3xl p-6">
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Updates</p>
        <h3 class="text-lg font-semibold">Active incidents</h3>
        <div class="mt-4 space-y-3">
          <div v-for="incident in activeIncidents" :key="incident.id" class="glass-strong rounded-2xl p-4">
            <div class="flex items-center justify-between gap-3">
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
            <div class="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <UInput
                v-model="noteDrafts[incident.id]"
                placeholder="Add update"
                class="flex-1"
              />
              <UButton color="cyan" variant="soft" @click="addNote(incident)">Add note</UButton>
              <UButton color="red" @click="resolveIncident(incident)">Resolve</UButton>
            </div>
          </div>
          <p v-if="!activeIncidents.length" class="text-sm text-slate-400">No active incidents.</p>
        </div>
      </div>
    </template>
  </div>
</template>
