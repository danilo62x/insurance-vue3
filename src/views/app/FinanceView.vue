<template>
  <div>
    <PageHeader :title="t('finance.title')" :subtitle="t('finance.subtitle')" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('finance.kpi.received')" :value="formatCurrency(totals.premiumsPaid, locale)" icon="check-circle" accent="success" />
      <KpiCard :title="t('finance.kpi.pending')" :value="formatCurrency(totals.premiumsPending, locale)" icon="clock" accent="warning" />
      <KpiCard :title="t('finance.kpi.overdue')" :value="formatCurrency(totals.premiumsOverdue, locale)" icon="alert-triangle" accent="error" />
      <KpiCard :title="t('finance.kpi.commissions')" :value="formatCurrency(totals.commissions, locale)" icon="percent" accent="brand" />
    </div>

    <div class="mt-6 surface-card rounded-2xl border p-5 shadow-theme-sm">
      <Tabs v-model="tab" :tabs="tabItems">
        <template #tab-0>
          <DataTable :columns="columns" :data="premiums" :page-size="8" />
        </template>
        <template #tab-1>
          <DataTable :columns="columns" :data="commissions" :page-size="8" />
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { financeTotals, clientName, policyNumber } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/ins/KpiCard.vue'
import Badge from '@/components/ui/Badge.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import type { Payment, PaymentStatus } from '@/data/types'

const STATUS_COLOR: Record<PaymentStatus, 'success' | 'warning' | 'error'> = {
  pago: 'success',
  pendente: 'warning',
  atrasado: 'error',
}

const { t, locale } = useI18n()
usePageTitle(() => t('finance.title'))

const insurance = useInsuranceStore()
const tab = ref(0)

const totals = computed(() => financeTotals(insurance.payments))
const premiums = computed(() => insurance.payments.filter((p) => p.kind === 'premio'))
const commissions = computed(() => insurance.payments.filter((p) => p.kind === 'comissao'))

const tabItems = computed<TabItem[]>(() => [
  { label: t('finance.tabs.premiums'), icon: 'dollar' },
  { label: t('finance.tabs.commissions'), icon: 'percent' },
])

const columns = computed<ColumnDef<Payment, any>[]>(() => [
  {
    accessorKey: 'policyId',
    header: t('finance.columns.policy'),
    cell: (c) => h('span', { class: 'font-medium text-heading' }, policyNumber(insurance.policies, c.getValue() as number)),
  },
  {
    accessorKey: 'clientId',
    header: t('finance.columns.client'),
    cell: (c) => clientName(insurance.clients, c.getValue() as number),
  },
  {
    accessorKey: 'date',
    header: t('finance.columns.date'),
    cell: (c) => h('span', { class: 'text-muted' }, formatDate(c.getValue() as string, locale.value)),
  },
  {
    accessorKey: 'amount',
    header: t('finance.columns.amount'),
    cell: (c) => h('span', { class: 'tabular-nums text-heading' }, formatCurrency(c.getValue() as number, locale.value)),
  },
  {
    accessorKey: 'status',
    header: t('finance.columns.status'),
    cell: (c) => h(Badge, { color: STATUS_COLOR[c.getValue() as PaymentStatus] }, () => t(`finance.statuses.${c.getValue() as string}`)),
  },
])
</script>
