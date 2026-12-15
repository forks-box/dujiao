<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ChevronRight, PencilLine, Ticket, RefreshCw } from 'lucide-vue-next'
import { pageAlertVariant, pageAlertToneClass } from '@/utils/alerts'
import { useCheckout } from '@/composables/useCheckout'
import ImageCaptcha from '@/components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '@/components/captcha/TurnstileCaptcha.vue'
import CheckoutManualForm from '@/components/checkout/CheckoutManualForm.vue'
import CheckoutSteps from '@/components/checkout/CheckoutSteps.vue'
import PaymentChannelSelector from '@/components/payment/PaymentChannelSelector.vue'
import TradeLayout from '@/components/market/TradeLayout.vue'
import TradeTotal from '@/components/checkout/TradeTotal.vue'
import AuthPassword from '@/components/auth/AuthPassword.vue'
import FormField from '@/components/FormField.vue'
import EmptyState from '@/components/EmptyState.vue'
import SmartImage from '@/components/SmartImage.vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'

const { t } = useI18n()
const route = useRoute()
const {
  userAuthStore, getLocalizedText, formatPrice, isBuyNowMode, cartItems, totalItems, cartItemKey, checkoutItemImage,
  itemSkuDisplay, itemStockExceeded, itemStockHint, stockIssues, hasStockIssue, syncingStock, syncCartStockSnapshots,
  checkoutItemCurrency, checkoutItemPriceParts, checkoutItemOriginalPriceParts, checkoutItemHasPriceDiscount,
  manualFormProducts, manualFormData, submitAttempted, getManualFieldLabel, getManualFieldPlaceholder, manualFieldError,
  couponCode, isResellerTenant, guestEmail, guestPassword, guestEmailValid, guestPasswordValid,
  guestCaptchaEnabled, captchaProvider, guestCaptchaPayload, guestTurnstileToken, guestTurnstileSiteKey,
  guestImageCaptchaRef, guestTurnstileRef, handleGuestCaptchaConfigStale,
  previewCurrency, previewOriginal, previewCoupon, previewPromotion, previewWholesale, previewMemberDiscount, previewTotal,
  previewLoading, couponRefreshing, previewStatusText, hasPositiveAmount, formatDiscountPrice, checkoutAlert,
  showBalanceOption, walletLoading, walletBalance, useBalance, walletOnlyPayment,
  expectedWalletPaidDisplay, expectedOnlinePayDisplay, expectedOnlinePayCents,
  requiresOnlineChannel, paymentChannels, conflictingChannels, selectedChannelId, isChannelDisabledForAmount, channelAmountLimitHint,
  submitting, canSubmit, handleSubmit,
} = useCheckout()

const needsLogin = computed(() => !userAuthStore.isAuthenticated && (walletOnlyPayment.value ||
  cartItems.value.some(item => item.purchaseType === 'member')))
const discounts = computed(() => [
  { label: t('checkout.previewPromotion'), value: previewPromotion.value },
  { label: t('checkout.previewCoupon'), value: previewCoupon.value },
  { label: t('checkout.previewWholesale'), value: previewWholesale.value },
  { label: t('checkout.previewMemberDiscount'), value: previewMemberDiscount.value },
].filter(row => hasPositiveAmount(row.value)))
const calculating = computed(() => previewLoading.value || couponRefreshing.value || syncingStock.value)
const loginRoute = computed(() => ({ path: '/auth/login', query: { redirect: route.fullPath } }))
const editRoute = computed(() => isBuyNowMode.value ? `/products/${cartItems.value[0]?.slug}` : '/cart')
const showAlert = computed(() => checkoutAlert.value && (checkoutAlert.value.level === 'error' ||
  userAuthStore.isAuthenticated || hasStockIssue.value || submitAttempted.value ||
  (guestEmailValid.value && guestPasswordValid.value)))
void guestImageCaptchaRef
void guestTurnstileRef
</script>

