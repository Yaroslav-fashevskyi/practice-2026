<script setup lang="ts">
import type { ComponentNode } from "~~/server/db/types"

const props = defineProps<{
  components: ComponentNode[]
}>()

const routers = computed(() => props.components.filter((c) => c.type === "router"))
const links = computed(() => props.components.filter((c) => c.type === "link"))
const racks = computed(() => props.components.filter((c) => c.type === "rack"))
</script>

<template>
  <div class="glass rounded-3xl p-6">
    <div class="flex flex-col gap-6 lg:flex-row">
      <div class="flex-1">
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Routers</p>
        <div class="mt-4 grid gap-3">
          <div v-for="router in routers" :key="router.id" class="glass-strong rounded-2xl p-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold">{{ router.name }}</p>
                <p class="text-xs text-slate-400">{{ router.ip }}</p>
                <p class="text-xs text-slate-500">
                  loss {{ router.lossPercent?.toFixed(1) ?? "0.0" }}% ·
                  {{ router.latencyMs ?? 0 }} ms
                </p>
              </div>
              <StatusBadge :status="router.status" />
            </div>
          </div>
        </div>
      </div>

      <div class="flex-1">
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Links</p>
        <div class="mt-4 grid gap-3">
          <div v-for="link in links" :key="link.id" class="glass-strong rounded-2xl p-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold">{{ link.name }}</p>
                <p class="text-xs text-slate-400">{{ link.ip }}</p>
                <p class="text-xs text-slate-500">
                  loss {{ link.lossPercent?.toFixed(1) ?? "0.0" }}% ·
                  {{ link.latencyMs ?? 0 }} ms
                </p>
              </div>
              <StatusBadge :status="link.status" />
            </div>
          </div>
        </div>
      </div>

      <div class="flex-1">
        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Racks</p>
        <div class="mt-4 grid gap-3">
          <div v-for="rack in racks" :key="rack.id" class="glass-strong rounded-2xl p-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold">{{ rack.name }}</p>
                <p class="text-xs text-slate-400">{{ rack.location }}</p>
                <p class="text-xs text-slate-500">
                  loss {{ rack.lossPercent?.toFixed(1) ?? "0.0" }}% ·
                  {{ rack.latencyMs ?? 0 }} ms
                </p>
              </div>
              <StatusBadge :status="rack.status" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
