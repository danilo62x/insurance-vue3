<template>
  <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-4xl font-bold text-heading">{{ t('quote.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('quote.subtitle') }}</p>
    </div>

    <div class="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <!-- Form -->
      <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
        <!-- Product picker -->
        <label class="block text-sm font-medium text-heading">{{ t('quote.productLabel') }}</label>
        <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <button
            v-for="p in PRODUCTS"
            :key="p.type"
            type="button"
            @click="selectProduct(p.type)"
            :class="`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-medium transition ${
              draft.product === p.type
                ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800'
            }`"
          >
            <span class="flex h-8 w-8 items-center justify-center rounded-lg text-white" :style="{ backgroundColor: p.color }">
              <IconBase :name="p.icon" :size="16" />
            </span>
            {{ t(`products.names.${p.type}`) }}
          </button>
        </div>

        <!-- Fields -->
        <div class="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label class="block text-sm font-medium text-heading">{{ t('quote.ageLabel') }}</label>
            <input
              type="number"
              :min="18"
              :max="90"
              :value="draft.age"
              @input="store.update({ age: Number(($event.target as HTMLInputElement).value), estimate: null }); submitted = false"
              class="focus-ring mt-2 h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-heading">{{ t(`quote.insuredLabel.${draft.product}`) }}</label>
            <input
              type="number"
              :min="0"
              :step="1000"
              :value="draft.insuredAmount"
              @input="store.update({ insuredAmount: Number(($event.target as HTMLInputElement).value), estimate: null }); submitted = false"
              class="focus-ring mt-2 h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
            />
          </div>
        </div>

        <!-- Tier -->
        <div class="mt-6">
          <label class="block text-sm font-medium text-heading">{{ t('quote.tierLabel') }}</label>
          <div class="mt-3 grid grid-cols-3 gap-2">
            <button
              v-for="tier in TIERS"
              :key="tier"
              type="button"
              @click="store.update({ tier, estimate: null }); submitted = false"
              :class="`rounded-xl border p-3 text-sm font-medium transition ${
                draft.tier === tier
                  ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                  : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800'
              }`"
            >
              {{ t(`quote.tiers.${tier}`) }}
            </button>
          </div>
        </div>

        <!-- Contact -->
        <div class="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label class="block text-sm font-medium text-heading">{{ t('quote.nameLabel') }}</label>
            <input
              type="text"
              :value="draft.name"
              @input="store.update({ name: ($event.target as HTMLInputElement).value })"
              :placeholder="t('quote.namePlaceholder')"
              class="focus-ring mt-2 h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-heading">{{ t('quote.emailLabel') }}</label>
            <input
              type="email"
              :value="draft.email"
              @input="store.update({ email: ($event.target as HTMLInputElement).value })"
              placeholder="seu@email.com"
              class="focus-ring mt-2 h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
            />
          </div>
        </div>

        <button
          type="button"
          @click="handleCompute"
          class="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          <IconBase name="percent" :size="18" /> {{ t('quote.computeCta') }}
        </button>
      </div>

      <!-- Result -->
      <div class="lg:sticky lg:top-24 lg:self-start">
        <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl text-white" :style="{ backgroundColor: product.color }">
              <IconBase :name="product.icon" :size="22" />
            </span>
            <div>
              <p class="text-sm font-semibold text-heading">{{ t(`products.names.${draft.product}`) }}</p>
              <p class="text-xs text-muted">{{ t(`quote.tiers.${draft.tier}`) }}</p>
            </div>
          </div>

          <template v-if="submitted && draft.estimate != null">
            <div class="mt-6 rounded-2xl bg-brand-50 p-5 text-center dark:bg-brand-500/10">
              <p class="text-xs font-medium text-muted">{{ t('quote.estimateLabel') }}</p>
              <p class="mt-1 text-3xl font-bold text-brand-600 dark:text-brand-400">
                {{ formatCurrency(draft.estimate / 12, locale) }}
                <span class="text-sm font-medium text-muted">{{ t('common.perMonth') }}</span>
              </p>
              <p class="mt-1 text-xs text-muted">
                {{ t('quote.orYear', { value: formatCurrency(draft.estimate, locale) }) }}
              </p>
            </div>
            <p class="mt-4 text-xs text-muted">{{ t('quote.disclaimer') }}</p>
            <button
              type="button"
              @click="handleSaveLead"
              class="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              <IconBase name="send" :size="16" /> {{ t('quote.saveCta') }}
            </button>
            <RouterLink
              to="/contato"
              class="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="phone-call" :size="16" /> {{ t('quote.talkCta') }}
            </RouterLink>
          </template>
          <div v-else class="mt-6 flex flex-col items-center py-8 text-center">
            <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-muted dark:bg-gray-800">
              <IconBase name="percent" :size="26" />
            </span>
            <p class="mt-4 text-sm text-muted">{{ t('quote.emptyResult') }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { usePageTitle } from '@/composables/usePageTitle'
import { PRODUCTS, getProduct } from '@/data/products'
import { useQuoteDraftStore } from '@/stores/quoteDraft'
import { useInsuranceStore } from '@/stores/insurance'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import type { ProductType } from '@/data/types'

const TIERS: Array<'basico' | 'intermediario' | 'completo'> = ['basico', 'intermediario', 'completo']

const { t, locale } = useI18n()
usePageTitle(() => t('nav.quote'))

const store = useQuoteDraftStore()
const { draft } = storeToRefs(store)
const insurance = useInsuranceStore()
const ui = useUiStore()
const submitted = ref(false)

const product = computed(() => getProduct(draft.value.product))

function selectProduct(type: ProductType) {
  store.update({ product: type, estimate: null })
  submitted.value = false
}

function handleCompute() {
  store.compute()
  submitted.value = true
}

function handleSaveLead() {
  if (draft.value.estimate == null) return
  insurance.createQuote({
    product: draft.value.product,
    clientId: null,
    leadName: draft.value.name || t('quote.anonymousLead'),
    leadEmail: draft.value.email,
    estimatedPremium: draft.value.estimate,
    insuredAmount: draft.value.insuredAmount,
    summary: `${t(`products.names.${draft.value.product}`)} · ${t(`quote.tiers.${draft.value.tier}`)}`,
  })
  ui.notifySuccess(t('quote.savedToast'))
}
</script>
