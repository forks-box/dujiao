<template>
  <TradeLayout class="product-detail-page">
    <!-- Loading Skeleton -->
    <div v-if="loading" class="space-y-6" aria-hidden="true">
      <div class="h-5 w-48 rounded theme-skeleton"></div>
      <div class="grid gap-5 lg:grid-cols-2 lg:gap-8">
        <div class="aspect-[4/3] rounded-xl theme-skeleton lg:aspect-square"></div>
        <div class="trade-panel trade-stack">
          <div class="h-3 w-24 rounded theme-skeleton"></div>
          <div class="h-8 w-3/4 rounded theme-skeleton"></div>
          <div class="h-4 w-full rounded theme-skeleton"></div>
          <div class="h-10 w-40 rounded theme-skeleton"></div>
          <div class="h-12 w-full rounded-full theme-skeleton"></div>
        </div>
      </div>
    </div>

    <!-- Product Content -->
    <div v-else-if="product">
      <BreadcrumbNav
        class="mb-[17px]"
        :items="[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.products'), to: '/products' },
          { label: getLocalizedText(product.title) },
        ]"
      />

      <div class="grid items-start gap-[17px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ProductStage
          class="trade-panel lg:sticky lg:top-[var(--market-page-top)]"
          :images="images"
          :current-image="currentImage"
          :product-title="getLocalizedText(product.title)"
          :product-id="product.id"
          @update:current-image="currentImage = $event"
        />

        <div class="trade-panel">
          <div v-if="categoryName" class="mb-2 line-clamp-1 text-[13px] text-muted-foreground">{{ categoryName }}</div>

          <h1 class="text-balance text-2xl font-bold leading-snug tracking-tight md:text-[28px]">
            {{ getLocalizedText(product.title) }}
          </h1>

          <p v-if="getLocalizedText(product.description)" class="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            {{ getLocalizedText(product.description) }}
          </p>

          <div class="mt-4 flex flex-wrap items-center gap-1.5">
            <Badge :variant="product.purchase_type === 'guest' ? 'warning' : 'success'">
              <UserPlus v-if="product.purchase_type === 'guest'" class="h-3 w-3" />
              <Lock v-else class="h-3 w-3" />
              {{ getPurchaseTypeLabel(product.purchase_type) }}
            </Badge>
            <Badge :variant="product.fulfillment_type === 'auto' ? 'info' : 'neutral'">
              <Zap v-if="product.fulfillment_type === 'auto'" class="h-3 w-3" />
              <Clock v-else class="h-3 w-3" aria-hidden="true" />
              {{ getFulfillmentTypeLabel(product.fulfillment_type) }}
            </Badge>
            <Badge :variant="getStockBadgeVariant(product.stock_status)">
              {{ getStockStatusLabel(product) }}
            </Badge>
            <Badge v-for="(tag, index) in product.tags || []" :key="index" variant="neutral">{{ tag }}</Badge>
          </div>

          <!-- 价格：数字大、币种小；有优惠时原价划线跟在后面，下面一行说明省了多少 -->
          <div class="my-[17px] border-y py-[17px]" :class="price.tone">
            <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span class="text-[32px] font-bold leading-none tracking-tight tabular-nums" :class="!price.tone && 'text-foreground'">
                {{ formatPrice(price.final, '') }}<span class="ml-1.5 text-sm font-medium text-muted-foreground">{{ siteCurrency }}</span>
              </span>
              <span v-if="price.original" class="theme-price-original">{{ formatPrice(price.original, siteCurrency) }}</span>
              <Badge v-if="(selectedSku && hasSkuPromotionPrice(selectedSku)) || (!selectedSku && hasPromotionPrice(product))" variant="danger">
                {{ t('products.promotionTag') }}
              </Badge>
              <Badge v-if="showSelectedSkuMemberBadge" variant="warning">{{ t('products.memberPriceTag') }}</Badge>
              <Badge v-if="hasSelectedSkuWholesalePrice" variant="success">{{ t('products.wholesaleTag') }}</Badge>
            </div>
            <p v-if="price.note" class="mt-2 text-sm font-medium">{{ price.note }}</p>
          </div>

          <!-- 批发价规则展示 -->
          <div v-if="selectedSkuWholesaleRules.length" class="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 dark:border-emerald-800/50 dark:bg-emerald-950/20">
            <h2 class="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
              {{ t('products.wholesaleRulesTitle') }}
            </h2>
            <div class="flex flex-wrap gap-2">
              <Badge v-for="tier in selectedSkuWholesaleRules" :key="`${tier.sku_id || tier.sku_code || 'all'}-${tier.min_quantity}`" variant="success" class="rounded-full px-3 py-1 font-medium">
                {{ formatWholesaleTier(tier) }}
              </Badge>
            </div>
          </div>

          <!-- 活动规则展示 -->
          <div v-if="hasPromotionRules(product)" class="mt-5 rounded-2xl border border-orange-200 dark:border-orange-800/50 bg-orange-50/50 dark:bg-orange-950/20 px-4 py-3">
            <h2 class="mb-2 text-sm font-bold text-orange-700 dark:text-orange-300 flex items-center gap-1.5">
              <Tag class="w-4 h-4" />
              {{ t('products.promotionRulesTitle') }}
            </h2>
            <ul class="space-y-1">
              <li v-for="rule in getPromotionRules(product)" :key="rule.id" class="text-sm text-orange-600 dark:text-orange-300/90 flex items-center gap-1.5">
                <span class="w-1 h-1 rounded-full bg-orange-400 dark:bg-orange-500 shrink-0"></span>
                <span>{{ formatPromotionRule(rule) }}</span>
              </li>
            </ul>
          </div>

          <SkuSelector v-if="activeSkus.length" v-model="selectedSkuId" class="mt-[17px]"
            :skus="activeSkus" :available="isSkuPurchasable" :display="skuDisplayText" :stock="skuStockText" />
          <p v-if="requiresSKUSelection" class="mt-2 text-xs text-warning">{{ t('productDetail.skuRequired') }}</p>
          <div class="trade-row mt-[17px]">
            <h2 class="text-sm font-semibold">{{ t('productDetail.quantity') }}</h2>
            <QuantitySelector v-model="quantity" :min="quantityEffectiveMin" :max="quantityEffectiveLimit" />
          </div>

          <!-- 手机使用底部固定购买条，限制提示与分享仍在规格下方。 -->
          <div class="mt-[17px] space-y-3 max-lg:empty:hidden">
            <Alert v-if="cannotPurchaseReason" variant="destructive">
              <AlertDescription class="font-semibold">{{ cannotPurchaseReason }}</AlertDescription>
            </Alert>
            <Alert v-if="purchaseWarning" class="border-warning/40 text-warning">
              <AlertDescription class="font-semibold text-warning">{{ purchaseWarning }}</AlertDescription>
            </Alert>

            <Button v-if="requiresLogin" :class="[inkButton, 'hidden w-full lg:inline-flex']" @click="goLogin">
              {{ t('productDetail.loginToBuy') }}
            </Button>
            <div v-else class="hidden grid-cols-2 gap-2 lg:grid">
              <Button variant="secondary" class="h-auto min-h-11 whitespace-normal rounded-full px-2 font-semibold" :disabled="!canPurchase" @click="addToCart">
                <ShoppingCart />
                {{ t('productDetail.addToCart') }}
              </Button>
              <Button :class="inkButton" :disabled="!canPurchase" @click="buyNow">
                {{ t('productDetail.buyNow') }}
              </Button>
            </div>
            <div v-if="canShareAffiliateLink" class="space-y-1">
              <Button variant="ghost" class="w-full" @click="copyAffiliateLink">
                <Link2 class="h-4 w-4" /> {{ t('productDetail.copyAffiliateLink') }}
              </Button>
              <p v-if="affiliateRateHint" class="text-center text-xs text-muted-foreground">{{ affiliateRateHint }}</p>
            </div>
          </div>
        </div>
      </div>

      <div v-if="product.content || relatedPosts.length" class="trade-stack mt-[17px]">
        <section v-if="product.content" class="trade-panel">
          <h2 class="trade-title mb-[17px]">{{ t('productDetail.details') }}</h2>
          <div
            v-html="processHtmlForDisplay(getLocalizedText(product.content))"
            class="prose prose-gray max-w-none theme-prose dark:prose-invert"
          ></div>
        </section>

        <section v-if="relatedPosts.length">
          <h2 class="trade-title mb-[17px]">{{ t('productDetail.relatedPosts') }}</h2>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <router-link
              v-for="rp in relatedPosts"
              :key="rp.id"
              :to="`/blog/${rp.slug}`"
              class="trade-panel group flex flex-col overflow-hidden"
            >
              <div v-if="rp.thumbnail" class="h-32 overflow-hidden rounded-2xl">
                <img :src="getImageUrl(rp.thumbnail)" :alt="getLocalizedText(rp.title)" loading="lazy" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              </div>
              <div class="flex flex-1 flex-col p-3.5">
                <h3 class="mb-2 line-clamp-2 font-semibold">{{ getLocalizedText(rp.title) }}</h3>
                <p v-if="rp.summary" class="mb-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {{ getLocalizedText(rp.summary) }}
                </p>
                <time class="mt-auto text-xs text-muted-foreground">{{ formatRelatedPostDate(rp.published_at) }}</time>
              </div>
            </router-link>
          </div>
        </section>
      </div>

      <div class="mt-[17px]">
        <router-link :to="backToListTo" class="theme-pill-link gap-1 pl-2.5 pr-3.5">
          <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          {{ t('productDetail.backToProducts') }}
        </router-link>
      </div>

      <!-- Mobile Fixed Purchase Bar -->
      <ProductMobileBar
        visible
        :requires-login="requiresLogin"
        :can-purchase="canPurchase"
        :show-member-price="mobileBarShowMemberPrice"
        :member-price-display="mobileBarMemberPriceDisplay"
        :show-sku-promotion-price="mobileBarShowSkuPromotionPrice"
        :sku-promotion-price-display="mobileBarSkuPromotionPriceDisplay"
        :show-sku-price="mobileBarShowSkuPrice"
        :sku-price-display="formatPrice(price.final, siteCurrency)"
        :show-product-promotion-price="mobileBarShowProductPromotionPrice"
        :product-promotion-price-display="mobileBarProductPromotionPriceDisplay"
        :product-price-display="mobileBarProductPriceDisplay"
        @add-to-cart="addToCart"
        @buy-now="buyNow"
        @go-login="goLogin"
      />
    </div>

    <!-- Error State -->
    <EmptyState
      v-else
      size="lg"
      icon="alert"
      :title="t('productDetail.notFound')"
    >
      <template #action>
        <Button class="rounded-full h-10" @click="loadProduct">
          <RotateCw />
          {{ t('errorBoundary.retry') }}
        </Button>
        <Button variant="secondary" as-child class="rounded-full h-10">
          <router-link :to="backToListTo">{{ t('productDetail.backToProducts') }}</router-link>
        </Button>
      </template>
    </EmptyState>
  </TradeLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, Clock, Link2, Lock, RotateCw, ShoppingCart, Tag, UserPlus, Zap } from 'lucide-vue-next'
