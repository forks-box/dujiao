<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRight, ChevronLeft, RefreshCw, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import EmptyState from '@/components/EmptyState.vue'
import SmartImage from '@/components/SmartImage.vue'
import TradeLayout from '@/components/market/TradeLayout.vue'
import CheckoutSteps from '@/components/checkout/CheckoutSteps.vue'
import TradeTotal from '@/components/checkout/TradeTotal.vue'
import QuantitySelector from '@/components/product/QuantitySelector.vue'
import { useCart } from '@/composables/useCart'
import { useUserAuthStore } from '@/stores/userAuth'
import type { CartItem } from '@/stores/cart'
import { fulfillmentTypeLabel } from '@/utils/fulfillment'

const { t } = useI18n()
const auth = useUserAuthStore()
const {
  getLocalizedText, formatPrice, totalCurrency, cartItems, totalItems, totalAmount,
  cartItemKey, cartItemImage, itemSkuDisplay, itemSubtotal, itemStockHint, quantityWarning,
  itemPurchaseMin, itemMaxQuantity, removeWithUndo, updateQty,
  syncing, refresh, stockIssues, changedPrices,
} = useCart()

function problem(item: CartItem) {
  const issue = stockIssues.value[cartItemKey(item)]
  if (issue) return t(`trade.${issue}`)
  if (itemMaxQuantity(item) < itemPurchaseMin(item)) return t('cart.stockOut')
  if (item.quantity < itemPurchaseMin(item)) return t('cart.minPurchaseNotMet', { count: itemPurchaseMin(item) })
  if (item.quantity > itemMaxQuantity(item)) return t('cart.stockExceeded', { count: itemMaxQuantity(item) })
  return ''
}
const blocked = computed(() => cartItems.value.some(problem))
const needsLogin = computed(() => !auth.isAuthenticated && cartItems.value.some(item => item.purchaseType === 'member'))
</script>

<template>
  <TradeLayout :title="t('cart.title')">
    <template v-if="cartItems.length" #actions>
      <CheckoutSteps plain current-step="cart" class="w-full sm:w-[25rem]" />
    </template>
    <EmptyState v-if="!cartItems.length" icon="cart" :title="t('cart.empty')"
      :action-label="t('cart.emptyAction')" action-to="/products" />
    <div v-else class="trade-grid">
      <section class="trade-panel">
        <div class="trade-row mb-1">
          <h2 class="trade-title">{{ t('trade.shoppingList') }}</h2>
          <button type="button" class="trade-link" :disabled="syncing" @click="refresh">
            <RefreshCw :class="{ 'animate-spin': syncing }" aria-hidden="true" />{{ t('orders.filters.refresh') }}
          </button>
        </div>
        <div class="divide-y">
          <article v-for="item in cartItems" :key="cartItemKey(item)"
            class="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-3 py-[17px] last:pb-0 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-[17px]">
            <RouterLink :to="`/products/${item.slug}`" class="aspect-square overflow-hidden rounded-xl bg-secondary" tabindex="-1" aria-hidden="true">
              <SmartImage :src="cartItemImage(item)" alt="" img-class="size-full object-cover" />
            </RouterLink>
            <div class="contents min-w-0 sm:block">
              <div class="flex items-start gap-2">
                <div class="min-w-0 flex-1">
                  <RouterLink :to="`/products/${item.slug}`" class="text-[15px] font-semibold leading-snug hover:text-primary sm:text-base">
                    {{ getLocalizedText(item.title) }}
                  </RouterLink>
                  <p class="mt-1 text-[13px] text-muted-foreground">
                    <span v-if="itemSkuDisplay(item)">{{ itemSkuDisplay(item) }} · </span>{{ fulfillmentTypeLabel(t, item.fulfillmentType) }}
                  </p>
                  <div class="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{{ t(item.purchaseType === 'guest' ? 'productPurchase.guest' : 'productPurchase.member') }}</span>
                    <span v-if="!problem(item)">{{ itemStockHint(item) }}</span>
                    <span v-if="changedPrices.includes(cartItemKey(item))" class="text-primary">{{ t('trade.priceUpdated') }}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" class="-mr-2 size-11 rounded-full text-muted-foreground hover:text-destructive"
                  :aria-label="t('cart.remove') + ' ' + getLocalizedText(item.title)" @click="removeWithUndo(item)"><Trash2 /></Button>
              </div>
              <div class="trade-row col-span-full sm:mt-3">
                <QuantitySelector :model-value="item.quantity" :label="getLocalizedText(item.title)"
                  :min="itemPurchaseMin(item)" :max="itemMaxQuantity(item)" @update:model-value="updateQty(item, $event)" />
                <div class="ml-auto text-right tabular-nums">
                  <p class="text-xs text-muted-foreground">{{ formatPrice(item.priceAmount, totalCurrency) }} × {{ item.quantity }}</p>
                  <p class="text-lg font-bold leading-tight">{{ itemSubtotal(item) }}</p>
                </div>
              </div>
              <p v-if="problem(item) || quantityWarning(item)" role="alert" class="col-span-full mt-2 text-sm text-destructive">
                {{ problem(item) || quantityWarning(item) }}
              </p>
            </div>
          </article>
        </div>
      </section>
      <aside class="trade-stack trade-aside trade-panel">
        <h2 class="trade-title max-lg:hidden">{{ t('cart.summaryTitle') }}</h2>
        <div class="trade-row text-sm"><span class="text-muted-foreground">{{ t('cart.itemsCount') }}</span>{{ totalItems }}</div>
        <p v-if="blocked" role="alert" class="text-sm text-destructive">{{ t('trade.checkItems') }}</p>
        <div class="max-lg:contents lg:border-t lg:pt-[17px]">
          <TradeTotal :label="t('trade.estimated')" :amount="formatPrice(totalAmount, '')" :currency="totalCurrency" :busy="syncing">
            <Button v-if="syncing || blocked" class="trade-primary w-full" disabled>
              {{ syncing ? t('common.loading') : t('cart.checkout') }}
            </Button>
            <Button v-else as-child class="trade-primary w-full">
              <RouterLink :to="needsLogin ? { path: '/auth/login', query: { redirect: '/checkout' } } : '/checkout'">
                {{ needsLogin ? t('productDetail.loginToBuy') : t('cart.checkout') }}<ArrowRight />
              </RouterLink>
            </Button>
          </TradeTotal>
        </div>
        <p class="text-xs leading-5 text-muted-foreground">{{ t('trade.estimateHint') }}</p>
        <RouterLink to="/products" class="trade-link justify-center"><ChevronLeft />{{ t('orders.continueShopping') }}</RouterLink>
      </aside>
    </div>
  </TradeLayout>
</template>
