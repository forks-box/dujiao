<script setup lang="ts">
import { computed } from 'vue'
import DOMPurify from 'dompurify'
import { Headphones, Mail, MessageCircle, Origami, Send } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useFooterConfig } from '../composables/useFooterConfig'
import FooterAccount from './FooterAccount.vue'

const { t, locale } = useI18n()
const {
  config,
  brandSiteName,
  brandLogo,
  standaloneLogo,
  brandDescription,
  contact,
  contactAccounts,
  hasContact,
  footerLinks,
} = useFooterConfig()

// 条款页只读取当前语言。富文本编辑器清空后可能仍保留空段落。
const legalLinks = computed(() => ['privacy', 'terms'].filter(type => {
  const html = config.value?.legal?.[type]?.[locale.value]
  if (typeof html !== 'string' || !html.trim()) return false
  const content = DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true })
  return Boolean(content?.textContent?.trim() || content?.querySelector('img[src]'))
}))
</script>

<template>
  <footer class="border-t bg-card/90 text-[13px] text-muted-foreground [overflow-wrap:anywhere]">
    <div class="market-width flex flex-col items-center gap-3 py-6 text-center max-lg:px-14 lg:flex-row lg:justify-between lg:gap-8 lg:text-left lg:max-[87.5rem]:pr-14">
      <div class="min-w-0 max-w-xl">
        <div class="flex items-center justify-center gap-2.5 lg:justify-start">
          <img v-if="brandLogo" :src="brandLogo" alt="" class="object-contain" :class="standaloneLogo ? 'h-12' : 'h-8 max-w-[45%]'" />
          <span v-else class="grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#29b39d] to-[#0a6c5a] text-white shadow-sm">
            <Origami class="size-4.5" aria-hidden="true" />
          </span>
          <span v-if="!standaloneLogo" class="text-lg font-bold tracking-tight text-foreground">{{ brandSiteName }}</span>
        </div>
        <p class="mt-2 text-balance leading-5">{{ brandDescription || t('footer.description') }}</p>
      </div>

      <div v-if="hasContact" role="group" :aria-label="t('footer.contact')"
        class="contacts flex min-w-0 max-w-72 flex-wrap items-center justify-center gap-2 sm:max-w-xl">
        <FooterAccount
          v-for="account in contactAccounts"
          :key="account.label"
          :label="t(account.label)"
          :value="account.value"
          class="gap-3 rounded-xl bg-secondary/70 py-1.5 pl-3 pr-1 text-left"
        />
        <a v-if="contact?.telegram" :href="contact.telegram" target="_blank" rel="noopener noreferrer">
          <Send aria-hidden="true" />{{ t('personalCenter.reseller.siteConfig.fields.telegram') }}
        </a>
        <a v-if="contact?.whatsapp" :href="contact.whatsapp" target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden="true" />{{ t('personalCenter.reseller.siteConfig.fields.whatsapp') }}
        </a>
        <a v-if="contact?.email" :href="`mailto:${contact.email}`">
          <Mail aria-hidden="true" />{{ t('footer.email') }}
        </a>
        <a v-if="contact?.support_url" :href="contact.support_url"
          :target="contact.support_url.startsWith('https://') ? '_blank' : undefined" rel="noopener noreferrer">
          <Headphones aria-hidden="true" />{{ t('footer.supportUrl') }}
        </a>
      </div>

      <div v-if="legalLinks.length || footerLinks.length"
        class="footer-links flex min-w-0 max-w-xl flex-wrap items-center justify-center gap-x-5 font-medium text-foreground lg:justify-end lg:text-right">
        <RouterLink v-for="type in legalLinks" :key="type" :to="`/${type}`">{{ t(`footer.${type}`) }}</RouterLink>
        <template v-for="link in footerLinks" :key="link.name">
          <a v-if="link.url" :href="link.url" target="_blank" rel="noopener noreferrer">{{ link.name }}</a>
          <span v-else>{{ link.name }}</span>
        </template>
      </div>
    </div>
  </footer>
</template>

<style scoped>
@reference "../style.css";

.footer-links a,
.contacts a {
  @apply inline-flex min-h-10 items-center transition-colors hover:text-primary focus-visible:outline-primary lg:min-h-8;
}
.contacts a {
  @apply justify-center gap-1.5 rounded-full bg-secondary/70 px-3 font-medium hover:bg-secondary max-sm:basis-28;
}
.contacts svg {
  @apply size-4 text-primary;
}
</style>
