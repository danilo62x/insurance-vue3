<template>
  <div class="surface-card rounded-2xl border p-4">
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="16" />
        </span>
        <input
          :value="query"
          @input="emit('change', { query: ($event.target as HTMLInputElement).value })"
          :placeholder="t('filters.searchPlaceholder')"
          class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select :class="selectClass" :value="product" @change="emit('change', { product: ($event.target as HTMLSelectElement).value })">
          <option value="">{{ t('filters.allProducts') }}</option>
          <option v-for="p in PRODUCT_TYPES" :key="p" :value="p">{{ t(`products.names.${p}`) }}</option>
        </select>

        <select :class="selectClass" :value="status" @change="emit('change', { status: ($event.target as HTMLSelectElement).value })">
          <option value="">{{ t('filters.allStatuses') }}</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ t(`${statusNs}.statuses.${s}`) }}</option>
        </select>

        <button
          v-if="hasFilters"
          type="button"
          @click="emit('reset')"
          class="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="x" :size="15" /> {{ t('filters.clear') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { PRODUCT_TYPES } from '@/data/products'

const props = defineProps<{
  query: string
  product: string
  status: string
  statuses: string[]
  statusNs: 'policies' | 'claims'
}>()

const emit = defineEmits<{
  change: [patch: { query?: string; product?: string; status?: string }]
  reset: []
}>()

const { t } = useI18n()

const selectClass = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

const hasFilters = computed(() => props.query !== '' || props.product !== '' || props.status !== '')
</script>
