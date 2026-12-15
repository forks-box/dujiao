<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  ArrowLeft, Check, ChevronDown, ChevronRight, CircleCheck, Clock3, Copy, ExternalLink, ReceiptText, RefreshCw,
} from 'lucide-vue-next'
import CheckoutSteps from '@/components/checkout/CheckoutSteps.vue'
import EmptyState from '@/components/EmptyState.vue'
import TradeLayout from '@/components/market/TradeLayout.vue'
import GuestAuthForm from '@/components/order/GuestAuthForm.vue'
import PaymentAmountBreakdown from '@/components/payment/PaymentAmountBreakdown.vue'
import PaymentChannelSelector from '@/components/payment/PaymentChannelSelector.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { usePayment } from '@/composables/usePayment'
import { pageAlertVariant, pageAlertToneClass } from '@/utils/alerts'

const route = useRoute()
const { t } = useI18n()
const {
  loading, submitting, order, paymentResult, selectedChannelId, copied, walletAddressCopied,
  openedPayWindow, cachedPayment, guestAuth, guestAuthError, walletLoading, useBalance,
  backLink, isGuest, orderNoQuery, redirecting, showGuestAuthForm, walletOnlyPayment, showBalanceOption, configReady, channels,
  selectedChannel, selectedChannelName, cachedChannelName, resultChannelName,
  paymentResultTitle, paymentGuideTip, showTelegramPayHint, payLinkOpenedTip,
  cryptoWalletAddress, cryptoPaymentDetails, hasCryptoPaymentDetails, qrUsingPayLinkFallback, showQRCode, qrImageUrl,
  orderExpired, orderCanceled, paymentAlert, countdownExpired, countdownText, showCountdown, showResultView, pollingActive, orderItems,
  customerFeeApplied, customerFeeAmountDisplay, payableAmountDisplay, walletBalanceDisplay,
  expectedWalletPaidDisplay, expectedOnlinePayDisplay, expectedOnlinePayCents, requiresOnlineChannel,
  paymentWalletPaidDisplay, paymentOnlinePayDisplay, isChannelDisabledForAmount, channelAmountLimitHint, canSubmitPayment,
  formatDate, statusLabel, formatMoney, hasDiscountAmount, formatDiscountMoney, getLocalizedText, orderItemSkuText, fulfillmentTypeLabelText,
  handleCopyPayLink, handleCopyWalletAddress, handleOpenPayLink, restoreCachedPayment, handleChangePaymentMethod,
  handlePayment, handleGuestAuthSubmit, handleRefresh,
} = usePayment()

const fromCheckout = computed(() => route.query.from === 'cart' || route.query.from === 'buynow')
const needsAuth = computed(() => Boolean(orderNoQuery.value && !loading.value && showGuestAuthForm.value))
const detailRoute = computed(() => ({
  name: isGuest.value ? 'guest-order-detail' : 'order-detail',
  params: { order_no: order.value?.order_no },
}))
const awaitingPayment = computed(() =>
  order.value?.status === 'pending_payment' && !redirecting.value && !orderExpired.value,
)
const showProgress = computed(() => !needsAuth.value && (fromCheckout.value || awaitingPayment.value))
const statusTitle = computed(() => {
  if (redirecting.value) return t('payment.redirecting')
  if (orderCanceled.value) return t('payment.orderCanceled')
  const status = order.value?.status
  if (status === 'expired' || (status === 'pending_payment' && orderExpired.value)) return t('payment.orderExpired')
  return statusLabel(status)
})
const items = computed(() => orderItems.value.length
  ? orderItems.value
  : order.value?.children?.flatMap((child: any) => child.items || []) || [],
)
const discounts = computed(() => [
  { label: t('checkout.previewCoupon'), amount: order.value?.discount_amount },
  { label: t('checkout.previewPromotion'), amount: order.value?.promotion_discount_amount },
  { label: t('checkout.previewWholesale'), amount: order.value?.wholesale_discount_amount },
  { label: t('checkout.previewMemberDiscount'), amount: order.value?.member_discount_amount },
].filter(row => hasDiscountAmount(row.amount)))
</script>

