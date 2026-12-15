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
  <TradeLayout>
    <template #actions>
      <CheckoutSteps current-step="cart" />
    </template>
    <EmptyState v-if="!cartItems.length" icon="cart" :title="t('cart.empty')"
      :action-label="t('cart.emptyAction')" action-to="/products" />
    <div v-else class="trade-stack">
      <section class="trade-panel">
        <div class="trade-row mb-[17px]">
          <h2 class="trade-title flex items-center gap-2">
            {{ t('trade.shoppingList') }}
            <span class="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold tabular-nums">{{ totalItems }}</span>
          </h2>
          <button type="button" class="trade-link" :disabled="syncing" @click="refresh">
            <RefreshCw :class="{ 'animate-spin': syncing }" aria-hidden="true" />{{ t('orders.filters.refresh') }}
          </button>
        </div>
        <div class="cart-lines">
          <div class="cart-columns cart-labels text-xs font-medium text-muted-foreground" aria-hidden="true">
            <span>{{ t('trade.productInfo') }}</span>
            <span class="text-right">{{ t('orderDetail.unitPriceLabel') }}</span>
            <span class="text-center">{{ t('checkout.quantityLabel') }}</span>
            <span class="text-right">{{ t('checkout.totalPriceLabel') }}</span>
            <span class="text-center">{{ t('trade.actions') }}</span>
          </div>
          <article v-for="item in cartItems" :key="cartItemKey(item)" class="cart-columns cart-item">
            <div class="cart-info flex min-w-0 items-center gap-3">
              <RouterLink :to="`/products/${item.slug}`" class="size-14 shrink-0 overflow-hidden rounded-xl bg-secondary xl:size-[72px]"
                tabindex="-1" aria-hidden="true">
                <SmartImage :src="cartItemImage(item)" alt="" img-class="size-full object-cover" />
              </RouterLink>
              <div class="min-w-0">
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
            </div>
            <p class="cart-unit text-right tabular-nums text-muted-foreground">
              {{ formatPrice(item.priceAmount, totalCurrency) }}<span class="lg:hidden"> × {{ item.quantity }}</span>
            </p>
            <QuantitySelector class="cart-quantity" :model-value="item.quantity" :label="getLocalizedText(item.title)"
              :min="itemPurchaseMin(item)" :max="itemMaxQuantity(item)" @update:model-value="updateQty(item, $event)" />
            <p class="cart-subtotal text-right font-semibold tabular-nums">{{ itemSubtotal(item) }}</p>
            <Button variant="ghost" size="icon" class="cart-remove size-11 rounded-full text-muted-foreground hover:text-destructive"
              :aria-label="t('cart.remove') + ' ' + getLocalizedText(item.title)" @click="removeWithUndo(item)"><Trash2 /></Button>
            <p v-if="problem(item) || quantityWarning(item)" role="alert" class="col-span-full text-sm text-destructive">
              {{ problem(item) || quantityWarning(item) }}
            </p>
          </article>
        </div>
      </section>
      <footer class="cart-summary trade-panel" :aria-label="t('cart.summaryTitle')">
        <p v-if="blocked" role="alert" class="col-span-full text-sm text-destructive">{{ t('trade.checkItems') }}</p>
        <Button as-child variant="outline" class="h-11 rounded-full bg-transparent px-5">
          <RouterLink to="/products"><ChevronLeft />{{ t('orders.continueShopping') }}</RouterLink>
        </Button>
        <div class="min-w-0 space-y-1 lg:text-right">
          <p class="text-sm">{{ t('cart.itemsCount') }} <strong class="ml-1 tabular-nums">{{ totalItems }}</strong></p>
          <p class="text-xs leading-5 text-muted-foreground">{{ t('trade.estimateHint') }}</p>
        </div>
        <TradeTotal horizontal :label="t('trade.estimated')" :amount="formatPrice(totalAmount, '')" :currency="totalCurrency" :busy="syncing">
          <Button v-if="syncing || blocked" class="trade-primary w-full" disabled>
            {{ syncing ? t('common.loading') : t('cart.checkout') }}
          </Button>
          <Button v-else as-child class="trade-primary w-full">
            <RouterLink :to="needsLogin ? { path: '/auth/login', query: { redirect: '/checkout' } } : '/checkout'">
              {{ needsLogin ? t('productDetail.loginToBuy') : t('cart.checkout') }}<ArrowRight />
            </RouterLink>
          </Button>
        </TradeTotal>
      </footer>
    </div>
  </TradeLayout>
</template>

<style scoped>
.cart-columns {
  display: grid;
  align-items: center;
  column-gap: clamp(8px, 1.5cqw, var(--trade-gap));
}
.cart-lines { container-type: inline-size; }
.cart-labels { display: none; }
.cart-item { row-gap: 10px; }
.cart-item + .cart-item { border-top: 1px solid var(--ui-border); padding-top: var(--trade-gap); }
.cart-item:not(:last-child) { padding-bottom: var(--trade-gap); }
.cart-unit { font-size: .875rem; }
@media (min-width: 64rem) {
  .cart-summary {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: var(--trade-gap) clamp(20px, 2.2vw, 40px);
    align-items: center;
    position: sticky;
    bottom: var(--trade-gap);
    z-index: 10;
    box-shadow: 0 4px 18px #211c100b;
  }
  .cart-columns {
    grid-template-columns: minmax(0, 1fr) 15% 17% 16% 6%;
    padding-inline: var(--trade-gap);
  }
  .cart-remove { justify-self: center; }
  .cart-labels {
    display: grid;
    min-height: 44px;
    background: var(--ui-bg-soft);
    border-radius: 9px;
  }
  .cart-item { padding-block: var(--trade-gap); }
  .cart-item:last-child { padding-bottom: 4px; }
  .cart-quantity { justify-self: center; }
}
@media (width < 64rem) {
  .cart-summary { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
  .cart-summary > [role="alert"] { width: 100%; }
  .cart-item { grid-template-columns: auto minmax(0, 1fr) 44px; row-gap: 0; column-gap: 10px; }
  .cart-info { grid-area: 1 / 1 / 2 / 3; margin-bottom: 12px; }
  .cart-remove { grid-area: 1 / 3; align-self: start; }
  .cart-quantity { grid-area: 2 / 1 / 4 / 2; }
  .cart-unit { grid-area: 2 / 2 / 3 / 4; font-size: .75rem; align-self: end; }
  .cart-subtotal { grid-area: 3 / 2 / 4 / 4; align-self: start; font-size: 1.125rem; }
}
</style>
