<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ChevronRight, Headphones, LockKeyhole } from 'lucide-vue-next'
import FormField from '@/components/FormField.vue'
import AuthPassword from '@/components/auth/AuthPassword.vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

defineProps<{ hint: string; submitLabel: string; error?: string; loading?: boolean }>()
defineEmits<{ submit: [] }>()
const email = defineModel<string>('email', { required: true })
const password = defineModel<string>('password', { required: true })
const { t } = useI18n()
</script>

<template>
  <div class="trade-grid">
    <form class="trade-panel trade-stack" @submit.prevent="$emit('submit')">
      <h2 class="trade-title flex items-center gap-2">
        <LockKeyhole class="size-5 shrink-0 text-primary" aria-hidden="true" />{{ hint }}
      </h2>
      <div class="grid items-start gap-[17px] sm:grid-cols-2">
        <FormField v-slot="{ id }" :label="t('trade.email')">
          <Input :id="id" v-model="email" type="email" autocomplete="email" required :placeholder="t('guestOrders.emailPlaceholder')" />
        </FormField>
        <AuthPassword v-model="password" :label="t('guestOrders.passwordPlaceholder')"
          :placeholder="t('guestOrders.passwordPlaceholder')" autocomplete="current-password" />
        <slot />
        <Button type="submit" class="trade-primary w-full self-end" :class="{ 'sm:col-span-full': !$slots.default }" :disabled="loading">
          {{ loading ? t('guestOrders.searching') : submitLabel }}<ChevronRight aria-hidden="true" />
        </Button>
      </div>
      <p v-if="error" role="alert" class="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{{ error }}</p>
    </form>
    <aside class="trade-panel trade-stack lg:self-stretch lg:grid-rows-[auto_1fr_auto]">
      <h2 class="trade-title">{{ t('trade.lookupHelp') }}</h2>
      <p class="text-sm leading-6 text-muted-foreground">{{ t('trade.lookupHint') }}</p>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t pt-2 [&_.trade-link]:min-h-11!">
        <slot name="links">
          <RouterLink to="/guest/orders" class="trade-link">{{ t('guestOrderDetail.backSearch') }}</RouterLink>
        </slot>
        <RouterLink to="/about" class="trade-link"><Headphones aria-hidden="true" />{{ t('about.contactUs') }}</RouterLink>
      </div>
    </aside>
  </div>
</template>
