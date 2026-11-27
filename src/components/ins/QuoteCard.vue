<template>
  <div
    draggable="true"
    @dragstart="emit('dragstart', $event, quote.id)"
    @dragend="emit('dragend')"
    @click="emit('click')"
    :class="`surface-card cursor-grab rounded-xl border p-3 shadow-theme-xs transition active:cursor-grabbing hover:shadow-theme-md ${
      dragging ? 'opacity-40' : ''
    }`"
  >
    <div class="flex items-start justify-between gap-2">
      <div class="flex items-center gap-2">
        <span
          class="flex h-7 w-7 items-center justify-center rounded-lg text-white"
          :style="{ backgroundColor: product.color }"
        >
          <IconBase :name="product.icon" :size="15" />
        </span>
        <p class="text-sm font-semibold text-heading">{{ quote.leadName }}</p>
      </div>
      <span class="text-[11px] font-medium text-muted">{{ quote.ref }}</span>
    </div>

    <p class="mt-2 text-xs text-muted">{{ quote.summary }}</p>

    <p class="mt-3 text-base font-bold text-brand-600 dark:text-brand-400">
      {{ formatCurrency(quote.estimatedPremium, locale) }}
      <span class="text-[11px] font-medium text-muted">{{ t('common.perYear') }}</span>
    </p>

    <div class="mt-3 flex items-center justify-between border-t border-themed pt-2.5 text-xs text-muted">
      <span>{{ t(`products.names.${quote.product}`) }}</span>
      <span class="flex items-center gap-1">
        <IconBase name="clock" :size="13" />
        {{ formatDate(quote.createdAt, locale) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatCurrency, formatDate } from '@/lib/format'
import { getProduct } from '@/data/products'
import IconBase from '@/components/ui/IconBase.vue'
import type { Quote } from '@/data/types'

const props = withDefaults(
  defineProps<{
    quote: Quote
    dragging?: boolean
  }>(),
  { dragging: false }
)

const emit = defineEmits<{
  dragstart: [e: DragEvent, quoteId: number]
  dragend: []
  click: []
}>()

const { t, locale } = useI18n()
const product = computed(() => getProduct(props.quote.product))
</script>
