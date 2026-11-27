<template>
  <div class="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
    <span>{{ t('common.showing', { from, to, total }) }}</span>
    <div class="flex items-center gap-1">
      <button
        type="button"
        @click="emit('change', page - 1)"
        :disabled="page <= 1"
        class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
      >
        {{ t('common.previous') }}
      </button>
      <span class="px-2 font-medium text-body">{{ page }} / {{ pageCount }}</span>
      <button
        type="button"
        @click="emit('change', page + 1)"
        :disabled="page >= pageCount"
        class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
      >
        {{ t('common.next') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  page: number
  pageCount: number
  total: number
  pageSize: number
}>()

const emit = defineEmits<{ change: [page: number] }>()
const { t } = useI18n()

const from = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.pageSize + 1))
const to = computed(() => Math.min(props.page * props.pageSize, props.total))
</script>
