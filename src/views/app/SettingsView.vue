<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />

    <div class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <Tabs v-model="tab" :tabs="tabItems">
        <!-- Profile -->
        <template #tab-0>
          <Form :initial-values="profileInitial" class="max-w-lg space-y-5" @submit="onSaveProfile">
            <FormField name="name" :label="t('settings.profile.name')" />
            <FormField name="email" :label="t('settings.profile.email')" type="email" />
            <FormField name="role" :label="t('settings.profile.role')" />
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.profile.language') }}</label>
              <select
                :value="locale"
                @change="setLanguage(($event.target as HTMLSelectElement).value as any)"
                class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              >
                <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
              </select>
            </div>
            <div class="flex items-center justify-between rounded-xl border border-themed p-4">
              <div>
                <p class="text-sm font-medium text-heading">{{ t('settings.profile.darkMode') }}</p>
                <p class="text-xs text-muted">{{ t('settings.profile.darkModeHint') }}</p>
              </div>
              <SwitchToggle :model-value="ui.darkMode" @update:model-value="ui.setDarkMode" />
            </div>
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </Form>
        </template>

        <!-- Brokerage -->
        <template #tab-1>
          <Form :initial-values="brokerageInitial" class="max-w-lg space-y-5" @submit="onSave">
            <FormField name="brokerage" :label="t('settings.brokerage.name')" />
            <FormField name="susep" :label="t('settings.brokerage.susep')" />
            <FormField name="phone" :label="t('settings.brokerage.phone')" />
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </Form>
        </template>

        <!-- Products -->
        <template #tab-2>
          <div class="space-y-3">
            <p class="text-sm text-muted">{{ t('settings.products.hint') }}</p>
            <div v-for="p in insurance.products" :key="p.type" class="flex items-center gap-4 rounded-xl border border-themed p-4">
              <ProductIcon :product="p.type" :box="40" :size="20" />
              <div class="flex-1">
                <p class="text-sm font-medium text-heading">{{ t(`products.names.${p.type}`) }}</p>
                <p class="text-xs text-muted">
                  {{ formatCurrency(p.premiumFrom, locale) }} – {{ formatCurrency(p.premiumTo, locale) }} {{ t('common.perMonth') }}
                </p>
              </div>
              <SwitchToggle :model-value="true" @update:model-value="() => ui.notifySuccess(t('settings.savedToast'))" />
            </div>
          </div>
        </template>

        <!-- Notifications -->
        <template #tab-3>
          <div class="max-w-lg space-y-3">
            <div v-for="key in notifKeys" :key="key" class="flex items-center justify-between rounded-xl border border-themed p-4">
              <div>
                <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${key}.title`) }}</p>
                <p class="text-xs text-muted">{{ t(`settings.notifications.${key}.desc`) }}</p>
              </div>
              <SwitchToggle v-model="notifs[key]" />
            </div>
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Form } from 'vee-validate'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useInsuranceStore } from '@/stores/insurance'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import ProductIcon from '@/components/ins/ProductIcon.vue'
import FormField from '@/components/ui/FormField.vue'
import { LANGUAGES, setLanguage } from '@/i18n'

const { t, locale } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()
const insurance = useInsuranceStore()

const tab = ref(0)
const notifKeys = ['newQuotes', 'claimUpdates', 'renewals', 'marketing'] as const
const notifs = reactive<Record<(typeof notifKeys)[number], boolean>>({
  newQuotes: true,
  claimUpdates: true,
  renewals: true,
  marketing: false,
})

const tabItems = computed<TabItem[]>(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.brokerage'), icon: 'building' },
  { label: t('settings.tabs.products'), icon: 'layers' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
])

const profileInitial = { name: auth.user?.name ?? '', email: auth.user?.email ?? '', role: auth.user?.role ?? '' }
const brokerageInitial = { brokerage: auth.user?.brokerage ?? '', susep: 'SUSEP 204-1', phone: '0800 123 4567' }

function onSaveProfile(values: Record<string, any>) {
  auth.updateProfile(values)
  ui.notifySuccess(t('settings.savedToast'))
}

function onSave() {
  ui.notifySuccess(t('settings.savedToast'))
}
</script>
