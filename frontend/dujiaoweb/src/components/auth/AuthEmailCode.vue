<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { CircleCheck, LoaderCircle } from 'lucide-vue-next'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import FormField from '@/components/FormField.vue'

const { t } = useI18n()
const code = defineModel<string>({ required: true })
defineProps<{ sending: boolean; countdown: number; disabled: boolean }>()
defineEmits<{ send: [] }>()
</script>

<template>
  <FormField :label="t('auth.common.emailCode')" field-id="email-code">
    <template #default="{ id }">
      <div class="relative">
        <Input :id="id" v-model="code" name="code" inputmode="numeric" autocomplete="one-time-code"
          required pattern="[0-9]+" class="pr-28 tabular-nums" :placeholder="t('auth.common.codeHint')" />
        <Button type="button" variant="ghost" class="absolute inset-y-0 right-1 my-auto h-10 rounded-lg px-3 text-[13px] font-semibold text-primary hover:bg-primary-soft hover:text-primary disabled:opacity-80"
          :disabled="disabled || sending || countdown > 0" @click="$emit('send')">
          <LoaderCircle v-if="sending" class="motion-safe:animate-spin" aria-hidden="true" />
          {{ sending ? t('auth.common.sending') : countdown ? t('auth.common.resend', { seconds: countdown }) : t('auth.common.sendCode') }}
        </Button>
      </div>
      <p v-if="countdown" class="mt-2 flex items-center gap-1.5 text-xs text-primary" role="status">
        <CircleCheck class="size-3.5" aria-hidden="true" />{{ t('auth.common.sent') }}
      </p>
    </template>
  </FormField>
</template>
