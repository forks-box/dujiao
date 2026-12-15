<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ChevronRight, LockKeyhole } from 'lucide-vue-next'
import FormField from '@/components/FormField.vue'
import AuthPassword from '@/components/auth/AuthPassword.vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

defineProps<{ title: string; hint: string; submitLabel: string; error?: string; loading?: boolean }>()
defineEmits<{ submit: [] }>()
const email = defineModel<string>('email', { required: true })
const password = defineModel<string>('password', { required: true })
const { t } = useI18n()
</script>

<template>
  <form class="trade-panel trade-stack mx-auto w-full max-w-[480px] sm:my-8" @submit.prevent="$emit('submit')">
    <header class="flex items-center gap-3">
      <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <LockKeyhole class="size-5" aria-hidden="true" />
      </span>
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ title }}</h1>
        <p class="mt-1 text-[13px] text-muted-foreground">{{ hint }}</p>
      </div>
    </header>
    <FormField v-slot="{ id }" :label="t('trade.email')">
      <Input :id="id" v-model="email" type="email" autocomplete="email" required :placeholder="t('guestOrders.emailPlaceholder')" />
    </FormField>
    <AuthPassword v-model="password" :label="t('guestOrders.passwordPlaceholder')"
      :placeholder="t('guestOrders.passwordPlaceholder')" autocomplete="current-password" />
    <slot />
    <p v-if="error" role="alert" class="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{{ error }}</p>
    <Button type="submit" class="trade-primary w-full" :disabled="loading">
      {{ loading ? t('guestOrders.searching') : submitLabel }}<ChevronRight aria-hidden="true" />
    </Button>
    <div class="trade-row border-t pt-2">
      <slot name="links">
        <RouterLink to="/guest/orders" class="trade-link">{{ t('guestOrderDetail.backSearch') }}</RouterLink>
      </slot>
      <RouterLink to="/about" class="trade-link">{{ t('about.contactUs') }}</RouterLink>
    </div>
  </form>
</template>
