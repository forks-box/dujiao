<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Clock3 } from 'lucide-vue-next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import ImageCaptcha from '@/components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '@/components/captcha/TurnstileCaptcha.vue'
import AuthSubmit from '@/components/auth/AuthSubmit.vue'
import AuthPassword from '@/components/auth/AuthPassword.vue'
import GoogleIdentityButton from '@/components/auth/GoogleIdentityButton.vue'
import FormField from '@/components/FormField.vue'
import InviteCodeDialog from '@/components/InviteCodeDialog.vue'
import { useLogin } from '@/composables/useLogin'
import { usePageSeo } from '@/composables/usePageSeo'

const { t } = useI18n()
const {
  userAuthStore, brandSiteName, email, password, rememberMe,
  step, totpMode, totpCode, recoveryCode, challengeRemainingSeconds, handleVerify2FA, cancel2FA,
  error, info, formValidation,
  loginCaptchaEnabled, captchaProvider, captchaPayload, turnstileToken, turnstileSiteKey,
  imageCaptchaRef, turnstileRef, handleCaptchaConfigStale,
  registrationEnabled, emailVerificationEnabled, inviteOnlyEnabled, registerLink, forgotLink, continueAfterLogin,
  showTelegramWidget, telegramWidgetRef, showTelegramOidc, startTelegramOidc,
  showMiniAppLoginHint, attemptingMiniAppLogin, showTelegramMiniAppEntry, openTelegramMiniAppEntry,
  googleClientID, googleButtonLocale, googleIdentityUXMode, googleRedirectLoginURI,
  prepareGoogleRedirectLogin, showGoogleLogin, showThirdPartyLogin,
  handleGoogleCredential, handleGoogleScriptError, handleLogin,
} = useLogin()

usePageSeo({ title: () => t(step.value === 'totp' ? 'auth.login.totp.title' : 'auth.login.title') })
const verificationForm = ref<HTMLFormElement>()
watch([step, totpMode], async () => {
  if (step.value !== 'totp') return
  error.value = ''
  await nextTick()
  verificationForm.value?.querySelector('input')?.focus()
}, { immediate: true })

void imageCaptchaRef
void turnstileRef
void telegramWidgetRef
</script>

