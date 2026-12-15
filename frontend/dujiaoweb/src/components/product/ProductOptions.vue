<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Clock, Lock, Tag, UserPlus, Zap } from 'lucide-vue-next'
import type { useProductPurchase } from '@/composables/useProductPurchase'
import { Badge } from '@/components/ui/badge'
import QuantitySelector from './QuantitySelector.vue'
import SkuSelector from './SkuSelector.vue'

const props = defineProps<{ purchase: ReturnType<typeof useProductPurchase>; compact?: boolean }>()
const { t } = useI18n()
const {
  product, getPurchaseTypeLabel, getFulfillmentTypeLabel, getStockBadgeVariant, getStockStatusLabel,
  price, siteCurrency, formatPrice, selectedSkuWholesaleRules, formatWholesaleTier,
  getPromotionRules, hasPromotionRules, formatPromotionRule,
  activeSkus, selectedSkuId, isSkuPurchasable, skuDisplayText, skuStockText, skuUnitPrice,
  quantity, quantityEffectiveMin, quantityEffectiveLimit, subtotal, cannotPurchaseReason, purchaseWarning,
} = props.purchase
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-[17px]">
    <div class="flex flex-wrap items-center gap-1.5">
      <Badge :variant="product.purchase_type === 'guest' ? 'warning' : 'success'">
        <UserPlus v-if="product.purchase_type === 'guest'" class="size-3" />
        <Lock v-else class="size-3" />
        {{ getPurchaseTypeLabel(product.purchase_type) }}
      </Badge>
      <Badge :variant="product.fulfillment_type === 'auto' ? 'info' : 'neutral'">
        <Zap v-if="product.fulfillment_type === 'auto'" class="size-3" />
        <Clock v-else class="size-3" />
        {{ getFulfillmentTypeLabel(product.fulfillment_type) }}
      </Badge>
      <Badge :variant="getStockBadgeVariant(product.stock_status)">{{ getStockStatusLabel(product) }}</Badge>
      <template v-if="!compact">
        <Badge v-for="(tag, index) in product.tags" :key="index" variant="neutral">{{ tag }}</Badge>
      </template>
    </div>

    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5 border-b pb-[17px]"
      :class="{ 'text-warning': price.kind === 'member', 'text-success': price.kind === 'wholesale', 'text-danger': price.kind === 'promotion' }">
      <span class="sr-only">{{ t('orderDetail.unitPriceLabel') }}</span>
      <strong class="leading-tight tracking-tight tabular-nums" :class="compact ? 'text-2xl' : 'text-[30px] lg:text-[34px]'">
        {{ formatPrice(price.final, '') }}<span class="ml-1.5 text-sm font-medium text-muted-foreground">{{ siteCurrency }}</span>
      </strong>
      <s v-if="price.original != null" class="text-sm text-muted-foreground">{{ formatPrice(price.original, siteCurrency) }}</s>
      <Badge v-if="price.wholesale" variant="success">{{ t('products.wholesaleTag') }}</Badge>
      <Badge v-else-if="price.skuPromotion || price.kind === 'promotion'" variant="danger">{{ t('products.promotionTag') }}</Badge>
      <Badge v-if="price.kind === 'member'" variant="warning">{{ t('products.memberPriceTag') }}</Badge>
      <span v-if="price.saved != null" class="text-xs font-medium">{{ t('products.saveAmount') }} {{ formatPrice(price.saved) }}</span>
    </div>

    <div v-if="selectedSkuWholesaleRules.length" class="space-y-2 rounded-xl bg-success-soft p-3">
      <h2 class="text-sm font-semibold">{{ t('products.wholesaleRulesTitle') }}</h2>
      <div class="flex flex-wrap gap-2">
        <Badge v-for="tier in selectedSkuWholesaleRules" :key="tier.min_quantity" variant="success">{{ formatWholesaleTier(tier) }}</Badge>
      </div>
    </div>
    <div v-if="hasPromotionRules(product)" class="space-y-1.5 rounded-xl bg-warning-soft p-3">
      <h2 class="flex items-center gap-1.5 text-sm font-semibold"><Tag class="size-4" />{{ t('products.promotionRulesTitle') }}</h2>
      <p v-for="rule in getPromotionRules(product)" :key="rule.id" class="text-[13px]">{{ formatPromotionRule(rule) }}</p>
    </div>

    <SkuSelector v-if="activeSkus.length" v-model="selectedSkuId" :skus="activeSkus"
      :available="isSkuPurchasable" :display="skuDisplayText" :stock="skuStockText" :unit-price="skuUnitPrice" />

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-3" :class="{ 'w-full justify-between': compact }">
        <h2 class="text-sm font-semibold">{{ t('productDetail.quantity') }}</h2>
        <QuantitySelector v-model="quantity" :min="quantityEffectiveMin" :max="quantityEffectiveLimit" />
      </div>
      <p v-if="!compact && subtotal" class="hidden flex-wrap items-baseline gap-2 lg:flex" aria-live="polite">
        <span class="text-[13px] text-muted-foreground">{{ t('productDetail.estimatedSubtotal') }}</span>
        <strong class="text-xl tabular-nums">{{ subtotal }} <span class="text-xs font-medium text-muted-foreground">{{ siteCurrency }}</span></strong>
      </p>
    </div>
    <p v-if="cannotPurchaseReason || purchaseWarning" role="alert" class="rounded-xl bg-warning-soft p-3 text-sm text-warning">
      {{ cannotPurchaseReason || purchaseWarning }}
    </p>
  </div>
</template>