import { getImageUrl } from '../utils/image'
import { processHtmlForDisplay } from '../utils/content'
import { useProductDetail } from '../composables/useProductDetail'
import TradeLayout from '@/components/market/TradeLayout.vue'
import QuantitySelector from '@/components/product/QuantitySelector.vue'
import SkuSelector from '@/components/product/SkuSelector.vue'
import ProductStage from '../components/product/ProductStage.vue'
import { resolveDetailPrice } from '../utils/detailPrice'
import ProductMobileBar from '../components/product/ProductMobileBar.vue'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import EmptyState from '../components/EmptyState.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const { t } = useI18n()

// 全部业务逻辑由 useProductDetail 提供（与 vault 模板共用，保证功能一致）
const {
  getLocalizedText, siteCurrency, formatPrice,
  getPurchaseTypeLabel, getFulfillmentTypeLabel, getStockBadgeVariant, getStockStatusLabel,
  hasPromotionPrice, getPromotionPriceAmount, getPromotionSaveAmount,
  hasSkuPromotionPrice, getSkuPromotionSaveAmount,
  hasPromotionRules, getPromotionRules,
  formatPromotionRule, formatWholesaleTier, formatRelatedPostDate,
  loading, product, relatedPosts, currentImage, selectedSkuId, quantity, purchaseWarning,
  activeSkus, selectedSku,
  selectedSkuMemberPrice, hasMemberPrice,
  hasSelectedSkuWholesalePrice, selectedSkuWholesaleFinalIsMember, selectedSkuWholesaleFinalPrice,
  selectedSkuWholesaleRules,
  selectedSkuPromotionPrice, selectedSkuPromotionFinalIsMember, selectedSkuPromotionFinalPrice,
  showSelectedSkuMemberBadge,
  isSkuPurchasable, skuDisplayText, skuStockText,
  quantityEffectiveLimit, quantityEffectiveMin,
  requiresLogin, requiresSKUSelection, canPurchase, cannotPurchaseReason,
  categoryName, images,
  backToListTo,
  addToCart, buyNow, goLogin, loadProduct,
  canShareAffiliateLink, copyAffiliateLink, affiliateRateHint,
  mobileBarShowMemberPrice, mobileBarMemberPriceDisplay,
  mobileBarShowSkuPromotionPrice, mobileBarSkuPromotionPriceDisplay,
  mobileBarShowSkuPrice,
  mobileBarShowProductPromotionPrice, mobileBarProductPromotionPriceDisplay, mobileBarProductPriceDisplay,
} = useProductDetail()

