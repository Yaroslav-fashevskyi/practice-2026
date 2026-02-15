<script setup lang="ts">
import type { Incident } from "~~/server/db/types"

const { data } = useStatusData()

const summary = computed(() => data.value?.summary)
const components = computed(() => data.value?.components ?? [])
const incidents = computed(() => data.value?.incidents ?? [])

const recentIncidents = computed(() =>
  [...incidents.value]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 3),
)

const statusLabel = computed(() => {
  const status = summary.value?.overallStatus
  switch (status) {
    case "major_outage":
      return { label: "Major Outage", tone: "red" }
    case "degraded":
      return { label: "Degraded Performance", tone: "amber" }
    case "maintenance":
      return { label: "Maintenance", tone: "purple" }
    default:
      return { label: "Operational", tone: "green" }
  }
})

const formatUptime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${hours}h ${minutes}m ${secs}s`
}

const activeIncidents = computed(() => summary.value?.activeIncidents ?? 0)
const notifications = computed(() => summary.value?.notifications ?? 0)
const maintenanceActive = computed(() => summary.value?.maintenanceActive ?? false)
const uptime = computed(() => formatUptime(summary.value?.uptimeSeconds ?? 0))
</script>

<template>
  <div class="space-y-8">
    <div class="glass rounded-3xl px-6 py-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-xs uppercase tracking-[0.3em] text-slate-400">Network Status</p>
        <h2 class="title-display text-2xl">Overview</h2>
      </div>
      <UBadge :color="statusLabel.tone" variant="soft" class="uppercase tracking-wide">
        {{ statusLabel.label }}
      </UBadge>
    </div>

    <div class="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <div class="space-y-6">
        <div class="glass rounded-3xl p-6">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Network Topology</p>
              <h3 class="text-xl font-semibold">Realtime map</h3>
            </div>
            <UBadge :color="statusLabel.tone" variant="soft">
              {{ statusLabel.label }}
            </UBadge>
          </div>
          <div class="mt-5">
            <TopologyMap :components="components" />
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div class="grid gap-4 sm:grid-cols-2">
          <KpiCard title="Session uptime" :value="uptime" description="Since last reboot" accent="cyan" />
          <KpiCard title="Active incidents" :value="activeIncidents" description="Currently open" accent="orange" />
          <KpiCard title="Notifications" :value="notifications" description="Events logged" accent="amber" />
          <KpiCard
            title="Maintenance"
            :value="maintenanceActive ? 'ON' : 'OFF'"
            description="Planned work"
            accent="green"
          />
        </div>

        <div class="glass rounded-3xl p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Recent incidents</p>
              <h3 class="text-xl font-semibold">Latest 3 updates</h3>
            </div>
            <NuxtLink to="/incidents" class="text-sm text-cyan-200">View all</NuxtLink>
          </div>
          <div class="mt-5">
            <IncidentList :incidents="(recentIncidents as Incident[])" compact />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
