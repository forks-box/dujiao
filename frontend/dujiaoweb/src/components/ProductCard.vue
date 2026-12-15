<template>
  <!-- row：列表模式的表格行。列宽与 ProductCatalog 里的表头保持一致（见 rowColsClass） -->
  <article
    v-if="row"
    class="prow group relative cursor-pointer items-center gap-x-4 rounded-2xl bg-secondary/60 p-2 focus-visible:outline-2 focus-visible:outline-primary @max-[760px]:flex @max-[760px]:gap-3 @min-[760px]:px-3"
    :class="[rowColsClass, soldOut && 'opacity-55']"
    :style="{ '--h': hue }"
    role="link"
    tabindex="0"
    @click="$emit('click', product.slug)"
    @keydown.enter="$emit('click', product.slug)"
  >
    <div class="flex min-w-0 items-center gap-3 @max-[760px]:flex-1">
      <div
        class="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl @min-[760px]:h-16 @min-[760px]:w-16"
        :class="[hasImage ? 'bg-muted' : 'bg-[hsl(var(--h)_62%_94%)] dark:bg-[hsl(var(--h)_32%_17%)]', soldOut && 'grayscale']"
      >
        <template v-if="hasImage">
          <img :src="displayImageSrc" alt="" aria-hidden="true" loading="lazy" decoding="async" class="absolute inset-0 h-full w-full scale-150 object-cover opacity-60 blur-lg saturate-150" />
          <img :src="displayImageSrc" :alt="title" loading="lazy" decoding="async" class="pcard-tile relative h-9 w-9 rounded-lg object-cover @min-[760px]:h-10 @min-[760px]:w-10" @error="handleImageError" />
        </template>
        <span v-else aria-hidden="true" class="text-xl font-extrabold text-[hsl(var(--h)_55%_38%)] dark:text-[hsl(var(--h)_55%_76%)]">{{ monogram }}</span>
      </div>
      <div class="min-w-0">
        <h3 class="flex items-center gap-2 text-sm font-semibold leading-snug @min-[760px]:text-[15px]">
          <span class="line-clamp-2 @min-[760px]:line-clamp-1">{{ title }}</span>
          <span v-if="flag" class="pcard-flag shrink-0 @max-[760px]:hidden" :class="flag.class">{{ flag.label }}</span>
        </h3>
        <!-- 小屏没有独立的列，交付方式和库存并到标题下面 -->
        <p v-if="description" class="mt-0.5 truncate text-[13px] text-muted-foreground @max-[760px]:hidden">{{ description }}</p>
        <p class="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground empty:hidden">
          <span class="inline-flex min-w-0 items-center gap-1 overflow-hidden whitespace-nowrap @min-[760px]:hidden">
            <Zap v-if="product.fulfillment_type === 'auto'" class="h-3 w-3 shrink-0 fill-current text-info" aria-hidden="true" />
            <Clock v-else class="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
            {{ getFulfillmentTypeLabel(product.fulfillment_type) }}
          </span>
          <span class="shrink-0 @min-[760px]:hidden" :class="stock.text">{{ getStockStatusLabel(product) }}</span>
          <span v-for="(tag, tagIndex) in (product.tags ?? []).slice(0, maxTags)" :key="tagIndex" class="truncate rounded bg-card px-1.5 leading-5 @max-[760px]:hidden">
            {{ tag }}
          </span>
        </p>
      </div>
    </div>

    <span class="@max-[760px]:hidden">
      <span
        class="inline-flex h-6 items-center gap-1 rounded-full bg-card px-2.5 text-xs font-medium text-foreground"
      >
        <Zap v-if="product.fulfillment_type === 'auto'" class="h-3 w-3 shrink-0 fill-current text-info" aria-hidden="true" />
        <Clock v-else class="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
        {{ getFulfillmentTypeLabel(product.fulfillment_type) }}
      </span>
    </span>

    <span class="flex min-w-0 items-center gap-1.5 text-[13px] @max-[760px]:hidden" :class="stock.text">
      <span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="stock.dot" aria-hidden="true"></span>
      <span class="truncate">{{ getStockStatusLabel(product) }}</span>
    </span>

    <div class="flex shrink-0 flex-col items-end tabular-nums">
      <span v-if="price.discounted" class="theme-price-original text-[11px] leading-tight"
        :aria-label="t('products.originalPriceAria', { price: formatPrice(product.price_amount, siteCurrency) })">
        {{ formatPrice(product.price_amount, siteCurrency) }}
      </span>
      <span class="flex items-baseline gap-1 whitespace-nowrap" :class="price.class" :aria-label="price.aria">
        <b class="text-[19px] font-bold leading-tight tracking-tight">{{ formatPrice(price.amount, '') }}</b>
        <span v-if="siteCurrency" class="text-[11px] font-semibold text-muted-foreground">{{ siteCurrency }}</span>
      </span>
    </div>

    <button
      type="button"
      class="prow-buy inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground text-[13px] font-semibold text-background disabled:pointer-events-none disabled:bg-secondary disabled:text-muted-foreground @max-[760px]:w-9"
      :aria-label="t('products.quickBuyAria')"
      :disabled="soldOut"
      @click.stop="$emit('quickBuy', product)"
      @keydown.enter.stop
    >
      <ShoppingCart v-if="!soldOut" class="h-4 w-4 @min-[760px]:h-3.5 @min-[760px]:w-3.5" />
      <span class="@max-[760px]:hidden">{{ soldOut ? t('quickBuy.soldOut') : t('products.quickBuy') }}</span>
    </button>
  </article>

  <article
    v-else
    class="pcard theme-float group relative flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-[18px] bg-card text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    :class="soldOut && 'opacity-60'"
    :style="{ '--h': hue }"
    role="link"
    tabindex="0"
    @click="$emit('click', product.slug)"
    @keydown.enter="$emit('click', product.slug)"
  >
    <div class="cover relative grid aspect-[1.67] shrink-0 place-items-center overflow-hidden"
      :class="[hasImage ? 'bg-muted' : 'bg-[hsl(var(--h)_62%_94%)] dark:bg-[hsl(var(--h)_32%_17%)]', soldOut && 'grayscale']">
      <template v-if="hasImage">
        <img :src="displayImageSrc" alt="" aria-hidden="true" loading="lazy" decoding="async"
          class="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-xl" />
        <img :src="displayImageSrc" :alt="title" loading="lazy" decoding="async"
          class="cover-image absolute inset-0 h-full w-full" :class="isCover ? 'object-cover' : 'object-contain p-4'"
          @error="handleImageError" />
      </template>
      <span v-else role="img" :aria-label="title"
        class="text-4xl font-bold text-[hsl(var(--h)_55%_38%)] md:text-5xl dark:text-[hsl(var(--h)_55%_76%)]">
        {{ monogram }}
      </span>
      <span v-if="flag" class="pcard-flag absolute left-2 top-2" :class="flag.class">{{ flag.label }}</span>
    </div>
    <div class="caption flex min-w-0 flex-1 flex-col p-3 sm:p-4 xl:p-5">
      <h3 class="line-clamp-2 break-words text-[15px] font-semibold leading-snug tracking-tight sm:text-lg xl:text-xl">
        {{ title }}
      </h3>
      <p v-if="description" class="mt-1 truncate text-xs text-muted-foreground sm:text-sm">{{ description }}</p>
      <div class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <span class="inline-flex items-center gap-1">
          <Zap v-if="product.fulfillment_type === 'auto'" class="size-3 text-primary" aria-hidden="true" />
          <Clock v-else class="size-3" aria-hidden="true" />
          {{ getFulfillmentTypeLabel(product.fulfillment_type) }}
        </span>
        <span v-for="(tag, tagIndex) in (product.tags ?? []).slice(0, maxTags)" :key="tagIndex"
          class="max-w-full truncate rounded bg-secondary px-1.5 leading-5">{{ tag }}</span>
        <span v-if="product.stock_status === 'low_stock'" class="font-medium text-warning">{{ getStockStatusLabel(product) }}</span>
      </div>
      <div class="offer mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
        <div class="min-w-0 max-w-full tabular-nums">
          <span v-if="price.discounted" class="theme-price-original block text-xs"
            :aria-label="t('products.originalPriceAria', { price: formatPrice(product.price_amount, siteCurrency) })">
            {{ formatPrice(product.price_amount, siteCurrency) }}
          </span>
          <span class="flex flex-wrap items-baseline gap-1" :class="price.class" :aria-label="price.aria">
            <b class="break-all text-lg font-semibold leading-tight tracking-tight sm:text-2xl">{{ formatPrice(price.amount, '') }}</b>
            <span v-if="siteCurrency" class="text-[11px] font-medium text-muted-foreground">{{ siteCurrency }}</span>
          </span>
        </div>
        <button type="button" class="pcard-cart min-h-8 rounded-full bg-secondary px-3 text-[13px] font-medium transition-colors hover:bg-foreground hover:text-background disabled:pointer-events-none sm:px-4"
          :aria-label="t('products.quickBuyAria')" :disabled="soldOut" @click.stop="$emit('quickBuy', product)" @keydown.enter.stop>
          {{ soldOut ? t('quickBuy.soldOut') : t('market.shop') }}
        </button>
      </div>
    </div>
  </article>
