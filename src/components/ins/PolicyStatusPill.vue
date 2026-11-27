<template>
  <Badge :color="cfg.color" :icon="cfg.icon">{{ t(`policies.statuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { PolicyStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const props = defineProps<{ status: PolicyStatus }>()
const { t } = useI18n()

const POLICY_MAP: Record<PolicyStatus, { color: Color; icon: string }> = {
  ativa: { color: 'success', icon: 'check-circle' },
  pendente: { color: 'warning', icon: 'clock' },
  vencida: { color: 'error', icon: 'alert-triangle' },
  cancelada: { color: 'gray', icon: 'x-circle' },
}

const cfg = computed(() => POLICY_MAP[props.status])
</script>
