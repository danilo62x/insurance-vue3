<template>
  <div>
    <PageHeader :title="t('quotes.title')" :subtitle="t('quotes.subtitle')">
      <template #action>
        <button
          type="button"
          @click="modalOpen = true"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" :size="16" /> {{ t('quotes.new') }}
        </button>
      </template>
    </PageHeader>

    <div class="flex gap-4 overflow-x-auto pb-4">
      <div
        v-for="stage in QUOTE_STAGES"
        :key="stage.id"
        @dragover.prevent="onDragOver(stage.id, $event)"
        @dragleave="onDragLeave(stage.id, $event)"
        @drop="handleDrop(stage.id)"
        :class="`flex w-72 shrink-0 flex-col rounded-2xl border p-3 transition ${
          overStage === stage.id ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed surface-card'
        }`"
      >
        <div class="mb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: stage.color }" />
            <span class="text-sm font-semibold text-heading">{{ t(`quotes.stages.${stage.id}`) }}</span>
            <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
              {{ (grouped[stage.id] ?? []).length }}
            </span>
          </div>
        </div>
        <p class="mb-3 text-xs font-medium text-muted">{{ formatCurrency(totalFor(stage.id), locale) }}</p>

        <div class="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style="min-height: 80px">
          <div v-for="quote in grouped[stage.id] ?? []" :key="quote.id" class="group/card relative">
            <QuoteCard
              :quote="quote"
              :dragging="dragId === quote.id"
              @dragstart="handleDragStart"
              @dragend="onDragEnd"
            />
            <button
              v-if="quote.stage === 'aceita' || quote.stage === 'enviada'"
              type="button"
              @click="convertId = quote.id"
              class="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 py-1.5 text-xs font-medium text-brand-600 transition hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-400"
            >
              <IconBase name="shield-check" :size="13" /> {{ t('quotes.convert') }}
            </button>
          </div>
          <div
            v-if="(grouped[stage.id] ?? []).length === 0"
            class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-6 text-xs text-muted"
          >
            {{ t('quotes.dropHere') }}
          </div>
        </div>
      </div>
    </div>

    <!-- New quote modal -->
    <ModalBase :open="modalOpen" :title="t('quotes.newModalTitle')" size="md" @close="modalOpen = false">
      <Form
        :validation-schema="schema"
        :initial-values="initialValues"
        v-slot="{ values, setFieldValue }"
        class="space-y-4"
        @submit="onCreate"
      >
        <div class="grid grid-cols-2 gap-4">
          <FormField name="leadName" :label="t('quotes.fields.name')" :placeholder="t('quote.namePlaceholder')" />
          <FormField name="leadEmail" :label="t('quotes.fields.email')" type="email" placeholder="lead@email.com" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <FormField name="product" as="select" :label="t('quotes.fields.product')">
            <option v-for="p in PRODUCT_TYPES" :key="p" :value="p">{{ t(`products.names.${p}`) }}</option>
          </FormField>
          <FormField name="stage" as="select" :label="t('quotes.fields.stage')">
            <option v-for="s in QUOTE_STAGES" :key="s.id" :value="s.id">{{ t(`quotes.stages.${s.id}`) }}</option>
          </FormField>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <FormField name="insuredAmount" :label="t('quotes.fields.insured')" type="number" :min="0" />
          <FormField name="estimatedPremium" :label="t('quotes.fields.premium')" type="number" :min="0" />
        </div>
        <button
          type="button"
          @click="setFieldValue('estimatedPremium', estimatePremium({ product: values.product, age: 35, insuredAmount: Number(values.insuredAmount), tier: 'intermediario' }))"
          class="flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
        >
          <IconBase name="percent" :size="13" /> {{ t('quotes.autoEstimate') }}
        </button>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" @click="modalOpen = false" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {{ t('quotes.create') }}
          </button>
        </div>
      </Form>
    </ModalBase>

    <!-- Convert confirmation -->
    <ModalBase :open="convertId !== null" :title="t('quotes.convertTitle')" size="sm" @close="convertId = null">
      <p v-if="convertQuote" class="text-sm text-muted">
        {{ t('quotes.convertBody', {
          name: convertQuote.leadName,
          product: t(`products.names.${convertQuote.product}`),
          premium: formatCurrency(convertQuote.estimatedPremium, locale),
        }) }}
      </p>
      <template #footer="{ close }">
        <button type="button" @click="close" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
          {{ t('common.cancel') }}
        </button>
        <button type="button" @click="doConvert" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          {{ t('quotes.convertConfirm') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { useUiStore } from '@/stores/ui'
import { QUOTE_STAGES, PRODUCT_TYPES, estimatePremium } from '@/data/products'
import { quotesByStage } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import QuoteCard from '@/components/ins/QuoteCard.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'
import type { ProductType, QuoteStage } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('quotes.title'))

const insurance = useInsuranceStore()
const ui = useUiStore()

const dragId = ref<number | null>(null)
const overStage = ref<QuoteStage | null>(null)
const modalOpen = ref(false)
const convertId = ref<number | null>(null)

const grouped = computed(() => quotesByStage(insurance.quotes))
const convertQuote = computed(() => insurance.quotes.find((q) => q.id === convertId.value) ?? null)

const initialValues = {
  leadName: '',
  leadEmail: '',
  product: 'auto' as ProductType,
  estimatedPremium: 2400,
  insuredAmount: 80000,
  stage: 'nova' as QuoteStage,
}

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      leadName: yup.string().required(t('quotes.errors.name')),
      estimatedPremium: yup.number().min(0).required(t('quotes.errors.premium')),
      insuredAmount: yup.number().min(0).required(t('quotes.errors.insured')),
    })
  )
)

function totalFor(stage: QuoteStage) {
  return (grouped.value[stage] ?? []).reduce((s, q) => s + q.estimatedPremium, 0)
}

function handleDragStart(e: DragEvent, id: number) {
  dragId.value = id
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(id))
  }
}

function onDragOver(stage: QuoteStage, e: DragEvent) {
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
  if (overStage.value !== stage) overStage.value = stage
}

function onDragLeave(stage: QuoteStage, e: DragEvent) {
  const related = e.relatedTarget as Node | null
  if (!(e.currentTarget as HTMLElement).contains(related)) overStage.value = null
}

function onDragEnd() {
  dragId.value = null
  overStage.value = null
}

function handleDrop(stage: QuoteStage) {
  if (dragId.value != null) {
    const quote = insurance.quotes.find((q) => q.id === dragId.value)
    if (quote && quote.stage !== stage) {
      insurance.moveQuoteStage(dragId.value, stage)
      ui.notifySuccess(t('quotes.moved', { stage: t(`quotes.stages.${stage}`) }))
    }
  }
  dragId.value = null
  overStage.value = null
}

function onCreate(values: Record<string, any>, { resetForm }: { resetForm: (state?: any) => void }) {
  insurance.createQuote({
    product: values.product,
    clientId: null,
    leadName: values.leadName,
    leadEmail: values.leadEmail,
    estimatedPremium: Number(values.estimatedPremium),
    insuredAmount: Number(values.insuredAmount),
    stage: values.stage,
    summary: `${t(`products.names.${values.product}`)}`,
  })
  ui.notifySuccess(t('quotes.createdToast'))
  resetForm({ values: initialValues })
  modalOpen.value = false
}

function doConvert() {
  if (convertId.value == null) return
  const policy = insurance.convertQuoteToPolicy(convertId.value)
  convertId.value = null
  if (policy) ui.notifySuccess(t('quotes.convertedToast', { number: policy.number }))
}
</script>
