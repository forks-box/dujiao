<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Copy, ArrowRight, RefreshCw, Clock3 } from 'lucide-vue-next'
import { useNow } from '@vueuse/core'
import { useAppStore } from '@/stores/app'
import { useOrderDisplayHelpers } from '@/composables/useOrderDisplayHelpers'
import { copyText } from '@/utils/clipboard'
import { toast } from '@/composables/useToast'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import SmartImage from '@/components/SmartImage.vue'
import OrderDelivery from './OrderDelivery.vue'

const props = defineProps<{
  order: Record<string, any>
  guest?: boolean
  download: (orderNo: string) => Promise<void>
}>()
defineEmits<{ cancel: []; refresh: [] }>()
const { t } = useI18n()
const app = useAppStore()
const { statusLabel, statusVariant, resolvedChildStatus, formatMoney, formatDiscountMoney, hasDiscountAmount,
  formatDate, orderItemImage, orderItemSkuText, getLocalizedText, fulfillmentTypeLabelText, manualSubmissionRows,
  refundRecords, showRefundRecordsCard, refundReasonText, formatItemPaidAmount, hasItemDiscount,
  formatItemDiscountTotal } = useOrderDisplayHelpers(toRef(props, 'order'))
const groups = computed<any[]>(() => props.order.children?.length ? props.order.children : [props.order])
const pending = computed(() => props.order.status === 'pending_payment')
const now = useNow({ interval: 1000 })
const expires = computed(() => Date.parse(props.order.expires_at))
const remaining = computed(() => {
  if (!pending.value || !Number.isFinite(expires.value)) return null
  return Math.max(0, Math.ceil((expires.value - now.value.getTime() - offset) / 1000))
})
const offset = app.getServerTime() - Date.now()
const displayStatus = computed(() => remaining.value === 0 ? 'expired' : props.order.status)
const discountRows = [
  ['coupon_discount_amount', 'couponDiscountLabel'],
  ['promotion_discount_amount', 'promotionDiscountLabel'],
  ['wholesale_discount_amount', 'wholesaleDiscountLabel'],
  ['member_discount_amount', 'memberDiscountLabel'],
] as const
const amounts = [
  ['discount_amount', 'checkout.previewCoupon', true],
  ['promotion_discount_amount', 'checkout.previewPromotion', true],
  ['wholesale_discount_amount', 'checkout.previewWholesale', true],
  ['member_discount_amount', 'checkout.previewMemberDiscount', true],
  ['wallet_paid_amount', 'orderDetail.amountWalletPaid', false],
  ['online_paid_amount', 'orderDetail.amountOnlinePaid', false],
  ['refunded_amount', 'orderDetail.amountRefunded', false],
] as const
async function copyOrderNo() {
  try {
    await copyText(props.order.order_no)
    toast.success(t('payment.copied'))
  } catch {
    toast.error(t('payment.copyFailed'))
  }
}
</script>

