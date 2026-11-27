<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0 -z-10">
        <div class="absolute -top-40 right-0 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
        <div class="absolute top-40 -left-40 h-96 w-96 rounded-full bg-warning-100/50 blur-3xl dark:bg-brand-700/10" />
      </div>
      <div class="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:px-8">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <IconBase name="shield-check" :size="14" /> {{ t('home.badge') }}
          </span>
          <h1 class="mt-5 text-4xl font-bold leading-tight text-heading sm:text-5xl">{{ t('home.heroTitle') }}</h1>
          <p class="mt-5 max-w-lg text-lg text-muted">{{ t('home.heroSubtitle') }}</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <RouterLink
              to="/cotacao"
              class="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600"
            >
              <IconBase name="clipboard-check" :size="18" /> {{ t('home.ctaQuote') }}
            </RouterLink>
            <RouterLink
              to="/produtos"
              class="flex h-12 items-center gap-2 rounded-xl border border-themed px-6 text-sm font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {{ t('home.ctaProducts') }}
            </RouterLink>
          </div>
          <div class="mt-8 flex items-center gap-6 text-sm text-muted">
            <span class="flex items-center gap-2"><IconBase name="check-circle" :size="16" class="text-success-500" /> {{ t('home.trust1') }}</span>
            <span class="flex items-center gap-2"><IconBase name="check-circle" :size="16" class="text-success-500" /> {{ t('home.trust2') }}</span>
          </div>
        </div>

        <div class="relative">
          <div class="surface-card rounded-3xl border p-6 shadow-theme-xl">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white">
                  <IconBase name="umbrella" :size="22" />
                </span>
                <div>
                  <p class="text-sm font-semibold text-heading">{{ t('home.cardTitle') }}</p>
                  <p class="text-xs text-muted">{{ t('home.cardSubtitle') }}</p>
                </div>
              </div>
              <span class="rounded-full bg-success-50 px-2.5 py-1 text-xs font-medium text-success-600 dark:bg-success-500/15 dark:text-success-500">
                {{ t('home.cardActive') }}
              </span>
            </div>
            <div class="mt-6 grid grid-cols-2 gap-3">
              <div v-for="p in PRODUCTS.slice(0, 4)" :key="p.type" class="rounded-xl border border-themed p-3">
                <span class="flex h-8 w-8 items-center justify-center rounded-lg text-white" :style="{ backgroundColor: p.color }">
                  <IconBase :name="p.icon" :size="16" />
                </span>
                <p class="mt-2 text-sm font-medium text-heading">{{ t(`products.names.${p.type}`) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured products -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="mb-10 text-center">
        <h2 class="text-3xl font-bold text-heading">{{ t('home.productsTitle') }}</h2>
        <p class="mt-3 text-muted">{{ t('home.productsSubtitle') }}</p>
      </div>
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ProductCard v-for="p in PRODUCTS" :key="p.type" :product="p" />
      </div>
    </section>

    <!-- Why -->
    <section class="border-y border-themed surface-card">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mb-10 text-center">
          <h2 class="text-3xl font-bold text-heading">{{ t('home.whyTitle') }}</h2>
        </div>
        <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="w in WHY" :key="w.key" class="text-center">
            <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase :name="w.icon" :size="26" />
            </span>
            <h3 class="mt-4 text-lg font-semibold text-heading">{{ t(`home.why.${w.key}.title`) }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t(`home.why.${w.key}.desc`) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid gap-6 rounded-3xl bg-brand-500 p-10 text-white sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="s in STATS" :key="s.key" class="text-center">
          <p class="text-3xl font-bold">{{ s.value }}</p>
          <p class="mt-1 text-sm text-brand-100">{{ t(`home.stats.${s.key}`) }}</p>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section class="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div class="mb-10 text-center">
        <h2 class="text-3xl font-bold text-heading">{{ t('home.testimonialsTitle') }}</h2>
      </div>
      <div class="grid gap-6 lg:grid-cols-3">
        <div v-for="tm in TESTIMONIALS" :key="tm.key" class="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <div class="flex gap-1 text-warning-500">
            <IconBase v-for="i in 5" :key="i" name="star" :size="16" class="fill-current" />
          </div>
          <p class="mt-4 text-sm text-body">"{{ t(`home.testimonials.${tm.key}`) }}"</p>
          <div class="mt-5 flex items-center gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">
              {{ tm.name[0] }}
            </span>
            <div>
              <p class="text-sm font-semibold text-heading">{{ tm.name }}</p>
              <p class="text-xs text-muted">{{ tm.city }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div class="flex flex-col items-center gap-6 rounded-3xl border border-themed surface-card p-12 text-center shadow-theme-sm">
        <h2 class="text-3xl font-bold text-heading">{{ t('home.ctaTitle') }}</h2>
        <p class="max-w-xl text-muted">{{ t('home.ctaSubtitle') }}</p>
        <RouterLink
          to="/cotacao"
          class="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-8 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600"
        >
          <IconBase name="clipboard-check" :size="18" /> {{ t('home.ctaQuote') }}
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { PRODUCTS } from '@/data/products'
import ProductCard from '@/components/ins/ProductCard.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle()

const WHY = [
  { icon: 'shield-check', key: 'coverage' },
  { icon: 'zap', key: 'fast' },
  { icon: 'phone-call', key: 'support' },
  { icon: 'percent', key: 'price' },
]

const STATS = [
  { value: '+250 mil', key: 'clients' },
  { value: 'R$ 4,2 bi', key: 'insured' },
  { value: '98%', key: 'claims' },
  { value: '4.8/5', key: 'rating' },
]

const TESTIMONIALS = [
  { name: 'Mariana A.', city: 'São Paulo · SP', key: 't1' },
  { name: 'Rafael T.', city: 'Campinas · SP', key: 't2' },
  { name: 'Juliana C.', city: 'Rio de Janeiro · RJ', key: 't3' },
]
</script>
