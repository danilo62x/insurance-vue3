<template>
  <span class="inline-flex items-baseline gap-1">
    <span :class="`font-bold tabular-nums text-brand-600 dark:text-brand-400 ${text}`">
      {{ formatCurrency(amount, locale) }}
    </span>
    <span class="text-xs font-medium text-muted">
      {{ monthly ? t('common.perMonth') : t('common.perYear') }}
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatCurrency } from '@/lib/format'

const props = withDefaults(
  defineProps<{
    value: number
    monthly?: boolean
    size?: 'sm' | 'md' | 'lg'
  }>(),
  { monthly: false, size: 'md' }
)

const { t, locale } = useI18n()

const amount = computed(() => (props.monthly ? props.value / 12 : props.value))
const text = computed(() => (props.size === 'lg' ? 'text-2xl' : props.size === 'sm' ? 'text-sm' : 'text-base'))
</script>
