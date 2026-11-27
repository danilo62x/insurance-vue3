<template>
  <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-4xl font-bold text-heading">{{ t('products.pageTitle') }}</h1>
      <p class="mt-4 text-lg text-muted">{{ t('products.pageSubtitle') }}</p>
    </div>

    <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <ProductCard v-for="p in PRODUCTS" :key="p.type" :product="p" cta />
    </div>

    <div class="mt-16 flex flex-col items-center gap-6 rounded-3xl bg-brand-500 p-12 text-center text-white">
      <h2 class="text-2xl font-bold">{{ t('products.ctaTitle') }}</h2>
      <p class="max-w-lg text-brand-100">{{ t('products.ctaSubtitle') }}</p>
      <RouterLink
        to="/cotacao"
        class="flex h-12 items-center gap-2 rounded-xl bg-white px-8 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
      >
        <IconBase name="clipboard-check" :size="18" /> {{ t('home.ctaQuote') }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { PRODUCTS } from '@/data/products'
import ProductCard from '@/components/ins/ProductCard.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('nav.products'))
</script>