const inkButton = 'trade-primary px-2'

const TONE = {
  member: 'text-amber-600 dark:text-amber-300',
  wholesale: 'text-emerald-600 dark:text-emerald-300',
  promotion: 'text-rose-600 dark:text-rose-300',
}

// 当前要展示的价格：成交价、划线原价、优惠说明、强调色。取舍规则见 resolveDetailPrice
const price = computed(() => {
  const sku = selectedSku.value
  const item = product.value
  const resolved = resolveDetailPrice({
    skuPrice: sku?.price_amount,
    wholesale: sku && hasSelectedSkuWholesalePrice.value
      ? { final: selectedSkuWholesaleFinalPrice.value, isMember: selectedSkuWholesaleFinalIsMember.value }
      : undefined,
    skuPromotion: sku && hasSkuPromotionPrice(sku)
      ? {
          price: selectedSkuPromotionPrice.value,
          save: getSkuPromotionSaveAmount(sku),
          memberFinal: selectedSkuPromotionFinalIsMember.value ? selectedSkuPromotionFinalPrice.value : undefined,
        }
      : undefined,
    memberPrice: hasMemberPrice.value ? selectedSkuMemberPrice.value : undefined,
    productPrice: item?.price_amount,
    productPromotion: hasPromotionPrice(item)
      ? { price: getPromotionPriceAmount(item), save: getPromotionSaveAmount(item) }
      : undefined,
  })
  const saved = `${t('products.saveAmount')} ${formatPrice(resolved.saved, siteCurrency.value)}`
  const tag = { member: t('products.memberPriceTag'), wholesale: t('products.wholesaleTag') }[resolved.kind as 'member' | 'wholesale']
  return {
    final: resolved.final,
    original: resolved.original,
    tone: resolved.kind ? TONE[resolved.kind] : '',
    note: resolved.kind ? (tag ? `${tag} · ${saved}` : saved) : '',
  }
})
</script>
