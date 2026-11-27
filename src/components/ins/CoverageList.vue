<template>
  <ul class="space-y-3">
    <li v-for="c in normalized" :key="c.key" class="flex items-start gap-3">
      <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500">
        <IconBase name="check" :size="13" :stroke-width="2.5" />
      </span>
      <div class="flex flex-1 items-baseline justify-between gap-3">
        <span class="text-sm text-body">{{ t(`products.coverages.${c.key}`) }}</span>
        <span v-if="c.limit != null" class="shrink-0 text-sm font-medium text-heading tabular-nums">
          {{ t('products.upTo') }} {{ formatCurrency(c.limit, locale) }}
        </span>
        <span v-else class="shrink-0 text-xs font-medium text-success-600 dark:text-success-500">
          {{ t('products.included') }}
        </span>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import type { CoverageItem } from '@/data/types'

const props = defineProps<{ items: CoverageItem[] | string[] }>()
const { t, locale } = useI18n()

const normalized = computed<CoverageItem[]>(() => {
  const items = props.items
  if (items.length > 0 && typeof items[0] === 'object') return items as CoverageItem[]
  return (items as string[]).map((key) => ({ key, limit: null }))
})
</script>