</template>

<script lang="ts">
/** 列表模式的列：商品 | 交付方式 | 库存 | 价格 | 购买。表头和每一行共用，才能对齐 */
export const rowColsClass = '@min-[760px]:grid @min-[760px]:grid-cols-[minmax(0,1fr)_6.5rem_8.5rem_8rem_5.25rem]'
</script>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, ref, watch } from 'vue'
import { Clock, ShoppingCart, Zap } from 'lucide-vue-next'
import { getFirstImageUrl, getImageUrl, placeholderHue } from '../utils/image'
import { useMarketPrice } from '../composables/useMarketPrice'
import { useLocalized, useProductLabels } from '../composables/useProduct'

const props = withDefaults(defineProps<{
  product: any
  maxTags?: number
  /** 列表模式的表格行，需放在使用 rowColsClass 表头的容器里 */
  row?: boolean
}>(), {
  maxTags: 2,
  row: false,
})

defineEmits<{
  click: [slug: string]
  quickBuy: [product: any]
}>()

const { t } = useI18n()
const { getLocalizedText, siteCurrency, formatPrice } = useLocalized()
const labels = useProductLabels()
const { getFulfillmentTypeLabel, getStockStatusLabel, isSoldOut, hasPromotionRules, hasWholesalePrices } = labels
const getPrice = useMarketPrice(labels)
const displayPrice = computed(() => getPrice(props.product))

