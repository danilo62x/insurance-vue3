<template>
  <div v-if="product" class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
    <Breadcrumb
      :items="[
        { label: t('nav.home'), href: '/', icon: 'home' },
        { label: t('nav.products'), href: '/produtos' },
        { label: t(`products.names.${product.type}`) },
      ]"
    />

    <!-- Header -->
    <div class="mt-6 flex flex-col gap-6 rounded-3xl border border-themed surface-card p-8 shadow-theme-sm sm:flex-row sm:items-center">
      <span
        class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-white shadow-theme-md"
        :style="{ backgroundColor: product.color }"
      >
        <IconBase :name="product.icon" :size="30" />
      </span>
      <div class="flex-1">
        <h1 class="text-3xl font-bold text-heading">{{ t(`products.names.${product.type}`) }}</h1>
        <p class="mt-2 text-muted">{{ t(`products.long.${product.type}`) }}</p>
      </div>
      <div class="shrink-0 text-center sm:text-right">
        <p class="text-xs text-muted">{{ t('products.fromLabel') }}</p>
        <p class="text-2xl font-bold text-brand-600 dark:text-brand-400">
          {{ formatCurrency(product.premiumFrom, locale) }}
          <span class="text-sm font-medium text-muted">{{ t('common.perMonth') }}</span>
        </p>
        <RouterLink
          to="/cotacao"
          class="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          <IconBase name="clipboard-check" :size="16" /> {{ t('products.quoteCta') }}
        </RouterLink>
      </div>
    </div>

    <div class="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <!-- Coverages -->
      <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
        <h2 class="text-lg font-semibold text-heading">{{ t('products.coveragesTitle') }}</h2>
        <p class="mt-1 text-sm text-muted">{{ t('products.coveragesSubtitle') }}</p>
        <div class="mt-5">
          <CoverageList :items="product.coverages" />
        </div>
      </div>

      <!-- Benefits -->
      <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
        <h2 class="text-lg font-semibold text-heading">{{ t('products.benefitsTitle') }}</h2>
        <ul class="mt-5 space-y-4">
          <li v-for="i in product.benefits" :key="i" class="flex items-start gap-3">
            <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name="check-circle" :size="16" />
            </span>
            <div>
              <p class="text-sm font-medium text-heading">{{ t(`products.benefits.${product.type}.${i - 1}.title`) }}</p>
              <p class="text-xs text-muted">{{ t(`products.benefits.${product.type}.${i - 1}.desc`) }}</p>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <!-- FAQ -->
    <div class="mt-8">
      <h2 class="text-xl font-bold text-heading">{{ t('products.faqTitle') }}</h2>
      <div class="mt-5 space-y-3">
        <div v-for="i in product.faqCount" :key="i" class="surface-card overflow-hidden rounded-xl border">
          <button
            type="button"
            @click="openFaq = openFaq === i - 1 ? null : i - 1"
            class="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
          >
            <span class="text-sm font-medium text-heading">{{ t(`products.faq.${product.type}.${i - 1}.q`) }}</span>
            <IconBase name="chevron-down" :size="18" :class="`shrink-0 text-muted transition ${openFaq === i - 1 ? 'rotate-180' : ''}`" />
          </button>
          <p v-if="openFaq === i - 1" class="border-t border-themed px-5 py-4 text-sm text-muted">
            {{ t(`products.faq.${product.type}.${i - 1}.a`) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { PRODUCTS, getProduct } from '@/data/products'
import { formatCurrency } from '@/lib/format'
import CoverageList from '@/components/ins/CoverageList.vue'
import Breadcrumb from '@/components/ui/Breadcrumb.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { ProductType } from '@/data/types'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const openFaq = ref<number | null>(0)

const slug = computed(() => route.params.slug as string)
const valid = computed(() => PRODUCTS.some((p) => p.slug === slug.value))
const product = computed(() => (valid.value ? getProduct(slug.value as ProductType) : null))

usePageTitle(() => (valid.value ? t(`products.names.${slug.value as ProductType}`) : t('products.pageTitle')))

watch(
  valid,
  (ok) => {
    if (!ok) router.replace('/produtos')
  },
  { immediate: true }
)
</script>