<template>
  <TradeLayout :title="t('trade.confirmOrder')">
    <template v-if="cartItems.length" #actions>
      <CheckoutSteps plain current-step="checkout" class="w-full sm:w-[25rem]"
        :step-keys="isBuyNowMode ? ['checkout', 'payment'] : ['cart', 'checkout', 'payment']" />
    </template>
    <EmptyState v-if="!cartItems.length" icon="cart" :title="t('checkout.empty')"
      :action-label="t('checkout.emptyAction')" action-to="/products" />
    <div v-else class="trade-grid">
      <div class="trade-stack" :inert="submitting">
        <section class="trade-panel trade-stack">
          <div class="trade-row">
            <h2 class="trade-title">{{ t(userAuthStore.isAuthenticated || needsLogin ? 'productPurchase.member' : 'checkout.guestPurchase') }}</h2>
            <span v-if="userAuthStore.isAuthenticated" class="text-sm text-muted-foreground">{{ userAuthStore.user?.email }}</span>
            <RouterLink v-else :to="loginRoute" class="trade-link">{{ t('checkout.memberPurchase') }}<ChevronRight /></RouterLink>
          </div>
          <p v-if="needsLogin" class="text-sm text-muted-foreground">{{ t(walletOnlyPayment ? 'payment.walletOnlyHint' : 'productDetail.loginToBuy') }}</p>
          <template v-else-if="!userAuthStore.isAuthenticated">
            <div class="grid gap-[17px] sm:grid-cols-2">
              <FormField :label="t('trade.email')" :error="guestEmail && !guestEmailValid ? t('error.email_invalid') : ''">
                <template #default="{ id, hasError, describedBy }">
                  <Input :id="id" v-model="guestEmail" type="email" autocomplete="email" required
                    :aria-invalid="hasError" :aria-describedby="describedBy" :placeholder="t('checkout.guestEmailPlaceholder')" />
                </template>
              </FormField>
              <AuthPassword v-model="guestPassword" :label="t('trade.newPassword')" autocomplete="new-password"
                :placeholder="t('trade.passwordHint')" :error="guestPassword && !guestPasswordValid ? t('checkout.errors.guestPasswordTooShort') : ''" />
            </div>
            <p class="text-[13px] leading-5 text-muted-foreground">{{ t('trade.keepPassword') }}</p>
            <div v-if="guestCaptchaEnabled" class="space-y-2">
              <p class="text-[13px] font-semibold">{{ t('auth.common.captchaLabel') }}</p>
              <ImageCaptcha v-if="captchaProvider === 'image'" ref="guestImageCaptchaRef"
                v-model="guestCaptchaPayload" :disabled="submitting" @config-stale="handleGuestCaptchaConfigStale" />
              <TurnstileCaptcha v-else-if="captchaProvider === 'turnstile'" ref="guestTurnstileRef"
                v-model="guestTurnstileToken" :site-key="guestTurnstileSiteKey" />
            </div>
          </template>
        </section>

        <section class="trade-panel">
          <div class="trade-row">
            <h2 class="trade-title">{{ t('checkout.itemsTitle') }}</h2>
            <RouterLink class="trade-link" :to="editRoute"><PencilLine />{{ t('trade.editItems') }}</RouterLink>
          </div>
          <div class="divide-y">
            <article v-for="item in cartItems" :key="cartItemKey(item)" class="flex items-start gap-3 py-[17px] last:pb-0">
              <div class="size-14 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-16">
                <SmartImage :src="checkoutItemImage(item)" alt="" img-class="size-full object-cover" />
              </div>
              <div class="trade-row min-w-0 flex-1">
                <div class="min-w-0 flex-1 basis-36">
                  <RouterLink :to="`/products/${item.slug}`" class="text-[15px] font-semibold hover:text-primary">{{ getLocalizedText(item.title) }}</RouterLink>
                  <p class="mt-1 text-[13px] text-muted-foreground">{{ itemSkuDisplay(item) }} × {{ item.quantity }}</p>
                  <p v-if="stockIssues[cartItemKey(item)]" class="mt-1 text-xs text-destructive">{{ t(`trade.${stockIssues[cartItemKey(item)]}`) }}</p>
                  <p v-else-if="itemStockHint(item)" class="mt-1 text-xs" :class="itemStockExceeded(item) ? 'text-destructive' : 'text-muted-foreground'">{{ itemStockHint(item) }}</p>
                </div>
                <div class="tabular-nums sm:text-right">
                  <p class="font-semibold">{{ checkoutItemPriceParts(item).integer }}{{ checkoutItemPriceParts(item).decimal }} {{ checkoutItemCurrency }}</p>
                  <s v-if="checkoutItemHasPriceDiscount(item)" class="text-xs text-muted-foreground">
                    {{ checkoutItemOriginalPriceParts(item).integer }}{{ checkoutItemOriginalPriceParts(item).decimal }}
                  </s>
                </div>
              </div>
            </article>
          </div>
          <button v-if="hasStockIssue" class="trade-link mt-2" :disabled="syncingStock" @click="syncCartStockSnapshots">
            <RefreshCw />{{ t('errorBoundary.retry') }}
          </button>
        </section>

        <CheckoutManualForm v-model="manualFormData" class="trade-panel" :manual-form-products="manualFormProducts"
          :submit-attempted="submitAttempted" :get-manual-field-label="getManualFieldLabel"
          :get-manual-field-placeholder="getManualFieldPlaceholder" :manual-field-error="manualFieldError" />

        <section v-if="!needsLogin" class="trade-panel trade-stack">
          <h2 class="trade-title">{{ t('checkout.paymentMethod') }}</h2>
          <div v-if="showBalanceOption" class="space-y-3 rounded-xl bg-secondary p-4">
            <label class="trade-row cursor-pointer text-sm">
              <span>{{ t('payment.walletBalanceLabel') }}
                <b class="ml-1 tabular-nums">{{ walletLoading ? t('common.loading') : formatPrice(walletBalance, previewCurrency) }}</b>
              </span>
              <span class="inline-flex items-center gap-2">{{ t('payment.useBalance') }}
                <Checkbox v-model="useBalance" class="bg-card" :disabled="walletOnlyPayment" />
              </span>
            </label>
            <p v-if="walletOnlyPayment" class="text-xs text-muted-foreground">{{ t('payment.walletOnlyHint') }}</p>
            <p v-if="walletOnlyPayment && expectedOnlinePayCents > 0" class="text-xs text-destructive">{{ t('payment.walletInsufficientHint') }}</p>
          </div>
          <PaymentChannelSelector v-if="requiresOnlineChannel && !walletOnlyPayment && paymentChannels.length"
            v-model="selectedChannelId" ink :channels="paymentChannels" :show-balance-option="showBalanceOption"
            :is-channel-disabled-for-amount="isChannelDisabledForAmount" :channel-amount-limit-hint="channelAmountLimitHint" />
          <p v-else-if="!requiresOnlineChannel" class="text-sm text-primary">{{ t('checkout.walletCoversAll') }}</p>
          <p v-else-if="!walletOnlyPayment" class="text-sm text-muted-foreground">{{ t(conflictingChannels ? 'trade.noCommonChannel' : 'checkout.noPaymentChannels') }}</p>
        </section>
      </div>

      <aside class="trade-panel trade-stack trade-aside">
        <h2 class="trade-title">{{ t('orderDetail.amountTitle') }}</h2>
        <dl class="trade-breakdown">
          <div><dt>{{ t('cart.itemsCount') }}</dt><dd>{{ totalItems }}</dd></div>
          <div><dt>{{ t('checkout.previewOriginal') }}</dt><dd>{{ formatPrice(previewOriginal, previewCurrency) }}</dd></div>
          <div v-for="row in discounts" :key="row.label">
            <dt>{{ row.label }}</dt><dd class="text-primary">{{ formatDiscountPrice(row.value, previewCurrency) }}</dd>
          </div>
          <template v-if="useBalance && showBalanceOption">
            <div><dt>{{ t('payment.walletDeductLabel') }}</dt><dd>{{ expectedWalletPaidDisplay }}</dd></div>
            <div v-if="!walletOnlyPayment"><dt>{{ t('payment.onlinePayLabel') }}</dt><dd>{{ expectedOnlinePayDisplay }}</dd></div>
          </template>
        </dl>
        <FormField v-if="!isResellerTenant" :label="t('checkout.couponTitle')">
          <template #icon><Ticket class="size-4" /></template>
          <template #default="{ id }">
            <Input :id="id" v-model="couponCode" :placeholder="t('checkout.couponPlaceholder')" :disabled="submitting" />
          </template>
        </FormField>
        <p v-if="calculating" role="status" class="text-[13px] text-muted-foreground">{{ syncingStock ? t('checkout.stockSyncing') : previewStatusText }}</p>
        <Alert v-else-if="showAlert && checkoutAlert" :variant="pageAlertVariant(checkoutAlert.level)" :class="pageAlertToneClass(checkoutAlert.level)">
          <AlertDescription>{{ checkoutAlert.message }}</AlertDescription>
        </Alert>
        <div class="max-lg:contents lg:border-t lg:pt-[17px]">
          <TradeTotal :label="t('checkout.previewTotal')" :amount="formatPrice(previewTotal, '')" :currency="previewCurrency" :busy="calculating">
            <Button v-if="needsLogin" as-child class="trade-primary w-full"><RouterLink :to="loginRoute">{{ t('productDetail.loginToBuy') }}</RouterLink></Button>
            <Button v-else class="trade-primary w-full" :disabled="!canSubmit || calculating" @click="handleSubmit">
              {{ submitting ? t('checkout.submitting') : t('checkout.submitButton') }}
            </Button>
          </TradeTotal>
        </div>
      </aside>
    </div>
  </TradeLayout>
</template>
