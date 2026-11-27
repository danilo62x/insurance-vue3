<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')" />

    <!-- KPIs -->
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('dashboard.kpi.activePolicies')" :value="String(m.activePolicies)" icon="shield-check" accent="brand" trend="up" trend-value="6.2%" />
      <KpiCard :title="t('dashboard.kpi.premium')" :value="formatCurrency(m.totalPremium, locale)" icon="dollar" accent="success" trend="up" trend-value="4.1%" />
      <KpiCard :title="t('dashboard.kpi.openClaims')" :value="String(m.openClaims)" icon="file-text" accent="warning" :hint="t('dashboard.kpi.openClaimsHint')" />
      <KpiCard :title="t('dashboard.kpi.renewals')" :value="String(m.upcomingRenewals)" icon="calendar" accent="info" :hint="t('dashboard.kpi.renewalsHint')" />
    </div>

    <!-- Charts -->
    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm lg:col-span-2">
        <div class="mb-2 flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.premiumChartTitle') }}</h3>
        </div>
        <ApexChart type="area" :series="areaSeries" :options="areaOptions" :height="320" />
      </div>
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <h3 class="mb-2 text-base font-semibold text-heading">{{ t('dashboard.byProductTitle') }}</h3>
        <ApexChart type="donut" :series="donutSeries" :options="donutOptions" :height="320" />
      </div>
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <!-- Loss ratio -->
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.lossRatioTitle') }}</h3>
        <ApexChart type="radialBar" :series="[m.lossRatio]" :options="radialOptions" :height="260" />
        <p :class="`text-center text-sm font-medium ${lossRatioColor(m.lossRatio)}`">
          {{ m.lossRatio < 60 ? t('dashboard.lossHealthy') : m.lossRatio < 80 ? t('dashboard.lossWatch') : t('dashboard.lossHigh') }}
        </p>
      </div>

      <!-- Upcoming renewals -->
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.renewalsTitle') }}</h3>
          <RouterLink to="/app/apolices" class="text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
            {{ t('common.viewAll') }}
          </RouterLink>
        </div>
        <ul class="space-y-3">
          <li v-for="p in renewals.slice(0, 5)" :key="p.id" class="flex items-center gap-3">
            <ProductIcon :product="p.product" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{{ clientName(insurance.clients, p.clientId) }}</p>
              <p class="text-xs text-muted">{{ p.number }}</p>
            </div>
            <span class="shrink-0 text-xs font-medium text-warning-600 dark:text-warning-500">
              {{ t('dashboard.inDays', { count: daysUntil(p.endDate) }) }}
            </span>
          </li>
          <li v-if="renewals.length === 0" class="py-6 text-center text-sm text-muted">{{ t('dashboard.noRenewals') }}</li>
        </ul>
      </div>

      <!-- By-product breakdown -->
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.portfolioTitle') }}</h3>
        <ul class="space-y-3">
          <li v-for="s in byProduct" :key="s.product" class="flex items-center gap-3">
            <ProductIcon :product="s.product" />
            <div class="flex-1">
              <div class="flex items-center justify-between text-sm">
                <span class="font-medium text-heading">{{ t(`products.names.${s.product}`) }}</span>
                <span class="text-muted">{{ s.count }}</span>
              </div>
              <p class="text-xs text-muted">{{ formatCurrency(s.premium, locale) }}</p>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <!-- Recent policies -->
    <div class="mt-6 surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
      <div class="flex items-center justify-between border-b border-themed px-5 py-4">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentTitle') }}</h3>
        <RouterLink to="/app/apolices" class="text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
          {{ t('common.viewAll') }}
        </RouterLink>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="px-5 py-3 font-medium">{{ t('policies.columns.number') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('policies.columns.client') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('policies.columns.product') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('policies.columns.premium') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('policies.columns.status') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in recent" :key="p.id" class="border-b border-themed last:border-0">
              <td class="px-5 py-3 font-medium text-heading">{{ p.number }}</td>
              <td class="px-5 py-3 text-body">{{ clientName(insurance.clients, p.clientId) }}</td>
              <td class="px-5 py-3">
                <span class="flex items-center gap-2 text-body">
                  <ProductIcon :product="p.product" :box="26" :size="14" />
                  {{ t(`products.names.${p.product}`) }}
                </span>
              </td>
              <td class="px-5 py-3 tabular-nums text-body">{{ formatCurrency(p.premium, locale) }}</td>
              <td class="px-5 py-3"><PolicyStatusPill :status="p.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { metrics, premiumByProduct, upcomingRenewals, recentPolicies, clientName } from '@/data/query'
import { getProduct } from '@/data/products'
import { formatCurrency, formatCurrencyShort, formatMonth, daysUntil, lossRatioColor } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/ins/KpiCard.vue'
import ProductIcon from '@/components/ins/ProductIcon.vue'
import PolicyStatusPill from '@/components/ins/PolicyStatusPill.vue'
import ApexChart from '@/components/ui/ApexChart.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('dashboard.title'))

const insurance = useInsuranceStore()

const m = computed(() => metrics(insurance.policies, insurance.claims))
const byProduct = computed(() => premiumByProduct(insurance.policies))
const renewals = computed(() => upcomingRenewals(insurance.policies))
const recent = computed(() => recentPolicies(insurance.policies))

const areaSeries = computed(() => [
  { name: t('dashboard.premiumWritten'), data: insurance.premiumSeries.map((p) => Math.round(p.premium)) },
  { name: t('dashboard.claimsPaid'), data: insurance.premiumSeries.map((p) => Math.round(p.claims)) },
])

const areaOptions = computed<ApexOptions>(() => ({
  chart: { type: 'area', stacked: false },
  colors: ['#465fff', '#f04438'],
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
  xaxis: {
    categories: insurance.premiumSeries.map((p) => formatMonth(p.date, locale.value)),
    labels: { rotate: 0, hideOverlappingLabels: true },
  },
  yaxis: { labels: { formatter: (v: number) => formatCurrencyShort(v, locale.value) } },
}))

const donutOptions = computed<ApexOptions>(() => ({
  labels: byProduct.value.map((s) => t(`products.names.${s.product}`)),
  colors: byProduct.value.map((s) => getProduct(s.product).color),
  legend: { position: 'bottom' },
  plotOptions: { pie: { donut: { size: '68%' } } },
  dataLabels: { enabled: false },
}))
const donutSeries = computed(() => byProduct.value.map((s) => Math.round(s.premium)))

const radialOptions = computed<ApexOptions>(() => ({
  chart: { type: 'radialBar' },
  colors: [m.value.lossRatio < 60 ? '#12b76a' : m.value.lossRatio < 80 ? '#f79009' : '#f04438'],
  plotOptions: {
    radialBar: {
      hollow: { size: '62%' },
      dataLabels: {
        name: { offsetY: 22, color: '#98a2b3', fontSize: '13px' },
        value: { offsetY: -18, fontSize: '28px', fontWeight: 700, formatter: (v: number) => `${v}%` },
      },
    },
  },
  labels: [t('dashboard.lossRatio')],
}))
</script>
