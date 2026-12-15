<script setup lang="ts">
import { ClipboardList, ReceiptText } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const links = [
  { path: '/guest/orders', icon: ReceiptText, title: 'guestOrders.title' },
  { path: '/me/orders', icon: ClipboardList, title: 'orders.title' },
]
</script>

<template>
  <div class="market-width max-w-[84rem] pb-12 pt-[var(--market-page-top)] text-foreground">
    <header class="mb-4 flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1 sm:mb-5 sm:mt-1">
      <slot name="heading" />
      <nav :aria-label="t('footer.quickLinks')" class="flex items-center gap-3 sm:gap-2.5">
        <RouterLink
          v-for="link in links" :key="link.path" :to="link.path"
          class="inline-flex min-h-10 items-center gap-1 text-[13px] font-medium transition-colors hover:text-primary focus-visible:outline-primary sm:min-h-9 sm:gap-2 sm:rounded-full sm:border sm:border-border/75 sm:bg-card sm:px-4 sm:text-sm sm:hover:border-primary/40"
        >
          <component :is="link.icon" class="size-4 text-[var(--market-green)]" aria-hidden="true" />
          {{ t(link.title) }}
        </RouterLink>
      </nav>
    </header>
    <slot />
  </div>
</template>
