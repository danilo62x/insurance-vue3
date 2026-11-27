<template>
  <RouterLink
    :to="`/produtos/${product.slug}`"
    class="group surface-card flex flex-col rounded-2xl border p-6 shadow-theme-sm transition hover:-translate-y-1 hover:shadow-theme-lg"
  >
    <span
      class="flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-theme-sm"
      :style="{ backgroundColor: product.color }"
    >
      <IconBase :name="product.icon" :size="24" />
    </span>
    <h3 class="mt-5 text-lg font-semibold text-heading">{{ t(`products.names.${product.type}`) }}</h3>
    <p class="mt-1.5 flex-1 text-sm text-muted">{{ t(`products.short.${product.type}`) }}</p>

    <div class="mt-5 flex items-end justify-between border-t border-themed pt-4">
      <div>
        <p class="text-xs text-muted">{{ t('products.fromLabel') }}</p>
        <p class="text-lg font-bold text-heading">
          {{ formatCurrency(product.premiumFrom, locale) }}
          <span class="text-xs font-medium text-muted">{{ t('common.perMonth') }}</span>
        </p>
      </div>
      <span class="flex items-center gap-1 text-sm font-medium text-brand-600 transition group-hover:gap-2 dark:text-brand-400">
        {{ cta ? t('products.viewDetails') : t('common.seeMore') }}
        <IconBase name="arrow-right" :size="16" />
      </span>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import type { Product } from '@/data/types'

withDefaults(defineProps<{ product: Product; cta?: boolean }>(), { cta: false })

const { t, locale } = useI18n()
</script>
