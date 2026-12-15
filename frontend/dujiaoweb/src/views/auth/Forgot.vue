<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowLeft } from 'lucide-vue-next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import ImageCaptcha from '@/components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '@/components/captcha/TurnstileCaptcha.vue'
import AuthEmailCode from '@/components/auth/AuthEmailCode.vue'
import AuthPassword from '@/components/auth/AuthPassword.vue'
import AuthSubmit from '@/components/auth/AuthSubmit.vue'
import FormField from '@/components/FormField.vue'
import { useFormValidation } from '@/composables/useFormValidation'
import { useForgot } from '@/composables/useForgot'
import { usePageSeo } from '@/composables/usePageSeo'

const { t } = useI18n()
const {
  userAuthStore, loginLink, emailVerificationEnabled, email, code, newPassword, error, sending, countdown,
  captchaPayload, turnstileToken, imageCaptchaRef, turnstileRef,
  captchaProvider, sendCodeCaptchaEnabled, turnstileSiteKey,
  handleCaptchaConfigStale, handleSendCode, handleReset,
} = useForgot()

const formValidation = useFormValidation(['email'])
formValidation.addRule('email', formValidation.requiredRule())
formValidation.addRule('email', formValidation.emailRule())
formValidation.recheckOnInput('email', email)

usePageSeo({ title: () => t('auth.forgot.title') })
void imageCaptchaRef
void turnstileRef
</script>

<template>
  <section>
    <h1>{{ t('auth.forgot.title') }}</h1>
    <p>{{ t(emailVerificationEnabled ? 'auth.forgot.subtitle' : 'auth.forgot.disabled') }}</p>
    <form v-if="emailVerificationEnabled" class="auth-form" @submit.prevent="formValidation.validateAll({ email }) && handleReset()">
      <FormField :label="t('auth.forgot.emailLabel')" :error="formValidation.getError('email')">
        <template #default="{ id, hasError, describedBy }">
          <Input :id="id" v-model="email" type="email" name="email" required autocomplete="username"
            :aria-invalid="hasError" :aria-describedby="describedBy" @blur="formValidation.touchField('email', email)"
            autocapitalize="none" :spellcheck="false" :placeholder="t('auth.forgot.emailPlaceholder')" />
        </template>
      </FormField>
      <div v-if="sendCodeCaptchaEnabled">
        <p class="auth-label">{{ t('auth.common.captchaLabel') }}</p>
        <ImageCaptcha v-if="captchaProvider === 'image'" ref="imageCaptchaRef" v-model="captchaPayload"
          :disabled="sending || countdown > 0" @config-stale="handleCaptchaConfigStale" />
        <TurnstileCaptcha v-else-if="captchaProvider === 'turnstile'" ref="turnstileRef"
          v-model="turnstileToken" :site-key="turnstileSiteKey" />
      </div>
      <AuthEmailCode v-model="code" :sending="sending" :countdown="countdown" :disabled="userAuthStore.loading" @send="formValidation.validateAll({ email }) && handleSendCode()" />
      <AuthPassword v-model="newPassword" autocomplete="new-password" :label="t('auth.forgot.newPasswordLabel')"
        :placeholder="t('auth.forgot.newPasswordPlaceholder')" />
      <Alert v-if="error" variant="destructive"><AlertDescription>{{ error }}</AlertDescription></Alert>
      <AuthSubmit :loading="userAuthStore.loading && !sending" :disabled="sending"
        :label="t('auth.forgot.submit')" :pending-label="t('auth.forgot.submitting')" />
    </form>
    <div class="auth-switch mt-6">
      <RouterLink :to="loginLink" class="inline-flex items-center gap-2">
        <ArrowLeft class="size-4" aria-hidden="true" />{{ t('auth.forgot.backLogin') }}
      </RouterLink>
    </div>
  </section>
</template>
