<template>
  <div class="rounded-xl border border-themed p-3">
    <p class="text-xs text-muted">{{ label }}</p>
    <p class="mt-0.5 truncate text-sm font-semibold text-heading">{{ value }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; value: string }>()
</script>
