<script setup lang="ts">
import { Headphones, ShieldCheck, Users } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../stores/app'
import { useFooterConfig } from '../composables/useFooterConfig'
import FooterAccount from './FooterAccount.vue'

defineProps<{ title: string; text: string }>()

const { t } = useI18n()
const appStore = useAppStore()
const { contactAccounts, contact, hasContact } = useFooterConfig()
const groupNumber = (import.meta.env.VITE_CONTACT_QQ_GROUP || '').trim()
</script>

<template>
  <section class="theme-float min-w-0 rounded-xl bg-card p-5 [overflow-wrap:anywhere] sm:p-7">
    <h2 class="flex items-center gap-2.5 text-lg font-bold">
      <Headphones class="size-5 shrink-0 text-primary" aria-hidden="true" />{{ title }}
    </h2>
    <p v-if="contactAccounts.length" class="mt-3 text-[15px] leading-6 text-muted-foreground">{{ t('about.accountHint') }}</p>
    <div v-if="hasContact" class="mt-4 flex flex-wrap items-center gap-2">
      <FooterAccount v-for="account in contactAccounts" :key="account.label"
        :label="t(account.label)" :value="account.value" class="flex-1 basis-40 rounded-xl bg-secondary/70 py-2 pl-3 pr-1" />
      <a v-if="contact?.telegram" :href="contact.telegram" target="_blank" rel="noopener noreferrer"
        class="text-sm font-medium text-primary hover:underline">{{ t('personalCenter.reseller.siteConfig.fields.telegram') }}</a>
      <a v-if="contact?.whatsapp" :href="contact.whatsapp" target="_blank" rel="noopener noreferrer"
        class="text-sm font-medium text-primary hover:underline">{{ t('personalCenter.reseller.siteConfig.fields.whatsapp') }}</a>
      <a v-if="contact?.email" :href="`mailto:${contact.email}`" class="text-sm font-medium text-primary hover:underline">{{ contact.email }}</a>
      <a v-if="contact?.support_url" :href="contact.support_url" :target="contact.support_url.startsWith('https://') ? '_blank' : undefined"
        rel="noopener noreferrer" class="text-sm font-medium text-primary hover:underline">{{ t('footer.supportUrl') }}</a>
    </div>
    <p class="mt-4 whitespace-pre-line text-[15px] leading-6 text-muted-foreground">{{ text }}</p>
    <p v-if="hasContact" class="mt-2 flex items-start gap-1.5 text-sm leading-6 text-muted-foreground">
      <ShieldCheck class="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />{{ t('about.privacyHint') }}
    </p>

    <section v-if="groupNumber && appStore.config && !appStore.isResellerTenant" class="mt-5 border-t pt-5">
      <h3 class="flex items-center gap-2.5 font-bold">
        <Users class="size-5 shrink-0 text-primary" aria-hidden="true" />{{ t('about.groupTitle') }}
      </h3>
      <p class="mt-3 text-[15px] leading-7 text-muted-foreground">{{ t('about.groupText') }}</p>
      <FooterAccount :label="t('about.groupNumber')" :value="groupNumber"
        class="mt-4 rounded-xl bg-secondary/70 py-2 pl-3 pr-1" />
    </section>
  </section>
</template>
