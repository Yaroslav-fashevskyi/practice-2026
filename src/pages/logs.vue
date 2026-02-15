<script setup lang="ts">
const { data, refresh } = useStatusData()
const { admin, refresh: refreshAdmin } = useAdmin()

const logs = computed(() => data.value?.logs ?? [])

const clearLogs = async () => {
  await $fetch("/api/admin/logs/clear", { method: "POST" })
  await refresh()
}

const levelColor = (level: string) => {
  if (level === "error") return "red"
  if (level === "warn") return "amber"
  return "cyan"
}

onMounted(() => {
  refreshAdmin()
})
</script>

<template>
  <div class="space-y-6">
    <div class="glass rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Logs</p>
        <h2 class="text-2xl font-semibold">Notification stream</h2>
        <p class="mt-2 text-sm text-slate-400">Incident updates and simulator signals.</p>
      </div>
      <UButton v-if="admin.loggedIn" variant="soft" color="orange" @click="clearLogs">
        Clear log
      </UButton>
    </div>

    <div class="space-y-3">
      <div v-for="entry in logs" :key="entry.id" class="glass rounded-2xl p-4">
        <div class="flex items-center justify-between gap-3">
          <UBadge :color="levelColor(entry.level)" variant="soft" class="uppercase tracking-wide">
            {{ entry.level }}
          </UBadge>
          <span class="text-xs text-slate-400">{{ new Date(entry.createdAt).toLocaleString() }}</span>
        </div>
        <p class="mt-2 text-sm text-slate-300">{{ entry.message }}</p>
      </div>
    </div>
  </div>
</template>