const title = computed(() => getLocalizedText(props.product.title))
const soldOut = computed(() => isSoldOut(props.product))
const description = computed(() => getLocalizedText(props.product.description))

const price = computed(() => {
  const p = props.product
  if (displayPrice.value.kind === 'member') {
    return { amount: displayPrice.value.amount, discounted: true, class: 'text-amber-600 dark:text-amber-300', aria: undefined }
  }
  if (displayPrice.value.kind === 'promotion') {
    const amount = displayPrice.value.amount
    return { amount, discounted: true, class: 'theme-price-promotion', aria: t('products.promotionPriceAria', { price: formatPrice(amount, siteCurrency.value) }) }
  }
  return { amount: p.price_amount, discounted: false, class: soldOut.value ? 'text-muted-foreground' : '', aria: t('products.priceAria', { price: formatPrice(p.price_amount, siteCurrency.value) }) }
})

// 封面左上角只放一个最重要的优惠标记
const deal = computed(() => {
  const p = props.product
  if (displayPrice.value.kind === 'member') return { label: t('products.memberPriceTag'), class: 'bg-amber-400 text-black' }
  if (displayPrice.value.kind === 'promotion') return { label: t('products.promotionTag'), class: 'bg-danger text-white' }
  if (hasWholesalePrices(p)) return { label: t('products.wholesaleTag'), class: 'bg-success text-white dark:bg-emerald-950 dark:text-emerald-200' }
  if (hasPromotionRules(p)) return { label: t('products.promotionBadge'), class: 'bg-warm text-white dark:bg-amber-900 dark:text-amber-200' }
  return null
})

const flag = computed(() => soldOut.value
  ? { label: t('products.stockStatus.outOfStock'), class: 'bg-foreground text-background' }
  : deal.value)

const stock = computed(() => ({
  low_stock: { text: 'font-medium text-warning', dot: 'bg-warning' },
  out_of_stock: { text: 'text-muted-foreground', dot: 'bg-muted-foreground/50' },
} as Record<string, { text: string; dot: string }>)[props.product?.stock_status] ?? { text: 'text-muted-foreground', dot: 'bg-success' })

// 无图时用标题首字，托盘和字的色相由商品 id 派生
const monogram = computed(() => Array.from(title.value.trim())[0] ?? '')
const hue = computed(() => placeholderHue(props.product?.id))