<template>
  <div class="trade-grid">
    <div class="trade-stack">
      <section class="trade-panel trade-stack">
        <div class="trade-row">
          <h2 class="flex items-center gap-3">
            <span class="trade-title">{{ t('orderDetail.itemsTitle') }}</span>
            <Badge :variant="statusVariant(displayStatus)">{{ statusLabel(displayStatus) }}</Badge>
          </h2>
          <button v-if="['paid', 'fulfilling', 'partially_delivered'].includes(displayStatus)"
            class="trade-link" @click="$emit('refresh')"><RefreshCw />{{ t('payment.refreshStatus') }}</button>
        </div>
        <div v-if="displayStatus === 'pending_payment'" class="trade-row rounded-xl bg-secondary p-4">
          <div>
            <p class="text-xs text-muted-foreground">{{ t('payment.payableAmountLabel') }}</p>
            <p class="mt-1 text-2xl font-bold tabular-nums">{{ formatMoney(order.total_amount, order.currency) }}</p>
            <p v-if="remaining !== null" class="mt-1 flex items-center gap-1 text-sm tabular-nums text-muted-foreground">
              <Clock3 class="size-4" />{{ t('trade.remaining') }}
              {{ Math.floor(remaining / 60) }}:{{ String(remaining % 60).padStart(2, '0') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <Button v-if="!guest" variant="ghost" class="text-destructive" @click="$emit('cancel')">{{ t('orderDetail.cancel') }}</Button>
            <Button as-child class="trade-primary">
              <RouterLink :to="{ name: 'payment', query: { order_no: order.order_no, guest: guest ? '1' : undefined } }">
                {{ t('trade.resume') }}<ArrowRight />
              </RouterLink>
            </Button>
          </div>
        </div>
        <RouterLink v-else-if="['expired', 'canceled'].includes(displayStatus)" to="/products" class="trade-link">
          {{ t('orders.continueShopping') }}<ArrowRight />
        </RouterLink>
        <OrderDelivery v-if="order.children?.length && order.fulfillment" :order="order" :download="download" />
        <article v-for="group in groups" :key="group.order_no" class="trade-divider trade-stack">
          <div v-if="group !== order" class="trade-row text-[13px]">
            <span class="text-muted-foreground">{{ t('orderDetail.childOrderNo') }} · {{ group.order_no }}</span>
            <div class="flex items-center gap-2">
              {{ formatMoney(group.total_amount, group.currency || order.currency) }}
              <Badge :variant="statusVariant(resolvedChildStatus(group))">{{ statusLabel(resolvedChildStatus(group)) }}</Badge>
            </div>
          </div>
          <div v-for="(item, i) in group.items" :key="i" class="space-y-3 text-sm">
            <div class="flex items-start gap-3">
              <div class="size-14 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-16">
                <SmartImage :src="orderItemImage(item)" alt="" img-class="size-full object-cover" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="trade-row">
                  <h3 class="text-base font-semibold">{{ getLocalizedText(item.title) }}</h3>
                  <span class="font-semibold tabular-nums">{{ formatItemPaidAmount(item, order.currency) }}</span>
                </div>
                <p class="mt-1 text-[13px] text-muted-foreground">
                  {{ orderItemSkuText(item) }} × {{ item.quantity }} · {{ fulfillmentTypeLabelText(item.fulfillment_type) }}
                </p>
                <p class="mt-1 text-xs text-muted-foreground">
                  {{ t('orderDetail.unitPriceLabel') }} {{ formatMoney(item.original_unit_price, order.currency) }}
                  · {{ t('orderDetail.totalPriceLabel') }} {{ formatMoney(item.original_total_price, order.currency) }}
                </p>
                <div v-if="item.tags?.length" class="mt-2 flex flex-wrap gap-1">
                  <Badge v-for="tag in item.tags" :key="tag" variant="neutral" size="sm">{{ tag }}</Badge>
                </div>
                <details v-if="hasItemDiscount(item)" class="mt-2 text-xs text-primary">
                  <summary class="cursor-pointer">{{ t('orderDetail.itemDiscountTotalLabel') }} {{ formatItemDiscountTotal(item, order.currency) }}</summary>
                  <template v-for="[field, label] in discountRows" :key="field">
                    <p v-if="hasDiscountAmount(item[field])" class="mt-1">{{ t(`orderDetail.${label}`) }} {{ formatDiscountMoney(item[field], order.currency) }}</p>
                  </template>
                </details>
              </div>
            </div>
            <details v-if="manualSubmissionRows(item.manual_form_submission, item.manual_form_schema_snapshot).length" class="rounded-xl bg-secondary p-3">
              <summary class="cursor-pointer font-medium">{{ t('orderDetail.manualSubmissionTitle') }}</summary>
              <dl class="trade-breakdown mt-3">
                <div v-for="row in manualSubmissionRows(item.manual_form_submission, item.manual_form_schema_snapshot)" :key="row.key">
                  <dt>{{ row.label }}</dt><dd>{{ row.value }}</dd>
                </div>
              </dl>
            </details>
          </div>
          <p v-if="!group.items?.length" class="text-sm text-muted-foreground">{{ t('orderDetail.noItems') }}</p>
          <OrderDelivery :order="group" :download="download" />
        </article>
      </section>

      <section v-if="showRefundRecordsCard || refundRecords.length" class="trade-panel trade-stack">
        <h2 class="trade-title">{{ t('orderDetail.refundRecordsTitle') }}</h2>
        <div v-for="(record, i) in refundRecords" :key="i" class="trade-divider text-sm">
          <div class="trade-row">
            <time class="text-muted-foreground">{{ formatDate(record.created_at) }}</time>
            <b>{{ formatMoney(record.amount, record.currency || order.currency) }}</b>
          </div>
          <p class="mt-2 whitespace-pre-wrap">{{ refundReasonText(record.remark) }}</p>
        </div>
        <p v-if="!refundRecords.length" class="text-sm text-muted-foreground">{{ t('orderDetail.refundRecordsEmpty') }}</p>
      </section>
    </div>

    <aside class="trade-stack trade-aside">
      <section class="trade-panel trade-stack">
        <h2 class="trade-title">{{ t('payment.orderInfo') }}</h2>
        <dl class="trade-breakdown">
          <div>
            <dt>{{ t('orders.orderNo') }}</dt>
            <dd><button class="inline-flex max-w-full items-center gap-2 text-left hover:text-primary"
              :aria-label="t('footer.copyAccount', { label: t('orders.orderNo') })" @click="copyOrderNo">
              {{ order.order_no }}<Copy class="size-4 shrink-0" />
            </button></dd>
          </div>
          <div><dt>{{ t('orderDetail.createdAtLabel') }}</dt><dd>{{ formatDate(order.created_at) }}</dd></div>
          <div v-if="order.paid_at"><dt>{{ t('orderDetail.paidAtLabel') }}</dt><dd>{{ formatDate(order.paid_at) }}</dd></div>
          <div v-if="order.expires_at && !order.paid_at"><dt>{{ t('orderDetail.expiresAtLabel') }}</dt><dd>{{ formatDate(order.expires_at) }}</dd></div>
          <div v-if="order.canceled_at"><dt>{{ t('orderDetail.canceledAtLabel') }}</dt><dd>{{ formatDate(order.canceled_at) }}</dd></div>
        </dl>
        <dl class="trade-divider trade-breakdown">
          <div><dt>{{ t('orderDetail.amountOriginal') }}</dt><dd>{{ formatMoney(order.original_amount, order.currency) }}</dd></div>
          <template v-for="[field, label, discount] in amounts" :key="field">
            <div v-if="hasDiscountAmount(order[field])">
              <dt>{{ t(label) }}</dt><dd :class="{ 'text-primary': discount }">{{ (discount ? formatDiscountMoney : formatMoney)(order[field], order.currency) }}</dd>
            </div>
          </template>
          <div class="trade-divider"><dt>{{ t(order.paid_at ? 'orderDetail.amountTotal' : 'trade.total') }}</dt>
            <dd class="text-xl font-bold">{{ formatMoney(order.total_amount, order.currency) }}</dd>
          </div>
        </dl>
      </section>
      <section class="trade-panel trade-row">
        <RouterLink class="trade-link" to="/blog">{{ t('nav.blog') }}<ArrowRight /></RouterLink>
        <RouterLink class="trade-link" to="/about">{{ t('about.contactUs') }}<ArrowRight /></RouterLink>
      </section>
    </aside>
  </div>
</template>
