<script setup lang="ts">
const props = defineProps<{
  status: string
  label?: string
}>()

const colorMap: Record<string, string> = {
  up: "green",
  degraded: "amber",
  down: "red",
  investigating: "amber",
  identified: "orange",
  monitoring: "cyan",
  resolved: "green",
  scheduled: "purple",
  in_progress: "orange",
  completed: "green",
  maintenance: "purple",
  incident: "red",
  minor: "cyan",
  major: "orange",
  critical: "red",
}

const formatLabel = (value: string) => value.replace(/_/g, " ")

const badgeColor = computed(() => colorMap[props.status] || "slate")
const badgeLabel = computed(() => props.label || formatLabel(props.status))
</script>

<template>
  <UBadge :color="badgeColor" variant="soft" class="uppercase tracking-wide text-[0.65rem]">
    {{ badgeLabel }}
  </UBadge>
</template>
