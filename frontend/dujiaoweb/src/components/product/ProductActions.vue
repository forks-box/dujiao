<script setup lang="ts">
import { ShoppingCart } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import type { useProductPurchase } from '@/composables/useProductPurchase'

const props = defineProps<{ purchase: ReturnType<typeof useProductPurchase>; compact?: boolean }>()
const { t } = useI18n()
const { subtotal, siteCurrency, canPurchase, requiresLogin, goLogin, addToCart, buyNow } = props.purchase
const button = 'h-auto min-h-11 min-w-0 whitespace-normal rounded-full px-3 font-semibold'
const primary = 'bg-foreground text-background hover:bg-foreground/85'
</script>

<template>
  <div :class="compact ? 'shrink-0 border-t bg-card theme-safe-bottom' : 'purchase-bar'">
    <div :class="compact ? 'grid gap-3 px-[17px] py-3.5' : 'detail-actions'">
      <p v-if="subtotal" aria-live="polite" class="min-w-0" :class="compact ? 'flex flex-wrap items-baseline justify-between gap-1' : 'lg:hidden'">
        <span class="text-muted-foreground" :class="compact ? 'text-sm' : 'block text-xs'">{{ t('productDetail.estimatedSubtotal') }}</span>
        <strong class="inline-block max-w-full leading-tight tracking-tight tabular-nums" :class="compact ? 'text-[22px]' : 'text-lg'">
          {{ subtotal }} <span class="text-xs font-medium text-muted-foreground">{{ siteCurrency }}</span>
        </strong>
      </p>
      <div class="grid min-w-0 gap-2" :class="{ 'grid-cols-2': !requiresLogin }">
        <Button v-if="requiresLogin" :class="[button, primary]" @click="goLogin">{{ t('productDetail.loginToBuy') }}</Button>
        <template v-else>
          <Button variant="secondary" :class="button" :disabled="!canPurchase" @click="addToCart">
            <ShoppingCart :class="{ 'max-sm:hidden': !compact }" />{{ t('productDetail.addToCart') }}
          </Button>
          <Button :class="[button, primary]" :disabled="!canPurchase" @click="buyNow">{{ t('productDetail.buyNow') }}</Button>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media (width < 64rem) {
  .purchase-bar {
    position: fixed;
    inset: auto 0 0;
    z-index: 45;
    border-top: 1px solid var(--ui-border);
    background: var(--ui-bg-elevated);
    padding: 10px 3% calc(10px + env(safe-area-inset-bottom, 0px));
    box-shadow: 0 -4px 14px #1c241907;
  }
  .detail-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .detail-actions > div { flex: 0 0 clamp(56%, 13rem, 66%); }
  .detail-actions button { padding-inline: 6px; font-size: 13px; }
}
</style>
