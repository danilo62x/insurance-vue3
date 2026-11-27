<template>
  <ol class="relative space-y-5 border-l border-themed pl-6">
    <li v-for="(ev, i) in events" :key="`${ev.status}-${i}`" class="relative">
      <span :class="`absolute -left-[34px] flex h-6 w-6 items-center justify-center rounded-full ${cfgFor(ev.status).color}`">
        <IconBase :name="cfgFor(ev.status).icon" :size="13" :stroke-width="2.2" />
      </span>
      <p :class="`text-sm font-medium ${i === events.length - 1 ? 'text-heading' : 'text-body'}`">
        {{ t(`claims.timeline.${ev.status}`) }}
      </p>
      <p class="mt-0.5 text-xs text-muted">{{ formatDate(ev.date, locale) }}</p>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import type { ClaimEvent } from '@/data/types'

defineProps<{ events: ClaimEvent[] }>()
const { t, locale } = useI18n()

const ICON: Record<string, { icon: string; color: string }> = {
  registrado: { icon: 'file-text', color: 'text-brand-500 bg-brand-50 dark:bg-brand-500/15' },
  aberto: { icon: 'folder', color: 'text-brand-500 bg-brand-50 dark:bg-brand-500/15' },
  analise: { icon: 'clock', color: 'text-warning-600 bg-warning-50 dark:bg-warning-500/15' },
  aprovado: { icon: 'thumbs-up', color: 'text-success-600 bg-success-50 dark:bg-success-500/15' },
  negado: { icon: 'x-circle', color: 'text-error-500 bg-error-50 dark:bg-error-500/15' },
  pago: { icon: 'check-circle', color: 'text-success-600 bg-success-50 dark:bg-success-500/15' },
}

function cfgFor(status: string) {
  return ICON[status] ?? ICON.aberto
}
</script>
