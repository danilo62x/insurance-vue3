<template>
  <div>
    <PageHeader :title="t('clients.title')" :subtitle="t('clients.subtitle')" />

    <DataTable :columns="columns" :data="insurance.clients" :page-size="10" />

    <Drawer :open="selected !== null" :title="selected?.name" width="max-w-lg" @close="selected = null">
      <div v-if="selected" class="space-y-6">
        <div class="flex items-center gap-4">
          <Avatar :src="selected.avatar" :name="selected.name" size="lg" />
          <div>
            <p class="text-base font-semibold text-heading">{{ selected.name }}</p>
            <p class="text-sm text-muted">{{ t(`clients.kinds.${selected.kind}`) }} · {{ selected.document }}</p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <Info :label="t('clients.columns.email')" :value="selected.email" />
          <Info :label="t('clients.detail.phone')" :value="selected.phone" />
          <Info :label="t('clients.columns.location')" :value="`${selected.city} · ${selected.uf}`" />
          <Info :label="t('clients.detail.since')" :value="formatDate(selected.since, locale)" />
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('clients.detail.policies') }} ({{ clientPolicies.length }})</h4>
          <ul class="space-y-2">
            <li v-for="p in clientPolicies" :key="p.id" class="flex items-center gap-3 rounded-lg border border-themed px-3 py-2.5 text-sm">
              <ProductIcon :product="p.product" :box="28" :size="14" />
              <span class="flex-1 font-medium text-heading">{{ p.number }}</span>
              <span class="tabular-nums text-muted">{{ formatCurrency(p.premium, locale) }}</span>
              <PolicyStatusPill :status="p.status" />
            </li>
            <li v-if="clientPolicies.length === 0" class="text-sm text-muted">{{ t('clients.detail.noPolicies') }}</li>
          </ul>
        </div>

        <div>
          <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('clients.detail.claims') }} ({{ clientClaims.length }})</h4>
          <ul class="space-y-2">
            <li v-for="cl in clientClaims" :key="cl.id" class="flex items-center gap-3 rounded-lg border border-themed px-3 py-2.5 text-sm">
              <span class="flex-1 font-medium text-heading">{{ cl.number }}</span>
              <span class="text-muted">{{ t(`claims.types.${cl.type}`) }}</span>
              <ClaimStatusPill :status="cl.status" />
            </li>
            <li v-if="clientClaims.length === 0" class="text-sm text-muted">{{ t('clients.detail.noClaims') }}</li>
          </ul>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { policiesForClient, claimsForClient } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import ProductIcon from '@/components/ins/ProductIcon.vue'
import PolicyStatusPill from '@/components/ins/PolicyStatusPill.vue'
import ClaimStatusPill from '@/components/ins/ClaimStatusPill.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Drawer from '@/components/ui/Drawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Info from './InfoCell.vue'
import type { Client } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('clients.title'))

const insurance = useInsuranceStore()
const selected = ref<Client | null>(null)

const clientPolicies = computed(() => (selected.value ? policiesForClient(insurance.policies, selected.value.id) : []))
const clientClaims = computed(() => (selected.value ? claimsForClient(insurance.claims, selected.value.id) : []))

const columns = computed<ColumnDef<Client, any>[]>(() => [
  {
    accessorKey: 'name',
    header: t('clients.columns.name'),
    cell: (c) =>
      h('span', { class: 'flex items-center gap-3' }, [
        h(Avatar, { src: c.row.original.avatar, name: c.row.original.name, size: 'sm' }),
        h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
      ]),
  },
  {
    accessorKey: 'kind',
    header: t('clients.columns.kind'),
    cell: (c) => h(Badge, { color: c.getValue() === 'pj' ? 'brand' : 'gray' }, () => t(`clients.kinds.${c.getValue() as string}`)),
  },
  {
    accessorKey: 'email',
    header: t('clients.columns.email'),
    cell: (c) => h('span', { class: 'text-muted' }, c.getValue() as string),
  },
  {
    accessorKey: 'city',
    header: t('clients.columns.location'),
    cell: (c) => `${c.getValue() as string} · ${c.row.original.uf}`,
  },
  {
    id: 'policies',
    header: t('clients.columns.policies'),
    enableSorting: false,
    cell: (c) => h('span', { class: 'tabular-nums' }, String(policiesForClient(insurance.policies, c.row.original.id).length)),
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
