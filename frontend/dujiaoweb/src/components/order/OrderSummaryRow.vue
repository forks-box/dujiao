<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronRight } from 'lucide-vue-next'
import { useOrderDisplayHelpers } from '@/composables/useOrderDisplayHelpers'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import SmartImage from '@/components/SmartImage.vue'

const props = defineProps<{ order: Record<string, any>; guest?: boolean }>()
const { t } = useI18n()
const { statusLabel, statusVariant, formatMoney, formatDate, getLocalizedText, orderItemSkuText, orderItemImage,
  hasDiscountAmount, formatDiscountMoney } = useOrderDisplayHelpers(toRef(props, 'order'))
const items = computed(() => props.order.items?.length
  ? props.order.items
  : props.order.children?.flatMap((child: any) => child.items || []) || [])
const first = computed(() => items.value[0])
const quantity = computed(() => items.value.reduce((n: number, item: any) => n + item.quantity, 0))
const pending = computed(() => props.order.status === 'pending_payment')
const detail = computed(() => ({
  name: props.guest ? 'guest-order-detail' : 'order-detail',
  params: { order_no: props.order.order_no },
}))
const actionLabel = computed(() => {
  if (pending.value) return t('trade.resume')
  if (['completed', 'delivered', 'partially_delivered'].includes(props.order.status)) return t('trade.viewDelivery')
  if (['refunded', 'partially_refunded'].includes(props.order.status)) return t('orderDetail.refundRecordsTitle')
  if (['paid', 'fulfilling'].includes(props.order.status)) return t('trade.progress')
  return t('orders.viewDetails')
})
</script>

<template>
  <article class="order-row">
    <RouterLink :to="detail" class="group flex min-w-0 items-center gap-3">
      <div class="size-12 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-16">
        <SmartImage :src="first ? orderItemImage(first) : ''" alt="" img-class="size-full object-cover" />
      </div>
      <div class="min-w-0">
        <h3 class="line-clamp-2 text-[15px] font-semibold group-hover:text-primary">
          {{ first ? getLocalizedText(first.title) : t('orders.orderNo') }}
          <span v-if="items.length > 1" class="font-normal text-muted-foreground">{{ t('trade.items', { count: quantity }) }}</span>
        </h3>
        <p v-if="first" class="mt-0.5 text-[13px] text-muted-foreground">
          {{ orderItemSkuText(first) }}<span v-if="items.length === 1"> × {{ first.quantity }}</span>
        </p>
        <p class="mt-1 flex flex-wrap gap-x-2 text-xs text-muted-foreground">
          <span>{{ order.order_no }}</span><time>{{ formatDate(order.created_at) }}</time>
        </p>
      </div>
    </RouterLink>
    <Badge :variant="statusVariant(order.status)" size="sm" class="justify-self-end">{{ statusLabel(order.status) }}</Badge>
    <div class="text-base font-semibold tabular-nums sm:text-right">
      {{ formatMoney(order.total_amount, order.currency) }}
      <p v-if="hasDiscountAmount(order.discount_amount)" class="text-xs font-normal text-primary">
        {{ t('checkout.couponTitle') }} {{ formatDiscountMoney(order.discount_amount, order.currency) }}
      </p>
      <p v-if="hasDiscountAmount(order.promotion_discount_amount)" class="text-xs font-normal text-primary">
        {{ t('checkout.previewPromotion') }} {{ formatDiscountMoney(order.promotion_discount_amount, order.currency) }}
      </p>
    </div>
    <Button as-child :variant="pending ? 'default' : 'outline'" class="h-auto min-h-10 justify-self-end rounded-full px-4 text-center whitespace-normal"
      :class="{ 'bg-foreground text-background hover:bg-foreground/85': pending }">
      <RouterLink :to="pending
        ? { name: 'payment', query: { order_no: order.order_no, guest: guest ? '1' : undefined } }
        : detail">
        {{ actionLabel }}<ChevronRight v-if="!pending" class="size-4" aria-hidden="true" />
      </RouterLink>
    </Button>
  </article>
</template>

<style scoped>
.order-row {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding-block: 17px;
  overflow-wrap: anywhere;
}
.order-row:first-child { padding-top: 0; }
.order-row:last-child { padding-bottom: 0; }
@container (width < 44rem) {
  .order-row > :first-child { grid-column: 1 / 3; }
  .order-row > :last-child { grid-column: 2 / 4; }
}
@container (min-width: 44rem) {
  .order-row { grid-template-columns: minmax(0, 1fr) 10rem 8rem 9rem; column-gap: var(--trade-gap); }
  .order-row > :nth-child(2) { grid-area: 1/3; justify-self: center; }
  .order-row > :last-child { width: 100%; min-height: 44px; }
}
</style>
