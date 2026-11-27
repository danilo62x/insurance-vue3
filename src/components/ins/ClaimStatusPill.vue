<template>
  <Badge :color="cfg.color" :icon="cfg.icon">{{ t(`claims.statuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { ClaimStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const props = defineProps<{ status: ClaimStatus }>()
const { t } = useI18n()

const CLAIM_MAP: Record<ClaimStatus, { color: Color; icon: string }> = {
  aberto: { color: 'brand', icon: 'file-text' },
  analise: { color: 'warning', icon: 'clock' },
  aprovado: { color: 'success', icon: 'thumbs-up' },
  negado: { color: 'error', icon: 'x-circle' },
  pago: { color: 'success', icon: 'check-circle' },
}

const cfg = computed(() => CLAIM_MAP[props.status])
</script>
