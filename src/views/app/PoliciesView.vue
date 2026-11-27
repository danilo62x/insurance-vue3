<template>
  <div>
    <PageHeader :title="t('policies.title')" :subtitle="t('policies.subtitle')" />

    <div class="space-y-5">
      <FilterBar
        :query="filters.query"
        :product="filters.product"
        :status="filters.status"
        :statuses="POLICY_STATUSES"
        status-ns="policies"
        @change="(patch) => Object.assign(filters, patch)"
        @reset="resetFilters"
      />

      <DataTable :columns="columns" :data="filtered" :page-size="8" :searchable="false" />
    </div>

    <Drawer :open="selected !== null" :title="selected?.number" width="max-w-lg" @close="selected = null">
      <div v-if="selected" class="space-y-6">
        <div class="flex items-center gap-3">
          <ProductIcon :product="selected.product" :box="44" :size="22" />
          <div>
            <p class="text-base font-semibold text-heading">{{ t(`products.names.${selected.product}`) }}</p>
            <p class="text-sm text-muted">{{ clientName(insurance.clients, selected.clientId) }}</p>
          </div>
          <span class="ml-auto"><PolicyStatusPill :status="selected.status" /></span>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <Info :label="t('policies.columns.premium')" :value="formatCurrency(selected.premium, locale)" />
          <Info :label="t('policies.detail.insured')" :value="formatCurrency(selected.insuredAmount, locale)" />
          <Info :label="t('policies.detail.start')" :value="formatDate(selected.startDate, locale)" />
          <Info :label="t('policies.detail.end')" :value="formatDate(selected.endDate, locale)" />
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('products.coveragesTitle') }}</h4>
          <CoverageList :items="selected.coverages" />
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('policies.detail.installments') }}</h4>
          <ul class="divide-y divide-themed rounded-xl border border-themed">
            <li v-for="inst in selected.installments.slice(0, 6)" :key="inst.number" class="flex items-center justify-between px-4 py-2.5 text-sm">
              <span class="text-muted">{{ t('policies.detail.installment', { n: inst.number }) }}</span>
              <span class="text-body">{{ formatDate(inst.dueDate, locale) }}</span>
              <span class="tabular-nums text-heading">{{ formatCurrency(inst.amount, locale) }}</span>
              <span :class="inst.paid ? 'text-success-600 dark:text-success-500' : 'text-warning-600 dark:text-warning-500'">
                {{ inst.paid ? t('finance.statuses.pago') : t('finance.statuses.pendente') }}
              </span>
            </li>
          </ul>
        </div>

        <div v-if="policyClaims.length > 0">
          <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('policies.detail.claims') }}</h4>
          <ul class="space-y-2">
            <li v-for="cl in policyClaims" :key="cl.id" class="flex items-center justify-between rounded-lg border border-themed px-4 py-2.5 text-sm">
              <span class="font-medium text-heading">{{ cl.number }}</span>
              <span class="text-muted">{{ t(`claims.types.${cl.type}`) }}</span>
              <ClaimStatusPill :status="cl.status" />
            </li>
          </ul>
        </div>

        <div class="flex flex-wrap gap-2 border-t border-themed pt-4">
          <button
            v-if="selected.status !== 'ativa'"
            type="button"
            @click="activate"
            class="flex h-10 items-center gap-2 rounded-lg bg-success-500 px-4 text-sm font-medium text-white transition hover:bg-success-600"
          >
            <IconBase name="check" :size="16" /> {{ t('policies.activate') }}
          </button>
          <button
            v-if="selected.status !== 'cancelada'"
            type="button"
            @click="cancel"
            class="flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
          >
            <IconBase name="x" :size="16" /> {{ t('policies.cancel') }}
          </button>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, h, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { useUiStore } from '@/stores/ui'
import { filterPolicies, EMPTY_POLICY_FILTERS, clientName, claimsForPolicy, type PolicyFilters } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ins/FilterBar.vue'
import ProductIcon from '@/components/ins/ProductIcon.vue'
import PolicyStatusPill from '@/components/ins/PolicyStatusPill.vue'
import ClaimStatusPill from '@/components/ins/ClaimStatusPill.vue'
import CoverageList from '@/components/ins/CoverageList.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Drawer from '@/components/ui/Drawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Info from './InfoCell.vue'
import type { Policy, PolicyStatus } from '@/data/types'

const POLICY_STATUSES: PolicyStatus[] = ['ativa', 'pendente', 'vencida', 'cancelada']

const { t, locale } = useI18n()
usePageTitle(() => t('policies.title'))

const insurance = useInsuranceStore()
const ui = useUiStore()

const filters = reactive<PolicyFilters>({ ...EMPTY_POLICY_FILTERS })
const selected = ref<Policy | null>(null)

const filtered = computed(() => filterPolicies(insurance.policies, insurance.clients, filters))
const policyClaims = computed(() => (selected.value ? claimsForPolicy(insurance.claims, selected.value.id) : []))

function resetFilters() {
  Object.assign(filters, EMPTY_POLICY_FILTERS)
}

function activate() {
  if (!selected.value) return
  insurance.setPolicyStatus(selected.value.id, 'ativa')
  selected.value = { ...selected.value, status: 'ativa' }
  ui.notifySuccess(t('policies.activatedToast'))
}

function cancel() {
  if (!selected.value) return
  insurance.setPolicyStatus(selected.value.id, 'cancelada')
  selected.value = { ...selected.value, status: 'cancelada' }
  ui.notifySuccess(t('policies.cancelledToast'))
}

const columns = computed<ColumnDef<Policy, any>[]>(() => [
  {
    accessorKey: 'number',
    header: t('policies.columns.number'),
    cell: (c) => h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
  },
  {
    accessorKey: 'clientId',
    header: t('policies.columns.client'),
    cell: (c) => clientName(insurance.clients, c.getValue() as number),
  },
  {
    accessorKey: 'product',
    header: t('policies.columns.product'),
    cell: (c) =>
      h('span', { class: 'flex items-center gap-2' }, [
        h(ProductIcon, { product: c.getValue() as Policy['product'], box: 26, size: 14 }),
        t(`products.names.${c.getValue() as string}`),
      ]),
  },
  {
    accessorKey: 'premium',
    header: t('policies.columns.premium'),
    cell: (c) => h('span', { class: 'tabular-nums' }, formatCurrency(c.getValue() as number, locale.value)),
  },
  {
    accessorKey: 'endDate',
    header: t('policies.columns.validity'),
    cell: (c) => h('span', { class: 'text-muted' }, formatDate(c.getValue() as string, locale.value)),
  },
  {
    accessorKey: 'status',
    header: t('policies.columns.status'),
    cell: (c) => h(PolicyStatusPill, { status: c.getValue() as PolicyStatus }),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: (c) =>
      h(
        'button',
        {
          type: 'button',
          'aria-label': t('common.details'),
          class: 'rounded-lg p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800',
          onClick: () => {
            selected.value = c.row.original
          },
        },
        h(IconBase, { name: 'chevron-right', size: 18 })
      ),
  },
])
</script>
