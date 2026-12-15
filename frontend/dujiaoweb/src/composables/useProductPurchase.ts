import { computed, ref, watch, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../stores/app'
import { getImageUrl } from '../utils/image'
import { useCartStore } from '../stores/cart'
import { useBuyNowStore } from '../stores/buyNow'
import { useUserAuthStore } from '../stores/userAuth'
import { useUserProfileStore } from '../stores/userProfile'
import { buildSkuDisplayText, normalizeSkuId } from '../utils/sku'
import { resolveSkuAvailableStock, resolveSkuStockDisplay, type PublicStockDisplay } from '../utils/publicStock'
import { useLocalized, useProductLabels } from './useProduct'
import { toast } from './useToast'
import { resolveDetailPrice } from '../utils/detailPrice'
import { amountToCents, centsToAmount } from '../utils/money'

/** 商品页和快速购买共用的选购状态。只在成功加购或跳转时关闭弹窗。 */
export function useProductPurchase(product: Readonly<Ref<any>>, onComplete?: () => void) {
  const route = useRoute()
  const router = useRouter()
  const { t } = useI18n()
  const appStore = useAppStore()
  const cartStore = useCartStore()
  const buyNowStore = useBuyNowStore()
  const userAuthStore = useUserAuthStore()
  const userProfileStore = useUserProfileStore()

  const { getLocalizedText, siteCurrency, formatPrice } = useLocalized()
  const {
    getPurchaseTypeLabel, getFulfillmentTypeLabel, getStockBadgeVariant, getStockStatusLabel,
    hasPromotionPrice, getPromotionPriceAmount, getPromotionSaveAmount,
    hasSkuPromotionPrice, getSkuPromotionPriceAmount, getSkuPromotionSaveAmount,
    hasPromotionRules, getPromotionRules, hasWholesalePrices, getWholesalePrices,
    resolveWholesalePriceAmount, resolveMemberPriceAmount,
  } = useProductLabels()

  const formatPromotionRule = (rule: any) => {
    const amount = formatPrice(rule.min_amount, siteCurrency.value)
    const value = rule.type === 'percent' ? String(rule.value) : formatPrice(rule.value, siteCurrency.value)
    const hasMin = Number(rule.min_amount) > 0
    switch (rule.type) {
      case 'percent':
        return hasMin ? t('products.promotionHintPercent', { amount, value }) : t('products.promotionHintPercentNoMin', { value })
      case 'fixed':
        return hasMin ? t('products.promotionHintFixed', { amount, value }) : t('products.promotionHintFixedNoMin', { value })
      case 'special_price':
        return hasMin ? t('products.promotionHintSpecial', { amount, value }) : t('products.promotionHintSpecialNoMin', { value })
      default:
        return rule.name || ''
    }
  }

  const selectedSkuId = ref(0)
  const quantity = ref(1)
  const purchaseWarning = ref('')

  const activeSkus = computed(() => {
    const rows = Array.isArray(product.value?.skus) ? product.value.skus : []
    return rows.filter((sku: any) => Boolean(sku?.is_active))
  })

  const selectedSku = computed(() => {
    if (selectedSkuId.value <= 0) return null
    return activeSkus.value.find((sku: any) => normalizeSkuId(sku?.id) === selectedSkuId.value) || null
  })

  // 会员价相关
  const userMemberLevelId = computed(() => Number(userAuthStore.user?.member_level_id || 0))

  const currentMemberDiscountRate = computed(() => {
    if (!userMemberLevelId.value) return 0
    const level = userProfileStore.memberLevels.find((item: any) => Number(item?.id || 0) === userMemberLevelId.value)
    return Number(level?.discount_rate || 0)
  })

  const ensureMemberLevels = () => {
    void userProfileStore.loadMyProductPrices()
    if (userMemberLevelId.value > 0 && userProfileStore.memberLevels.length === 0) {
      void userProfileStore.loadMemberLevels()
    }
  }

  const getMemberPriceForSku = (skuId: number, basePrice: any): number | null => {
    const price = resolveMemberPriceAmount(
      product.value, skuId, basePrice, userMemberLevelId.value, currentMemberDiscountRate.value,
      userAuthStore.isAuthenticated ? userProfileStore.myProductPrices : [],
    )
    return price === null ? null : Number(price)
  }

  const selectedSkuWholesaleRules = computed(() => {
    const sku = selectedSku.value
    return sku ? getWholesalePrices(product.value, normalizeSkuId(sku.id), sku.sku_code) : []
  })

  // 规格卡按切换到该规格后的有效数量报价，避免把不可达的批发价显示给用户。
  const priceForSku = (sku: any) => {
    const item = product.value
    const skuId = normalizeSkuId(sku?.id)
    const count = boundedQuantity(sku, quantity.value)
    const tier = sku && resolveWholesalePriceAmount(item, sku.price_amount, count, skuId, sku.sku_code, count)
    const promo = hasSkuPromotionPrice(sku) ? getSkuPromotionPriceAmount(sku) : null
    const wholesale = tier != null && Number(tier) < Number(promo ?? sku.price_amount) ? tier : null
    const member = sku ? getMemberPriceForSku(skuId, wholesale ?? promo ?? sku.price_amount) : null
    const input = {
      skuPrice: sku?.price_amount,
      wholesale: wholesale != null ? { final: member ?? wholesale, isMember: member != null } : undefined,
      skuPromotion: promo != null ? { price: promo, save: getSkuPromotionSaveAmount(sku), memberFinal: member } : undefined,
      memberPrice: member,
      productPrice: item?.price_amount,
      productPromotion: hasPromotionPrice(item)
        ? { price: getPromotionPriceAmount(item), save: getPromotionSaveAmount(item) } : undefined,
    }
    return { ...resolveDetailPrice(input), ...input }
  }

  const price = computed(() => priceForSku(selectedSku.value))
  const skuUnitPrice = (sku: any) => formatPrice((sku === selectedSku.value ? price.value : priceForSku(sku)).final, '')
  const subtotal = computed(() => {
    const cents = amountToCents(price.value.final)
    if (cents === null || !Number.isSafeInteger(cents * quantity.value)) return ''
    return centsToAmount(cents * quantity.value)
  })

  const formatWholesaleTier = (tier: any) => {
    return t('products.wholesaleTier', {
      count: Number(tier?.min_quantity || 0),
      price: formatPrice(tier?.unit_price, siteCurrency.value),
    })
  }

  const normalizeStockNumber = (value: unknown) => {
    const numberValue = Number(value)
    if (!Number.isFinite(numberValue)) return 0
    return Math.max(Math.floor(numberValue), 0)
  }

  const normalizeManualStockTotal = (value: unknown) => {
    const numberValue = Number(value)
    if (!Number.isFinite(numberValue)) return 0
    const integerValue = Math.floor(numberValue)
    if (integerValue === -1) return -1
    return Math.max(integerValue, 0)
  }

  const normalizeOptionalLimitNumber = (value: unknown) => {
    const numberValue = Number(value)
    if (!Number.isFinite(numberValue)) return null
    const integerValue = Math.floor(numberValue)
    if (integerValue <= 0) return null
    return integerValue
  }

  const shouldEnforceSkuStock = (sku: any) => {
    if (!sku) return false
    if (sku?.stock_quantity_hidden === true || product.value?.stock_quantity_hidden === true) return false
    if (product.value?.fulfillment_type === 'auto') return true
    if (product.value?.fulfillment_type === 'upstream') return true
    if (product.value?.fulfillment_type !== 'manual') return false
    const total = normalizeManualStockTotal(sku?.manual_stock_total)
    if (total === -1) return false
    return true
  }

  const skuAvailableStock = (sku: any) => {
    if (!sku) return 0
    if (sku.is_sold_out || sku.stock_status === 'out_of_stock') return 0
    if (!shouldEnforceSkuStock(sku) && !sku.stock_quantity_hidden) return null
    return resolveSkuAvailableStock(product.value, sku)
  }

  const isSkuPurchasable = (sku: any) => {
    const available = skuAvailableStock(sku)
    if (available === null) return true
    return available > 0
  }

  const formatSkuStockDisplay = (display: PublicStockDisplay) => {
    switch (display.kind) {
      case 'unlimited':
        return t('productDetail.skuStockUnlimited')
      case 'out':
        return t('productDetail.skuStockOut')
      case 'remaining':
        return t('productDetail.skuStockRemaining', { count: display.count })
      case 'low_stock':
        return t('productDetail.skuStockLow')
      case 'hidden':
        return t('productDetail.skuStockHidden')
      case 'range':
        return t('productDetail.skuStockRange', { min: display.min, max: display.max })
      case 'range_plus':
        return t('productDetail.skuStockRangePlus', { min: display.min })
      case 'in_stock':
      default:
        return t('productDetail.skuStockInStock')
    }
  }

  const skuStockText = (sku: any) => {
    const display = resolveSkuStockDisplay(product.value, sku)
    return formatSkuStockDisplay(display)
  }

  const quantityLimit = (sku: any) => {
    const stock = skuAvailableStock(sku)
    const max = normalizeOptionalLimitNumber(product.value?.max_purchase_quantity)
    return stock === null ? max : Math.min(stock, max ?? stock)
  }
  const quantityEffectiveLimit = computed(() => quantityLimit(selectedSku.value))
  const quantityEffectiveMin = computed(() => normalizeOptionalLimitNumber(product.value?.min_purchase_quantity) ?? 1)
  const boundedQuantity = (sku: any, count: number) =>
    Math.max(quantityEffectiveMin.value, Math.min(count, quantityLimit(sku) ?? count))

  const handleQuantityInput = (event: Event) => {
    const count = Number((event.target as HTMLInputElement).value)
    quantity.value = boundedQuantity(selectedSku.value, Number.isSafeInteger(count) ? count : quantityEffectiveMin.value)
  }

  const purchaseType = computed(() => product.value?.purchase_type || 'member')
  const requiresLogin = computed(() => purchaseType.value === 'member' && !userAuthStore.isAuthenticated)
  const requiresSKUSelection = computed(() => activeSkus.value.length > 1 && !selectedSku.value)
  const stockBelowMinPurchase = computed(() => {
    const limit = quantityEffectiveLimit.value
    if (limit === null) return false
    return limit < quantityEffectiveMin.value
  })
  const canPurchase = computed(() => {
    if (!product.value) return false
    if (activeSkus.value.length === 0) return false
    if (product.value.is_sold_out) return false
    if (requiresSKUSelection.value) return false
    if (product.value.stock_status === 'out_of_stock') return false
    if (selectedSku.value && !isSkuPurchasable(selectedSku.value)) return false
    if (stockBelowMinPurchase.value) return false
    return true
  })
  const cannotPurchaseReason = computed(() => {
    if (!product.value) return ''
    if (requiresLogin.value) return ''
    if (requiresSKUSelection.value) return t('productDetail.skuRequired')
    if (stockBelowMinPurchase.value) return t('productDetail.stockBelowMinPurchase', { count: quantityEffectiveMin.value })
    if (canPurchase.value) return ''
    return t('productDetail.stockUnavailable')
  })
  const images = computed(() => {
    if (!product.value?.images) return []
    let imageArray: string[] = []
    if (Array.isArray(product.value.images)) {
      imageArray = product.value.images
    } else if (product.value.images.images && Array.isArray(product.value.images.images)) {
      imageArray = product.value.images.images
    }
    return imageArray.map(img => getImageUrl(img))
  })

  const skuDisplayText = (sku: any) => {
    return buildSkuDisplayText({
      skuCode: sku?.sku_code,
      specValues: sku?.spec_values,
      fallback: t('productDetail.skuFallback'),
      locale: appStore.locale,
    })
  }

  const initSelection = (skuId?: number, count?: number) => {
    const rows = activeSkus.value
    const requested = rows.find((sku: any) => normalizeSkuId(sku.id) === skuId && isSkuPurchasable(sku))
    const next = requested ?? rows.find((sku: any) => {
      const limit = quantityLimit(sku)
      return limit === null || limit >= quantityEffectiveMin.value
    }) ?? rows.find(isSkuPurchasable) ?? rows[0]
    selectedSkuId.value = normalizeSkuId(next?.id)
    const initial = requested && count !== undefined && Number.isSafeInteger(count) ? count : quantityEffectiveMin.value
    quantity.value = boundedQuantity(next, initial)
    purchaseWarning.value = ''
  }

  watch([selectedSkuId, quantity], () => { purchaseWarning.value = '' })
  watch([quantityEffectiveMin, quantityEffectiveLimit], () => {
    quantity.value = boundedQuantity(selectedSku.value, quantity.value)
  })

  const selectedCartQuantity = () => {
    if (!product.value || !selectedSku.value) return 0
    const productId = Number(product.value.id || 0)
    const skuId = normalizeSkuId(selectedSku.value?.id)
    if (productId <= 0 || skuId <= 0) return 0
    const matched = cartStore.items.find((item) => item.productId === productId && normalizeSkuId(item.skuId) === skuId)
    return Number(matched?.quantity || 0)
  }

  const buildItemPayload = (sku: any) => ({
    productId: product.value.id,
    skuId: normalizeSkuId(sku?.id),
    skuCode: String(sku?.sku_code || ''),
    skuSpecValues: (sku?.spec_values && typeof sku.spec_values === 'object') ? sku.spec_values : undefined,
    skuManualStockTotal: normalizeManualStockTotal(sku?.manual_stock_total),
    skuManualStockLocked: normalizeStockNumber(sku?.manual_stock_locked),
    skuManualStockSold: normalizeStockNumber(sku?.manual_stock_sold),
    skuAutoStockAvailable: normalizeStockNumber(sku?.auto_stock_available),
    skuUpstreamStock: normalizeManualStockTotal(sku?.upstream_stock),
    skuStockStatus: String(sku?.stock_status || ''),
    skuStockDisplayMode: String(sku?.stock_display_mode || product.value?.stock_display_mode || ''),
    skuStockDisplay: String(sku?.stock_display || ''),
    skuStockRangeMin: normalizeStockNumber(sku?.stock_range_min) || undefined,
    skuStockRangeMax: normalizeStockNumber(sku?.stock_range_max) || undefined,
    skuStockQuantityHidden: Boolean(sku?.stock_quantity_hidden || product.value?.stock_quantity_hidden),
    skuStockEnforced: shouldEnforceSkuStock(sku),
    slug: product.value.slug,
    title: product.value.title,
    priceAmount: String(sku?.price_amount || product.value.price_amount || '0.00'),
    wholesalePrices: Array.isArray(product.value.wholesale_prices) ? product.value.wholesale_prices : undefined,
    image: images.value[0],
    minPurchaseQuantity: normalizeOptionalLimitNumber(product.value.min_purchase_quantity) ?? undefined,
    maxPurchaseQuantity: normalizeOptionalLimitNumber(product.value.max_purchase_quantity) ?? undefined,
    purchaseType: product.value.purchase_type,
    fulfillmentType: product.value.fulfillment_type,
    manualFormSchema: product.value.manual_form_schema || {},
    paymentChannelIds: Array.isArray(product.value.payment_channel_ids) && product.value.payment_channel_ids.length > 0 ? product.value.payment_channel_ids : undefined,
    quantity: quantity.value,
  })

  const addToCart = () => {
    if (!product.value) return
    if (!canPurchase.value) return
    purchaseWarning.value = ''
    if (requiresLogin.value) {
      goLogin()
      return
    }
    const sku = selectedSku.value
    const available = skuAvailableStock(sku)
    const cartQty = selectedCartQuantity()
    const nextQuantity = cartQty + quantity.value
    const effectiveLimit = quantityEffectiveLimit.value
    if (effectiveLimit !== null && nextQuantity > effectiveLimit) {
      if (available !== null && effectiveLimit === available) {
        purchaseWarning.value = available > 0
          ? (cartQty > 0
              ? t('productDetail.addCartStockExceededWithCart', { count: available, cartCount: cartQty })
              : t('productDetail.addCartStockExceeded', { count: available }))
          : t('productDetail.stockUnavailable')
        return
      }
      purchaseWarning.value = cartQty > 0
        ? t('productDetail.addCartLimitExceededWithCart', { count: effectiveLimit, cartCount: cartQty })
        : t('productDetail.addCartLimitExceeded', { count: effectiveLimit })
      return
    }
    cartStore.addItem(buildItemPayload(sku), quantity.value)
    onComplete?.()
    toast.success(t('toast.addedToCart'), { action: { label: t('trade.viewCart'), onClick: () => router.push('/cart') } })
  }

  const buyNow = () => {
    purchaseWarning.value = ''
    if (!canPurchase.value) return
    if (!product.value) return
    if (requiresLogin.value) {
      goLogin()
      return
    }

    const sku = selectedSku.value
    const available = skuAvailableStock(sku)
    const limit = quantityEffectiveLimit.value
    if (limit !== null && quantity.value > limit) {
      purchaseWarning.value = available !== null && limit === available
        ? (available > 0 ? t('productDetail.addCartStockExceeded', { count: available }) : t('productDetail.stockUnavailable'))
        : t('productDetail.addCartLimitExceeded', { count: limit })
      return
    }

    buyNowStore.setItem(buildItemPayload(sku))
    onComplete?.()
    router.push('/checkout?mode=buynow')
  }

  const goLogin = () => {
    onComplete?.()
    router.push(`/auth/login?redirect=${encodeURIComponent(route.fullPath)}`)
  }

  watch([userMemberLevelId, () => userAuthStore.user?.id], ensureMemberLevels, { immediate: true })

  return {
    product, initSelection, price, skuUnitPrice, subtotal, images,
    getLocalizedText, siteCurrency, formatPrice,
    getPurchaseTypeLabel, getFulfillmentTypeLabel, getStockBadgeVariant, getStockStatusLabel,
    hasPromotionPrice, getPromotionPriceAmount, getPromotionSaveAmount,
    hasSkuPromotionPrice, getSkuPromotionPriceAmount, getSkuPromotionSaveAmount,
    hasPromotionRules, getPromotionRules, hasWholesalePrices, getWholesalePrices,
    formatPromotionRule, formatWholesaleTier, normalizeSkuId, selectedSkuWholesaleRules,
    selectedSkuId, quantity, purchaseWarning, activeSkus, selectedSku,
    isSkuPurchasable, skuDisplayText, skuStockText,
    quantityEffectiveLimit, quantityEffectiveMin, handleQuantityInput,
    purchaseType, requiresLogin, requiresSKUSelection, canPurchase, cannotPurchaseReason,
    addToCart, buyNow, goLogin,
  }
}
