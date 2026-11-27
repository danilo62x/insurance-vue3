<template>
  <span
    class="flex items-center justify-center rounded-lg text-white"
    :style="{ backgroundColor: p.color, width: `${box}px`, height: `${box}px` }"
  >
    <IconBase :name="p.icon" :size="size" />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getProduct } from '@/data/products'
import IconBase from '@/components/ui/IconBase.vue'
import type { ProductType } from '@/data/types'

const props = withDefaults(
  defineProps<{
    product: ProductType
    size?: number
    box?: number
  }>(),
  { size: 16, box: 32 }
)

const p = computed(() => getProduct(props.product))
</script>