<template>
  <section>
    <template v-if="step === 'totp'">
      <h1>{{ t('auth.login.totp.title') }}</h1>
      <p>{{ t(totpMode === 'code' ? 'auth.login.totp.subtitle' : 'auth.login.recoveryHint') }}</p>
      <form ref="verificationForm" class="auth-form" @submit.prevent="handleVerify2FA">
        <FormField v-if="totpMode === 'code'" :label="t('auth.login.totp.codeLabel')">
          <template #default="{ id }">
            <Input :id="id" v-model="totpCode" name="totp" inputmode="numeric" autocomplete="one-time-code"
              maxlength="6" pattern="[0-9]{6}" required class="text-center text-lg tracking-[0.4em]"
              :placeholder="t('auth.login.totp.codePlaceholder')" />
          </template>
        </FormField>
        <FormField v-else :label="t('auth.login.totp.recoveryLabel')">
          <template #default="{ id }">
            <Input :id="id" v-model="recoveryCode" name="recovery" required autocomplete="off"
              autocapitalize="none" :spellcheck="false" :placeholder="t('auth.login.totp.recoveryPlaceholder')" />
          </template>
        </FormField>
        <div class="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <span class="flex items-center gap-1.5 tabular-nums text-muted-foreground">
            <Clock3 class="size-4" aria-hidden="true" />{{ t('auth.login.totp.countdown', { seconds: challengeRemainingSeconds }) }}
          </span>
          <button type="button" class="auth-link" :disabled="userAuthStore.loading" @click="totpMode = totpMode === 'code' ? 'recovery' : 'code'">
            {{ t(totpMode === 'code' ? 'auth.login.totp.useRecovery' : 'auth.login.totp.useCode') }}
          </button>
        </div>
        <Alert v-if="error" variant="destructive"><AlertDescription>{{ error }}</AlertDescription></Alert>
        <AuthSubmit :loading="userAuthStore.loading" :label="t('auth.login.totp.submit')" :pending-label="t('auth.login.totp.verifying')" />
        <button type="button" class="auth-link justify-self-center text-sm" :disabled="userAuthStore.loading" @click="cancel2FA">
          {{ t('auth.login.totp.cancel') }}
        </button>
      </form>
    </template>

    <template v-else>
      <h1>{{ t('auth.login.welcome', { site: brandSiteName }) }}</h1>
      <div v-if="registrationEnabled" class="auth-switch">
        {{ t('auth.login.newHere') }}
        <RouterLink :to="registerLink" class="ml-1">{{ t('auth.login.signUp') }}</RouterLink>
        <p v-if="inviteOnlyEnabled" class="mt-2 text-xs">{{ t('auth.login.inviteOnlyHint') }}</p>
      </div>
      <form class="auth-form" @submit.prevent="handleLogin">
        <Alert v-if="info" class="border-primary/25 bg-primary-soft text-primary">
          <AlertDescription>{{ info }}</AlertDescription>
        </Alert>
        <FormField :label="t('auth.login.emailLabel')" :error="formValidation.getError('email')">
          <template #default="{ id, hasError, describedBy }">
            <Input :id="id" v-model="email" type="email" name="email" autocomplete="username" required
              autocapitalize="none" :spellcheck="false" :aria-invalid="hasError" :aria-describedby="describedBy"
              :placeholder="t('auth.login.emailPlaceholder')" @blur="formValidation.touchField('email', email)" />
          </template>
        </FormField>
        <AuthPassword v-model="password" autocomplete="current-password" :label="t('auth.login.passwordLabel')"
          :placeholder="t('auth.login.passwordPlaceholder')" :error="formValidation.getError('password')"
          @blur="formValidation.touchField('password', password)" />

        <div v-if="loginCaptchaEnabled">
          <p class="auth-label">{{ t('auth.common.captchaLabel') }}</p>
          <ImageCaptcha v-if="captchaProvider === 'image'" ref="imageCaptchaRef" v-model="captchaPayload"
            :disabled="userAuthStore.loading" @config-stale="handleCaptchaConfigStale" />
          <TurnstileCaptcha v-else-if="captchaProvider === 'turnstile'" ref="turnstileRef"
            v-model="turnstileToken" :site-key="turnstileSiteKey" />
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <label class="inline-flex cursor-pointer items-center gap-2.5 text-ink-secondary">
            <Checkbox v-model="rememberMe" />{{ t('auth.login.rememberMe') }}
          </label>
          <RouterLink v-if="emailVerificationEnabled" :to="forgotLink">
            {{ t('auth.login.forgot') }}
          </RouterLink>
        </div>
        <Alert v-if="error" variant="destructive"><AlertDescription>{{ error }}</AlertDescription></Alert>
        <AuthSubmit :loading="userAuthStore.loading" :label="t('auth.login.submit')" :pending-label="t('auth.login.submitting')" />
        <div v-if="showThirdPartyLogin" class="space-y-4 pt-1">
          <div class="flex items-center gap-3 text-xs text-muted-foreground">
            <span class="h-px flex-1 border-t border-gray-200/80 dark:border-white/10"></span>
            <span>{{ t('auth.login.socialOr') }}</span>
            <span class="h-px flex-1 border-t border-gray-200/80 dark:border-white/10"></span>
          </div>
          <div class="space-y-3">
            <div v-if="showTelegramWidget" class="space-y-2">
              <div ref="telegramWidgetRef" class="flex justify-center"></div>
              <p class="text-center text-xs text-muted-foreground">
                {{ t('auth.login.telegramHint') }}
              </p>
            </div>
            <div v-else-if="showTelegramOidc" class="space-y-2">
              <Button type="button" variant="secondary" class="h-11 w-full rounded-xl font-semibold" @click="startTelegramOidc">
                {{ t('auth.login.telegramOidcButton') }}
              </Button>
              <p class="text-center text-xs text-muted-foreground">
                {{ t('auth.login.telegramOidcHint') }}
              </p>
            </div>
            <div v-else-if="showMiniAppLoginHint" class="space-y-2">
              <p class="text-center text-xs text-muted-foreground">
                {{ attemptingMiniAppLogin ? t('auth.login.telegramMiniAppLoggingIn') : t('auth.login.telegramMiniAppHint') }}
              </p>
            </div>
            <div v-if="showGoogleLogin" class="space-y-2">
              <GoogleIdentityButton
                :client-id="googleClientID"
                :locale="googleButtonLocale"
                :ux-mode="googleIdentityUXMode"
                :login-uri="googleRedirectLoginURI"
                :prepare-redirect="prepareGoogleRedirectLogin"
                :disabled="userAuthStore.loading"
                :loading-label="t('auth.login.googleLoading')"
                @credential="handleGoogleCredential"
                @error="handleGoogleScriptError"
              />
              <p class="text-center text-xs text-muted-foreground">
                {{ t('auth.login.googleHint') }}
              </p>
            </div>
          </div>
        </div>
        <div v-if="showTelegramMiniAppEntry" class="space-y-2 pt-1">
          <p class="text-center text-xs text-muted-foreground">
            {{ t('auth.login.telegramMiniAppEntryHint') }}
          </p>
          <Button type="button" variant="secondary" class="h-11 w-full rounded-xl font-semibold" @click="openTelegramMiniAppEntry">
            {{ t('auth.login.telegramMiniAppEntryAction') }}
          </Button>
        </div>
      </form>
    </template>
    <InviteCodeDialog @success="continueAfterLogin" />
  </section>
</template>
