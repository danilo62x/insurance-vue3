import { defineStore } from 'pinia'
import { ref } from 'vue'
import { CLAIMS, CLIENTS, PAYMENTS, POLICIES, PREMIUM_SERIES, QUOTES } from '@/data/mock'
import { PRODUCTS, getProduct } from '@/data/products'
import type {
  Claim,
  ClaimStatus,
  Client,
  Payment,
  Policy,
  PolicyStatus,
  Product,
  Quote,
  QuoteStage,
  SeriesPoint,
} from '@/data/types'

const PRODUCT_PREFIX: Record<string, string> = {
  auto: 'AUT',
  vida: 'VID',
  residencial: 'RES',
  saude: 'SAU',
  viagem: 'VIA',
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

let policySeq = 1000
let quoteSeq = 1000
let claimSeq = 1000
const nextPolicyId = () => ++policySeq
const nextQuoteId = () => ++quoteSeq
const nextClaimId = () => ++claimSeq

export const useInsuranceStore = defineStore(
  'in-insurance',
  () => {
    const products = ref<Product[]>(PRODUCTS)
    const policies = ref<Policy[]>(POLICIES)
    const quotes = ref<Quote[]>(QUOTES)
    const claims = ref<Claim[]>(CLAIMS)
    const clients = ref<Client[]>(CLIENTS)
    const payments = ref<Payment[]>(PAYMENTS)
    const premiumSeries = ref<SeriesPoint[]>(PREMIUM_SERIES)

    // ---- Quotes (pipeline) ----
    function createQuote(
      input: Omit<Quote, 'id' | 'ref' | 'createdAt' | 'stage'> & { stage?: QuoteStage }
    ): Quote {
      const id = nextQuoteId()
      const quote: Quote = {
        ...input,
        id,
        ref: `COT-2024-${String(id).padStart(4, '0')}`,
        stage: input.stage ?? 'nova',
        createdAt: today(),
      }
      quotes.value = [quote, ...quotes.value]
      return quote
    }

    function moveQuoteStage(id: number, stage: QuoteStage) {
      quotes.value = quotes.value.map((q) => (q.id === id ? { ...q, stage } : q))
    }

    function convertQuoteToPolicy(id: number): Policy | null {
      const quote = quotes.value.find((q) => q.id === id)
      if (!quote) return null

      // Ensure a client exists for the lead.
      let clientId = quote.clientId
      let clientList = clients.value
      if (clientId == null) {
        const newId = Math.max(0, ...clientList.map((c) => c.id)) + 1
        const handle = quote.leadName.toLowerCase().replace(/[^a-z]+/g, '.')
        const client: Client = {
          id: newId,
          name: quote.leadName,
          kind: 'pf',
          email: quote.leadEmail || `${handle}@email.com`,
          phone: '(11) 90000-0000',
          document: '000.000.000-00',
          city: 'São Paulo',
          uf: 'SP',
          since: today(),
        }
        clientList = [client, ...clientList]
        clientId = newId
      }

      const start = today()
      const end = new Date()
      end.setFullYear(end.getFullYear() + 1)
      const product = getProduct(quote.product)
      const count = quote.product === 'viagem' ? 1 : 12
      const each = Math.round((quote.estimatedPremium / count) * 100) / 100
      const pid = nextPolicyId()
      const policy: Policy = {
        id: pid,
        number: `${PRODUCT_PREFIX[quote.product]}-2024-${String(pid).padStart(5, '0')}`,
        product: quote.product,
        clientId,
        startDate: start,
        endDate: end.toISOString().slice(0, 10),
        status: 'ativa',
        premium: quote.estimatedPremium,
        insuredAmount: quote.insuredAmount,
        installments: Array.from({ length: count }, (_, i) => {
          const d = new Date(start)
          d.setMonth(d.getMonth() + i)
          return { number: i + 1, dueDate: d.toISOString().slice(0, 10), amount: each, paid: i === 0 }
        }),
        coverages: product.coverages.map((c) => c.key),
      }

      clients.value = clientList
      policies.value = [policy, ...policies.value]
      quotes.value = quotes.value.map((q) => (q.id === id ? { ...q, stage: 'aceita', clientId } : q))
      return policy
    }

    // ---- Policies ----
    function setPolicyStatus(id: number, status: PolicyStatus) {
      policies.value = policies.value.map((p) => (p.id === id ? { ...p, status } : p))
    }

    // ---- Claims ----
    function openClaim(
      input: Omit<Claim, 'id' | 'number' | 'timeline' | 'status'> & { status?: ClaimStatus }
    ): Claim {
      const id = nextClaimId()
      const status = input.status ?? 'aberto'
      const claim: Claim = {
        ...input,
        id,
        number: `SIN-2024-${String(id).padStart(4, '0')}`,
        status,
        timeline: [
          { status: 'registrado', date: today(), note: 'opened' },
          { status, date: today(), note: status },
        ],
      }
      claims.value = [claim, ...claims.value]
      return claim
    }

    function setClaimStatus(id: number, status: ClaimStatus, note?: string) {
      claims.value = claims.value.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              timeline: [...c.timeline, { status, date: today(), note: note ?? status }],
            }
          : c
      )
    }

    function reset() {
      products.value = PRODUCTS
      policies.value = POLICIES
      quotes.value = QUOTES
      claims.value = CLAIMS
      clients.value = CLIENTS
      payments.value = PAYMENTS
      premiumSeries.value = PREMIUM_SERIES
    }

    return {
      products,
      policies,
      quotes,
      claims,
      clients,
      payments,
      premiumSeries,
      createQuote,
      moveQuoteStage,
      convertQuoteToPolicy,
      setPolicyStatus,
      openClaim,
      setClaimStatus,
      reset,
    }
  },
  {
    persist: {
      key: 'in-insurance',
      pick: ['policies', 'quotes', 'claims', 'clients'],
    },
  }
)
