<script setup lang="ts">
const route = useRoute()
const { public: publicConfig } = useRuntimeConfig()
const { refresh: refreshStatus } = useStatusData()
const { refresh: refreshAdmin } = useAdmin()
let interval: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  refreshStatus()
  refreshAdmin()

  interval = setInterval(() => {
    refreshStatus()
  }, 8000)
})

onBeforeUnmount(() => {
  if (interval) clearInterval(interval)
})

const navItems = [
  { label: "Overview", to: "/" },
  { label: "Components", to: "/components" },
  { label: "Incidents", to: "/incidents" },
  { label: "Logs", to: "/logs" },
  { label: "Admin", to: "/admin" },
]

const isActive = (path: string) => route.path === path
</script>

<template>
  <div class="page-bg">
    <div class="glow-orb glow-orb--top"></div>
    <div class="glow-orb glow-orb--left"></div>
    <div class="glow-orb glow-orb--right"></div>

    <header class="py-6">
      <UContainer>
        <div class="glass rounded-3xl px-6 py-4 flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-3">
            <div class="h-10 w-10 rounded-2xl bg-cyan-400/20 flex items-center justify-center">
              <span class="text-cyan-200 text-lg">◆</span>
            </div>
            <div>
              <p class="text-sm text-slate-300">Network Status</p>
              <h1 class="title-display text-xl">{{ publicConfig.appName }}</h1>
            </div>
          </div>
          <nav class="ml-auto flex flex-wrap gap-2">
            <NuxtLink
              v-for="item in navItems"
              :key="item.to"
              :to="item.to"
              class="nav-pill px-4 py-2 rounded-full text-sm font-medium"
              :class="
                isActive(item.to)
                  ? 'bg-cyan-400/20 text-cyan-100 border border-cyan-300/40'
                  : 'text-slate-200/80'
              "
            >
              {{ item.label }}
            </NuxtLink>
          </nav>
        </div>
      </UContainer>
    </header>

    <main class="pb-16">
      <UContainer>
        <slot />
      </UContainer>
    </main>

    <footer class="pb-10">
      <UContainer>
        <div class="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <span>Live telemetry updates every 8s</span>
          <span>Last sync: <ClientOnly><span>{{ new Date().toLocaleTimeString() }}</span></ClientOnly></span>
        </div>
      </UContainer>
    </footer>
  </div>
</template>
