<script setup lang="ts">
defineProps<{
  title: string
  value: string | number
  description?: string
  accent?: "cyan" | "orange" | "amber" | "green" | "red"
}>()
</script>

<template>
  <div class="glass rounded-3xl p-5 h-full">
    <p class="text-xs uppercase tracking-[0.2em] text-slate-400">{{ title }}</p>
    <div class="mt-3 flex items-end justify-between gap-3">
      <p class="text-3xl font-semibold">
        {{ value }}
      </p>
      <span
        v-if="accent"
        class="h-3 w-3 rounded-full"
        :class="{
          'bg-cyan-300': accent === 'cyan',
          'bg-orange-300': accent === 'orange',
          'bg-amber-300': accent === 'amber',
          'bg-green-300': accent === 'green',
          'bg-red-300': accent === 'red',
        }"
      ></span>
    </div>
    <p v-if="description" class="mt-2 text-sm text-slate-400">
      {{ description }}
    </p>
  </div>
</template>
