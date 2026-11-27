import { defineStore } from 'pinia'
import { ref } from 'vue'
import { estimatePremium } from '@/data/products'
import type { QuoteDraft } from '@/data/types'

export const EMPTY_DRAFT: QuoteDraft = {
  product: 'auto',
  age: 35,
  insuredAmount: 80000,
  tier: 'intermediario',
  name: '',
  email: '',
  estimate: null,
}

/** Public quote form draft — persisted so a half-filled quote survives reloads. */
export const useQuoteDraftStore = defineStore(
  'in-quote-draft',
  () => {
    const draft = ref<QuoteDraft>({ ...EMPTY_DRAFT })

    function update(patch: Partial<QuoteDraft>) {
      draft.value = { ...draft.value, ...patch }
    }

    function compute(): number {
      const d = draft.value
      const estimate = estimatePremium({
        product: d.product,
        age: d.age,
        insuredAmount: d.insuredAmount,
        tier: d.tier,
      })
      draft.value = { ...d, estimate }
      return estimate
    }

    function reset() {
      draft.value = { ...EMPTY_DRAFT }
    }

    return { draft, update, compute, reset }
  },
  {
    persist: { key: 'in-quote-draft' },
  }
)
