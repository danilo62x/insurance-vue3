<template>
  <footer class="border-t border-themed surface-card">
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div class="max-w-sm">
          <RouterLink to="/" class="flex items-center gap-2.5">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
              <IconBase name="umbrella" :size="18" />
            </span>
            <span class="text-lg font-bold text-heading">{{ t('brand') }}</span>
          </RouterLink>
          <p class="mt-4 text-sm text-muted">{{ t('footer.tagline') }}</p>
          <p class="mt-4 text-xs text-muted">{{ t('footer.legal') }}</p>
        </div>

        <div>
          <h4 class="text-sm font-semibold text-heading">{{ t('footer.productsTitle') }}</h4>
          <ul class="mt-4 space-y-2 text-sm">
            <li v-for="p in PRODUCTS" :key="p.type">
              <RouterLink :to="`/produtos/${p.slug}`" class="text-muted transition hover:text-brand-600">
                {{ t(`products.names.${p.type}`) }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="text-sm font-semibold text-heading">{{ t('footer.companyTitle') }}</h4>
          <ul class="mt-4 space-y-2 text-sm">
            <li><RouterLink to="/sobre" class="text-muted transition hover:text-brand-600">{{ t('nav.about') }}</RouterLink></li>
            <li><RouterLink to="/contato" class="text-muted transition hover:text-brand-600">{{ t('nav.contact') }}</RouterLink></li>
            <li><RouterLink to="/cotacao" class="text-muted transition hover:text-brand-600">{{ t('nav.quote') }}</RouterLink></li>
            <li><a href="#" class="text-muted transition hover:text-brand-600">{{ t('footer.privacy') }}</a></li>
          </ul>
        </div>
      </div>

      <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
        <p class="text-xs text-muted">© {{ year }} {{ t('brand') }}. {{ t('footer.rights') }}</p>
        <div class="flex items-center gap-3">
          <a
            v-for="icon in ['github', 'slack', 'globe']"
            :key="icon"
            href="#"
            :aria-label="icon"
            class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
          >
            <IconBase :name="icon" :size="16" />
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { PRODUCTS } from '@/data/products'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
const year = new Date().getFullYear()
</script>
