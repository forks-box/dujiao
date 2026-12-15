<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import ImageCaptcha from '@/components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '@/components/captcha/TurnstileCaptcha.vue'
import AuthEmailCode from '@/components/auth/AuthEmailCode.vue'
import AuthPassword from '@/components/auth/AuthPassword.vue'
import AuthSubmit from '@/components/auth/AuthSubmit.vue'
import FormField from '@/components/FormField.vue'
import { useRegister } from '@/composables/useRegister'
import { usePageSeo } from '@/composables/usePageSeo'

const { t } = useI18n()
const {
  userAuthStore, email, emailLocalPart, selectedEmailDomain, password, code, agreed, inviteCode, inviteOnlyEnabled, loginLink,
  passwordStrength, error, sending, countdown,
  captchaPayload, turnstileToken, imageCaptchaRef, turnstileRef,
  captchaProvider, sendCodeCaptchaEnabled, turnstileSiteKey,
  registrationEnabled, emailVerificationEnabled, emailDomainAllowlistEnabled, allowedEmailDomains, emailDomainSelectionRequired,
  touchRegistrationEmail, formValidation, handleCaptchaConfigStale, handleSendCode, handleRegister,
} = useRegister()

usePageSeo({ title: () => t('auth.register.title') })
const emailHint = computed(() => {
  if (emailDomainSelectionRequired.value) return t('auth.register.emailDomainSelectHint')
  if (emailDomainAllowlistEnabled.value) return t('auth.register.noAllowedEmailDomainsHint')
  return undefined
})

void imageCaptchaRef
void turnstileRef
</script>

<template>
  <section>
    <h1>{{ t('auth.register.heading') }}</h1>
    <p v-if="!registrationEnabled">{{ t('auth.register.registrationDisabled') }}</p>
    <div class="auth-switch">
      {{ t('auth.register.existing') }}
      <RouterLink :to="loginLink" class="ml-1">{{ t('auth.register.signIn') }}</RouterLink>
    </div>

    <form v-if="registrationEnabled" class="auth-form" @submit.prevent="handleRegister">
      <FormField v-if="inviteOnlyEnabled" :label="t('auth.invite.codeLabel')" :hint="t('auth.invite.registerHint')">
        <template #default="{ id, describedBy }">
          <Input :id="id" v-model="inviteCode" name="invite" required autocomplete="off"
            :aria-describedby="describedBy" :placeholder="t('auth.invite.codePlaceholder')" />
        </template>
      </FormField>

      <FormField :label="t('auth.register.emailLabel')" :error="formValidation.getError('email')" :hint="emailHint">
        <template #default="{ id, hasError, describedBy }">
          <div v-if="emailDomainSelectionRequired" class="flex gap-2 max-[360px]:flex-col">
            <div class="min-w-0 flex-1">
              <Input :id="id" v-model="emailLocalPart" name="email" autocomplete="username" required
                autocapitalize="none" :spellcheck="false" :aria-invalid="hasError" :aria-describedby="describedBy"
                :placeholder="t('auth.register.emailLocalPlaceholder')" @blur="touchRegistrationEmail" />
            </div>
            <Select v-model="selectedEmailDomain">
              <SelectTrigger class="min-[361px]:max-w-[46%]" :aria-label="t('auth.register.domain')">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="domain in allowedEmailDomains" :key="domain" :value="domain">@{{ domain }}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Input v-else :id="id" v-model="email" type="email" name="email" autocomplete="username" required
            autocapitalize="none" :spellcheck="false" :aria-invalid="hasError" :aria-describedby="describedBy"
            :placeholder="t('auth.register.emailPlaceholder')" @blur="touchRegistrationEmail" />
        </template>
      </FormField>

      <template v-if="emailVerificationEnabled">
        <div v-if="sendCodeCaptchaEnabled">
          <p class="auth-label">{{ t('auth.common.captchaLabel') }}</p>
          <ImageCaptcha v-if="captchaProvider === 'image'" ref="imageCaptchaRef" v-model="captchaPayload"
            :disabled="sending || countdown > 0" @config-stale="handleCaptchaConfigStale" />
          <TurnstileCaptcha v-else-if="captchaProvider === 'turnstile'" ref="turnstileRef"
            v-model="turnstileToken" :site-key="turnstileSiteKey" />
        </div>
        <AuthEmailCode v-model="code" :sending="sending" :countdown="countdown" :disabled="userAuthStore.loading" @send="handleSendCode" />
      </template>

      <AuthPassword v-model="password" autocomplete="new-password" :label="t('auth.register.passwordLabel')"
        :placeholder="t('auth.register.passwordPlaceholder')" :error="formValidation.getError('password')"
        :strength="passwordStrength" @blur="formValidation.touchField('password', password)" />

      <label class="flex cursor-pointer items-start gap-2.5 text-[13px] leading-5 text-ink-secondary">
        <Checkbox v-model="agreed" class="mt-0.5" />
        <span>
          {{ t('auth.register.agreementPrefix') }}
          <RouterLink to="/privacy" target="_blank" rel="noopener noreferrer">{{ t('footer.privacy') }}</RouterLink>
          {{ t('auth.register.agreementAnd') }}
          <RouterLink to="/terms" target="_blank" rel="noopener noreferrer">{{ t('footer.terms') }}</RouterLink>
        </span>
      </label>
      <Alert v-if="error" variant="destructive"><AlertDescription>{{ error }}</AlertDescription></Alert>
      <AuthSubmit :loading="userAuthStore.loading && !sending" :disabled="sending"
        :label="t('auth.register.create')" :pending-label="t('auth.register.creating')" />
    </form>
  </section>
</template>