const imageErrored = ref(false)
const attemptIdx = ref(0)

const imageCandidates = computed<string[]>(() => {
  const arr: string[] = []
  const primary = getFirstImageUrl(props.product?.images)
  if (primary) arr.push(primary)
  const categoryIcon = props.product?.category?.icon
  if (categoryIcon) {
    const resolved = getImageUrl(categoryIcon)
    if (resolved && resolved !== primary) arr.push(resolved)
  }
  return arr
})

const displayImageSrc = computed(() => imageCandidates.value[attemptIdx.value] ?? '')
const isCover = computed(() => attemptIdx.value === 0 && Boolean(getFirstImageUrl(props.product.images)))
const hasImage = computed(() => Boolean(displayImageSrc.value) && !imageErrored.value)

watch(imageCandidates, () => {
  attemptIdx.value = 0
  imageErrored.value = false
}, { deep: true })

const handleImageError = () => {
  if (attemptIdx.value < imageCandidates.value.length - 1) {
    attemptIdx.value++
  } else {
    imageErrored.value = true
  }
}
</script>

<style scoped>
.pcard {
  transition: transform 250ms var(--ui-ease-out), box-shadow 250ms;
}
.dark .pcard {
  --inset: clamp(5px, .55vw, 9px);
  padding: var(--inset);
  background-image: linear-gradient(#d6edff0a, transparent 85%);
  box-shadow: 0 0 0 1px #d6ecf51a, 0 8px 20px -12px #0008;
}
.dark .cover {
  border-radius: calc(18px - var(--inset));
}
.dark .cover-image { filter: brightness(.91); }
.dark .caption {
  padding: clamp(10px, 1vw, 16px) clamp(6px, .75vw, 12px) clamp(7px, .75vw, 12px);
}
.dark .pcard .pcard-cart:not(:disabled) {
  background: var(--market-tint);
  color: var(--market-green);
  box-shadow: inset 0 0 0 1px #87dec32b;
}

@media (min-width: 641px) {
  .pcard:only-child .caption { justify-content: center; padding: clamp(20px, 3vw, 44px); }
  .pcard:only-child h3 { font-size: clamp(20px, 2.3vw, 30px); }
  .pcard:only-child .offer { margin-top: 16px; align-items: center; justify-content: flex-start; gap: 20px; }
  .pcard:only-child .pcard-cart { min-height: 38px; padding-inline: 24px; background: var(--ui-text-primary); color: var(--ui-bg-page); }
}
.cover-image { transition: transform 300ms var(--ui-ease-out); }
.pcard-tile {
  box-shadow: 0 10px 20px -10px rgba(0, 0, 0, 0.4);
  transition: transform 350ms var(--ui-ease-out);
}

@media (hover: hover) {
  .pcard:hover { transform: translateY(-2px); }
  .dark .pcard:hover {
    box-shadow: 0 0 0 1px #87dec361, 0 14px 28px -14px #000a;
  }
  .dark .pcard:hover .pcard-cart:not(:disabled) {
    background: var(--market-green);
    color: var(--ui-text-on-accent);
  }
  .pcard:hover .cover-image { transform: scale(1.035); }
  .pcard:hover .pcard-cart:not(:disabled) {
    background: var(--ui-text-primary);
    color: var(--ui-bg-page);
  }
}

.prow {
  transition: background-color 200ms, box-shadow 200ms, transform 200ms var(--ui-ease-out);
}
@media (hover: hover) {
  .prow:hover {
    background: var(--color-card);
    transform: translateY(-1px);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05), 0 14px 28px -16px rgba(0, 0, 0, 0.22);
  }
  .dark .prow:hover {
    background: var(--color-secondary);
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12);
  }
}
.prow-buy {
  transition: transform 200ms var(--ui-ease-out);
}
@media (hover: hover) {
  .prow:hover .prow-buy:not(:disabled) {
    transform: scale(1.06);
  }
  .prow:hover .pcard-tile {
    transform: scale(1.1) rotate(-3deg);
  }
}

.pcard-flag {
  border-radius: 999px;
  padding: 0 0.5rem;
  font-size: 11px;
  font-weight: 700;
  line-height: 22px;
}

@media (prefers-reduced-motion: reduce) {
  .pcard,
  .cover-image,
  .pcard-tile {
    transition: none;
  }
}
</style>