<template>
  <TradeLayout :title="showProgress ? undefined : t(needsAuth ? 'trade.verify' : 'trade.cashier')">
    <div v-if="loading" class="trade-stack" role="status" :aria-label="t('common.loading')">
      <div class="trade-panel space-y-5">
        <div class="theme-skeleton h-5 w-32 rounded-md"></div>
        <div class="theme-skeleton mx-auto h-8 w-40 rounded-md"></div>
        <div class="theme-skeleton mx-auto aspect-square w-full max-w-56 rounded-xl"></div>
      </div>
      <div class="trade-panel space-y-4">
        <div v-for="i in 4" :key="i" class="theme-skeleton h-4 rounded-md last:w-2/3"></div>
      </div>
    </div>

    <GuestAuthForm v-else-if="needsAuth"
      v-model:email="guestAuth.email" v-model:password="guestAuth.order_password"
      :hint="t('payment.guestAuthHint')"
      :error="guestAuthError === t('payment.guestAuthRequired') ? '' : guestAuthError"
      :submit-label="t('payment.guestAuthSubmit')" @submit="handleGuestAuthSubmit" />

    <EmptyState v-else-if="!order" icon="alert" class="rounded-xl!"
      :title="t('payment.orderNotFound')" :action-label="t('payment.backToOrders')" :action-to="backLink" />

    <div v-else class="cashier-sheet trade-panel">
      <section v-if="!awaitingPayment" class="text-center">
        <div class="flex flex-col items-center gap-4 py-8">
          <CircleCheck v-if="redirecting" class="size-10 text-primary" aria-hidden="true" />
          <ReceiptText v-else class="size-10 text-muted-foreground" aria-hidden="true" />
          <h2 class="trade-title" role="status">{{ statusTitle }}</h2>
          <Button as-child class="trade-primary">
            <RouterLink :to="detailRoute">{{ t('orders.viewDetails') }}<ChevronRight /></RouterLink>
          </Button>
        </div>
      </section>

      <section v-else>
        <header class="cashier-header trade-row">
          <div class="space-y-1">
            <div class="flex items-center gap-3">
              <h2 class="text-sm font-medium">{{ t('payment.payableAmountLabel') }}</h2>
              <Badge variant="warning">{{ statusLabel(order.status) }}</Badge>
            </div>
            <p class="text-[30px] font-bold leading-tight tracking-tight tabular-nums sm:text-[38px]">{{ payableAmountDisplay }}</p>
            <p v-if="customerFeeApplied" class="text-xs text-muted-foreground">
              {{ t('payment.feeAmountLabel') }} · {{ customerFeeAmountDisplay }}
            </p>
          </div>
          <div class="flex flex-col gap-2 sm:items-end">
            <p v-if="showCountdown" class="inline-flex items-center gap-2 text-sm">
              <Clock3 class="size-4" aria-hidden="true" />{{ t('payment.countdownLabel') }}
              <strong class="text-lg tabular-nums" :class="countdownExpired ? 'text-destructive' : 'text-primary'">{{ countdownText }}</strong>
            </p>
            <RouterLink class="inline-flex items-center gap-1 text-sm text-primary hover:underline" :to="detailRoute">
              {{ t('orders.viewDetails') }}<ChevronRight class="size-4" aria-hidden="true" />
            </RouterLink>
          </div>
        </header>
        <div class="cashier-actions trade-stack">
          <Alert v-if="paymentAlert" :variant="pageAlertVariant(paymentAlert.level)" :class="pageAlertToneClass(paymentAlert.level)">
            <AlertDescription>{{ paymentAlert.message }}</AlertDescription>
          </Alert>

          <div v-if="showResultView" class="space-y-4 text-center">
            <div>
              <h2 class="trade-title">{{ resultChannelName }} · {{ paymentResultTitle }}</h2>
              <p class="mt-1 text-sm text-muted-foreground">{{ paymentGuideTip }}</p>
            </div>
            <div v-if="showQRCode">
              <div class="mx-auto aspect-square w-full max-w-56 overflow-hidden rounded-xl border bg-white p-2">
                <img v-if="qrImageUrl" :src="qrImageUrl" :alt="t('payment.qrCodeLabel')" class="size-full object-contain" />
                <div v-else class="theme-skeleton size-full rounded-lg"></div>
              </div>
              <p v-if="qrUsingPayLinkFallback" class="mt-2 text-xs text-muted-foreground">{{ t('payment.qrFallbackHint') }}</p>
            </div>
            <div v-if="hasCryptoPaymentDetails" class="mx-auto max-w-xl space-y-3 rounded-xl bg-secondary/60 p-3 text-left">
              <dl class="trade-breakdown">
                <div v-for="item in cryptoPaymentDetails" :key="item.key">
                  <dt>{{ item.label }}</dt>
                  <dd class="break-all">{{ item.value }} <span v-if="item.detail" class="text-muted-foreground">({{ item.detail }})</span></dd>
                </div>
              </dl>
              <Button v-if="cryptoWalletAddress" variant="outline" class="min-h-11 rounded-full" @click="handleCopyWalletAddress">
                <Check v-if="walletAddressCopied" /><Copy v-else />
                {{ walletAddressCopied ? t('payment.copied') : t('payment.copyWalletAddress') }}
              </Button>
            </div>
            <div v-if="paymentResult.pay_url" class="space-y-2">
              <div class="flex flex-wrap justify-center gap-2">
                <Button variant="default" class="trade-primary" @click="handleOpenPayLink">
                  <ExternalLink />{{ t('payment.openPayLink') }}
                </Button>
                <Button variant="outline" class="min-h-11 rounded-full" @click="handleCopyPayLink">
                  <Check v-if="copied" /><Copy v-else />
                  {{ copied ? t('payment.copied') : t('payment.copyPayLink') }}
                </Button>
              </div>
              <p v-if="openedPayWindow" role="status" class="text-xs text-primary">{{ payLinkOpenedTip }}</p>
              <p v-if="showTelegramPayHint" class="text-xs text-muted-foreground">{{ t('payment.telegramExternalHint') }}</p>
            </div>
          </div>

          <div v-else class="trade-stack">
            <h2 class="trade-title">{{ t('payment.channelTitle') }}</h2>
            <p v-if="!configReady" role="status" class="text-sm text-muted-foreground">{{ t('common.loading') }}</p>
            <div v-else class="trade-stack">
              <div v-if="cachedPayment" class="space-y-2 rounded-xl bg-secondary/60 p-3 text-sm">
                <h3 class="font-semibold">{{ t('payment.cachedTitle') }}</h3>
                <p>{{ t('payment.cachedHint', { channel: cachedChannelName }) }}</p>
                <Button variant="outline" class="min-h-11 rounded-full" @click="restoreCachedPayment">{{ t('payment.useCached') }}</Button>
                <p class="text-xs text-muted-foreground">{{ t('payment.cachedCreateHint') }}</p>
              </div>
              <div v-if="showBalanceOption" class="space-y-3 rounded-xl bg-secondary/60 p-3">
                <label class="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    <span class="block text-xs text-muted-foreground">{{ t('payment.walletBalanceLabel') }}</span>
                    <strong class="tabular-nums">{{ walletLoading ? t('common.loading') : walletBalanceDisplay }}</strong>
                  </span>
                  <span class="inline-flex min-h-11 items-center gap-2">
                    <Checkbox v-model="useBalance" class="bg-card" :disabled="walletOnlyPayment" />{{ t('payment.useBalance') }}
                  </span>
                </label>
                <p v-if="walletOnlyPayment" class="text-xs text-muted-foreground">{{ t('payment.walletOnlyHint') }}</p>
                <dl v-if="useBalance" class="trade-breakdown trade-divider">
                  <div><dt>{{ t('payment.walletDeductLabel') }}</dt><dd>{{ expectedWalletPaidDisplay }}</dd></div>
                  <div v-if="!walletOnlyPayment"><dt>{{ t('payment.onlinePayLabel') }}</dt><dd>{{ expectedOnlinePayDisplay }}</dd></div>
                </dl>
                <p v-if="walletOnlyPayment && expectedOnlinePayCents > 0" class="text-sm text-warning">{{ t('payment.walletInsufficientHint') }}</p>
              </div>
              <PaymentChannelSelector v-if="!walletOnlyPayment && requiresOnlineChannel"
                v-model="selectedChannelId" ink :channels="channels" :show-balance-option="showBalanceOption"
                :is-channel-disabled-for-amount="isChannelDisabledForAmount" :channel-amount-limit-hint="channelAmountLimitHint" />
              <p v-else-if="!requiresOnlineChannel" class="text-center text-sm text-primary">{{ t('payment.walletPayOnly') }}</p>
              <p v-else-if="!showBalanceOption" class="text-sm text-warning">{{ t('payment.walletOnlyHint') }}</p>
              <Button class="trade-primary w-full" :disabled="!canSubmitPayment" @click="handlePayment">
                {{ submitting ? t('payment.submitting') : t('payment.submitButton') }}
              </Button>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <p v-if="pollingActive" class="text-xs text-muted-foreground">{{ t('payment.pollingHint') }}</p>
            <div class="flex flex-wrap justify-center gap-2">
              <Button variant="ghost" class="min-h-11 rounded-full" :disabled="loading || submitting" @click="handleRefresh">
                <RefreshCw />{{ t('payment.refreshStatus') }}
              </Button>
              <Button v-if="showResultView" variant="outline" class="min-h-11 rounded-full" @click="handleChangePaymentMethod">
                {{ t('payment.changeMethod') }}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <details class="cashier-receipt group">
        <summary class="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 py-[17px]">
          <ReceiptText class="size-[18px] text-primary" aria-hidden="true" />
          <span class="text-sm font-semibold">{{ t('payment.orderInfo') }}</span>
          <span class="min-w-0 flex-1 text-sm tabular-nums text-muted-foreground">{{ t('payment.orderNo') }} {{ order.order_no }}</span>
          <ChevronDown class="size-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div class="trade-stack pb-[17px]">
          <dl class="trade-breakdown">
            <div><dt>{{ t('orderDetail.createdAtLabel') }}</dt><dd>{{ formatDate(order.created_at) }}</dd></div>
            <div v-if="awaitingPayment && (paymentResult?.expires_at || order.expires_at)">
              <dt>{{ t('payment.expiresAt') }}</dt><dd>{{ formatDate(paymentResult?.expires_at || order.expires_at) }}</dd>
            </div>
            <div v-if="showResultView || (selectedChannel && requiresOnlineChannel)">
              <dt>{{ t('payment.methodLabel') }}</dt><dd>{{ showResultView ? resultChannelName : selectedChannelName }}</dd>
            </div>
          </dl>
          <div v-if="items.length" class="trade-divider space-y-3">
            <h3 class="text-sm font-semibold">{{ t('payment.itemsTitle') }}</h3>
            <div v-for="(item, index) in items" :key="index" class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 text-sm">
              <div class="min-w-0 flex-1 basis-32">
                <p class="font-medium">{{ getLocalizedText(item.title) }} × {{ item.quantity }}</p>
                <p class="mt-1 text-xs text-muted-foreground">
                  <span v-if="orderItemSkuText(item)">{{ orderItemSkuText(item) }} · </span>{{ fulfillmentTypeLabelText(item.fulfillment_type) }}
                </p>
              </div>
              <span class="font-semibold tabular-nums">{{ formatMoney(item.total_price, order.currency) }}</span>
            </div>
          </div>
          <PaymentAmountBreakdown v-if="showResultView" class="rounded-xl border-0 bg-secondary/60 p-3 tabular-nums"
            :order="order" :payment-result="paymentResult" :customer-fee-applied="customerFeeApplied"
            :customer-fee-amount-display="customerFeeAmountDisplay" :payable-amount-display="payableAmountDisplay"
            :wallet-paid-display="paymentWalletPaidDisplay" :online-pay-display="paymentOnlinePayDisplay"
            :show-countdown="false" :countdown-text="countdownText" :polling-active="false"
            :format-money="formatMoney" :format-discount-money="formatDiscountMoney" :has-discount-amount="hasDiscountAmount" />
          <dl v-else class="trade-breakdown trade-divider">
            <div v-if="discounts.length">
              <dt>{{ t('orderDetail.amountOriginal') }}</dt><dd>{{ formatMoney(order.original_amount, order.currency) }}</dd>
            </div>
            <div v-for="row in discounts" :key="row.label">
              <dt>{{ row.label }}</dt><dd class="text-primary">{{ formatDiscountMoney(row.amount, order.currency) }}</dd>
            </div>
            <div><dt>{{ t('checkout.totalLabel') }}</dt><dd class="text-base font-bold">{{ formatMoney(order.total_amount, order.currency) }}</dd></div>
          </dl>
        </div>
      </details>
    </div>

    <template v-if="showProgress || (!needsAuth && order)" #actions>
      <CheckoutSteps v-if="showProgress" current-step="payment" :skip-cart="route.query.from === 'buynow'" />
      <RouterLink v-else class="trade-link" :to="backLink">
        <ArrowLeft class="size-4" aria-hidden="true" />{{ t('payment.backToOrders') }}
      </RouterLink>
    </template>
  </TradeLayout>
</template>

<style scoped>
.cashier-sheet {
  --cashier-inset: clamp(17px, 2vw, 32px);
  padding: 0;
}
.cashier-header {
  background: color-mix(in srgb, var(--ui-bg-soft) 48%, transparent);
  border-bottom: 1px solid var(--ui-border);
  border-radius: var(--trade-radius) var(--trade-radius) 0 0;
  padding: var(--cashier-inset);
}
.cashier-actions {
  max-width: 48rem;
  margin-inline: auto;
  padding: var(--cashier-inset);
}
.cashier-receipt {
  border-top: 1px solid var(--ui-border);
  padding-inline: var(--cashier-inset);
}
.cashier-receipt summary::-webkit-details-marker { display: none; }
</style>
