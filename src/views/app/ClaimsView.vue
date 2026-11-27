<template>
  <div>
    <PageHeader :title="t('claims.title')" :subtitle="t('claims.subtitle')" />

    <div class="space-y-5">
      <FilterBar
        :query="filters.query"
        :product="filters.product"
        :status="filters.status"
        :statuses="CLAIM_STATUSES"
        status-ns="claims"
        @change="(patch) => Object.assign(filters, patch)"
        @reset="resetFilters"
      />

      <DataTable :columns="columns" :data="filtered" :page-size="8" :searchable="false" />
    </div>

    <Drawer :open="selected !== null" :title="selected?.number" width="max-w-lg" @close="selectedId = null">
      <div v-if="selected" class="space-y-6">
        <div class="flex items-center gap-3">
          <ProductIcon :product="selected.product" :box="44" :size="22" />
          <div>
            <p class="text-base font-semibold text-heading">{{ t(`claims.types.${selected.type}`) }}</p>
            <p class="text-sm text-muted">{{ clientName(insurance.clients, selected.clientId) }}</p>
          </div>
          <span class="ml-auto"><ClaimStatusPill :status="selected.status" /></span>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <Info :label="t('claims.columns.amount')" :value="formatCurrency(selected.amount, locale)" />
          <Info :label="t('claims.columns.date')" :value="formatDate(selected.date, locale)" />
          <Info :label="t('claims.detail.policy')" :value="policyNumber(insurance.policies, selected.policyId)" />
          <Info :label="t('claims.detail.product')" :value="t(`products.names.${selected.product}`)" />
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('claims.detail.documents') }}</h4>
          <ul class="space-y-2">
            <li v-for="doc in selected.documents" :key="doc" class="flex items-center gap-2 rounded-lg border border-themed px-3 py-2 text-sm text-body">
              <IconBase name="file-text" :size="16" class="text-muted" />
              <span class="flex-1 truncate">{{ doc }}</span>
              <IconBase name="download" :size="15" class="text-muted" />
            </li>
          </ul>
        </div>

        <div>
          <h4 class="mb-4 text-sm font-semibold text-heading">{{ t('claims.detail.timeline') }}</h4>
          <ClaimTimeline :events="selected.timeline" />
        </div>

        <div v-if="NEXT[selected.status].length > 0" class="flex flex-wrap gap-2 border-t border-themed pt-4">
          <button
            v-for="next in NEXT[selected.status]"
            :key="next"
            type="button"
            @click="advance(next)"
            :class="`flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition ${
              next === 'negado' ? 'bg-error-500 hover:bg-error-600' : 'bg-brand-500 hover:bg-brand-600'
            }`"
          >
            <IconBase :name="next === 'negado' ? 'x' : 'arrow-right'" :size="16" />
            {{ t(`claims.actions.${next}`) }}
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
import { filterClaims, EMPTY_CLAIM_FILTERS, clientName, policyNumber, type ClaimFilters } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ins/FilterBar.vue'
import ProductIcon from '@/components/ins/ProductIcon.vue'
import ClaimStatusPill from '@/components/ins/ClaimStatusPill.vue'
import ClaimTimeline from '@/components/ins/ClaimTimeline.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Drawer from '@/components/ui/Drawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Info from './InfoCell.vue'
import type { Claim, ClaimStatus } from '@/data/types'

const CLAIM_STATUSES: ClaimStatus[] = ['aberto', 'analise', 'aprovado', 'negado', 'pago']

/** Allowed forward transitions for the action buttons. */
const NEXT: Record<ClaimStatus, ClaimStatus[]> = {
  aberto: ['analise'],
  analise: ['aprovado', 'negado'],
  aprovado: ['pago'],
  negado: [],
  pago: [],
}

const { t, locale } = useI18n()
usePageTitle(() => t('claims.title'))

const insurance = useInsuranceStore()
const ui = useUiStore()

const filters = reactive<ClaimFilters>({ ...EMPTY_CLAIM_FILTERS })
const selectedId = ref<number | null>(null)

const filtered = computed(() => filterClaims(insurance.claims, insurance.clients, filters))
const selected = computed(() => insurance.claims.find((c) => c.id === selectedId.value) ?? null)

function resetFilters() {
  Object.assign(filters, EMPTY_CLAIM_FILTERS)
}

function advance(next: ClaimStatus) {
  if (!selected.value) return
  insurance.setClaimStatus(selected.value.id, next)
  ui.notifySuccess(t('claims.statusUpdated', { status: t(`claims.statuses.${next}`) }))
}

const columns = computed<ColumnDef<Claim, any>[]>(() => [
  {
    accessorKey: 'number',
    header: t('claims.columns.number'),
    cell: (c) => h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
  },
  {
    accessorKey: 'clientId',
    header: t('claims.columns.client'),
    cell: (c) => clientName(insurance.clients, c.getValue() as number),
  },
  {
    accessorKey: 'product',
    header: t('claims.columns.product'),
    cell: (c) =>
      h('span', { class: 'flex items-center gap-2' }, [
        h(ProductIcon, { product: c.getValue() as Claim['product'], box: 26, size: 14 }),
        t(`products.names.${c.getValue() as string}`),
      ]),
  },
  {
    accessorKey: 'type',
    header: t('claims.columns.type'),
    cell: (c) => t(`claims.types.${c.getValue() as string}`),
  },
  {
    accessorKey: 'amount',
    header: t('claims.columns.amount'),
    cell: (c) => h('span', { class: 'tabular-nums' }, formatCurrency(c.getValue() as number, locale.value)),
  },
  {
    accessorKey: 'date',
    header: t('claims.columns.date'),
    cell: (c) => h('span', { class: 'text-muted' }, formatDate(c.getValue() as string, locale.value)),
  },
  {
    accessorKey: 'status',
    header: t('claims.columns.status'),
    cell: (c) => h(ClaimStatusPill, { status: c.getValue() as ClaimStatus }),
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
            selectedId.value = c.row.original.id
          },
        },
        h(IconBase, { name: 'chevron-right', size: 18 })
      ),
  },
])
</script>
