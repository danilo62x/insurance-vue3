<template>
  <div class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-4xl font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-4 text-lg text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
      <div class="space-y-4">
        <div v-for="c in CHANNELS" :key="c.key" class="surface-card flex items-start gap-4 rounded-2xl border p-5 shadow-theme-sm">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="c.icon" :size="20" />
          </span>
          <div>
            <p class="text-sm font-semibold text-heading">{{ t(`contact.channels.${c.key}`) }}</p>
            <p class="mt-0.5 text-sm text-muted">{{ c.value }}</p>
          </div>
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
        <Form :validation-schema="schema" :initial-values="{ name: '', email: '', subject: 'cotacao', message: '' }" class="space-y-5" @submit="onSubmit">
          <div class="grid gap-5 sm:grid-cols-2">
            <FormField name="name" :label="t('contact.name')" :placeholder="t('quote.namePlaceholder')" />
            <FormField name="email" :label="t('contact.email')" type="email" placeholder="seu@email.com" />
          </div>
          <FormField name="subject" as="select" :label="t('contact.subject')">
            <option value="cotacao">{{ t('contact.subjects.quote') }}</option>
            <option value="sinistro">{{ t('contact.subjects.claim') }}</option>
            <option value="suporte">{{ t('contact.subjects.support') }}</option>
            <option value="outro">{{ t('contact.subjects.other') }}</option>
          </FormField>
          <FormField name="message" as="textarea" :rows="5" :label="t('contact.message')" :placeholder="t('contact.messagePlaceholder')" />
          <button
            type="submit"
            class="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <IconBase name="send" :size="16" /> {{ t('contact.send') }}
          </button>
        </Form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('nav.contact'))
const ui = useUiStore()

const CHANNELS = [
  { icon: 'phone-call', key: 'phone', value: '0800 123 4567' },
  { icon: 'mail', key: 'email', value: 'contato@segurosbrasil.com.br' },
  { icon: 'map-pin', key: 'address', value: 'Av. Paulista, 1000 — São Paulo, SP' },
]

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('contact.errors.name')),
      email: yup.string().email(t('contact.errors.email')).required(t('contact.errors.email')),
      message: yup.string().min(10, t('contact.errors.message')).required(t('contact.errors.message')),
    })
  )
)

function onSubmit(_values: Record<string, any>, { resetForm }: { resetForm: (state?: any) => void }) {
  ui.notifySuccess(t('contact.sentToast'))
  resetForm({ values: { name: '', email: '', subject: 'cotacao', message: '' } })
}
</script>
