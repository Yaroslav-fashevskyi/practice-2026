<script setup lang="ts">
import type { ComponentNode } from "~~/server/db/types"

const { data } = useStatusData()

const components = computed(() => data.value?.components ?? [])

const groups = computed(() => {
  return components.value.reduce(
    (acc, component) => {
      acc[component.type] ||= []
      acc[component.type]?.push(component)
      return acc
    },
    {} as Record<string, ComponentNode[]>,
  )
})

const formatCheck = (value?: string) => (value ? new Date(value).toLocaleString() : "-")
</script>

<template>
  <div class="space-y-6">
    <div class="glass rounded-3xl p-6">
      <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Components</p>
      <h2 class="text-2xl font-semibold">Infrastructure inventory</h2>
    </div>

    <div class="grid gap-6">
      <div v-for="(items, type) in groups" :key="type" class="glass rounded-3xl p-6">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold capitalize">{{ type }}</h3>
          <span class="text-xs text-slate-400">{{ items.length }} nodes</span>
        </div>

        <div class="mt-5 overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="text-left text-slate-400">
              <tr>
                <th class="py-2">Name</th>
                <th class="py-2">IP</th>
                <th class="py-2">Status</th>
                <th class="py-2">Loss</th>
                <th class="py-2">Latency</th>
                <th class="py-2">Last check</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="component in items" :key="component.id" class="border-t border-white/5">
                <td class="py-3">{{ component.name }}</td>
                <td class="py-3 text-slate-400">{{ component.ip || component.location || "-" }}</td>
                <td class="py-3">
                  <StatusBadge :status="component.status" />
                </td>
                <td class="py-3 text-slate-300">{{ component.lossPercent?.toFixed(1) ?? "0.0" }}%</td>
                <td class="py-3 text-slate-300">{{ component.latencyMs ?? 0 }} ms</td>
                <td class="py-3 text-slate-400">{{ formatCheck(component.lastCheckAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
