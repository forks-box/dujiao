import { ref, onMounted, computed, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useAppStore } from '../stores/app'
import { productAPI } from '../api'
import { useAffiliateProductLink } from './useAffiliateProductLink'
import { useProductPurchase } from './useProductPurchase'

export function useProductDetail(options: { onLoaded?: () => void } = {}) {
  const route = useRoute()
  const router = useRouter()
  const appStore = useAppStore()
  const loading = ref(true)
  const product = ref<any>(null)
  const purchase = useProductPurchase(product)
  const {
    selectedSkuId, selectedSku, images, price, getLocalizedText, formatPrice, siteCurrency,
    hasSkuPromotionPrice, getSkuPromotionPriceAmount, hasPromotionPrice, getPromotionPriceAmount,
  } = purchase
  const { canShareAffiliateLink, copyAffiliateLink, affiliateRateHint } = useAffiliateProductLink(
    computed(() => String(product.value?.slug || '')),
    { productId: () => Number(product.value?.id || 0), skuId: () => selectedSkuId.value },
  )
  const relatedPosts = computed<any[]>(() => product.value?.related_posts || [])
  const formatRelatedPostDate = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString(appStore.locale, { year: 'numeric', month: 'long', day: 'numeric' })
  }
  const currentImage = ref<string>('')
  const categoryName = computed(() => {
    const category = product.value?.category?.name
    return category ? getLocalizedText(category) : ''
  })

  /**
   * 返回商品列表的目标路由。
   * 优先级：
   *   1. 浏览器历史的上一页是列表页 → 直接回去（保留 ?page= 等 query）
   *   2. 商品所属分类有 slug → 跳到该分类页
   *   3. 兜底 → /products
   */
  const LIST_ROUTE_NAMES = new Set(['home', 'products', 'category-products'])
  const backToListTo = computed<string | object>(() => {
    const back = (history.state as Record<string, unknown>)?.back
    if (typeof back === 'string' && back) {
      try {
        const resolved = router.resolve(back)
        if (LIST_ROUTE_NAMES.has(String(resolved.name))) {
          return back
        }
      } catch {
        // 无法解析时忽略，走后续兜底
      }
    }
    const categorySlug = product.value?.category?.slug
    if (categorySlug) {
      return { name: 'category-products', params: { slug: categorySlug } }
    }
    return '/products'
  })

  // Vault 与 Atelier 使用这些独立的展示字段，报价来源与 Classic 相同。
  const selectedSkuMemberPrice = computed(() => price.value.memberPrice)
  const hasMemberPrice = computed(() => selectedSkuMemberPrice.value !== null)
  const hasSelectedSkuWholesalePrice = computed(() => !!price.value.wholesale)
  const selectedSkuWholesaleFinalIsMember = computed(() => !!price.value.wholesale?.isMember)
  const selectedSkuWholesaleFinalPrice = computed(() => price.value.wholesale?.final ?? null)
  const selectedSkuPromotionPrice = computed(() => price.value.skuPromotion?.price ?? null)
  const selectedSkuPromotionFinalIsMember = computed(() => price.value.skuPromotion?.memberFinal != null)
  const selectedSkuPromotionFinalPrice = computed(() => price.value.skuPromotion?.memberFinal ?? selectedSkuPromotionPrice.value)
  const showSelectedSkuMemberBadge = computed(() => price.value.kind === 'member')

  // 移动端购买条价格展示
  const mobileBarShowMemberPrice = computed(() => {
    if (!selectedSku.value) return false
    if (hasSelectedSkuWholesalePrice.value) return selectedSkuWholesaleFinalIsMember.value
    if (hasSkuPromotionPrice(selectedSku.value)) return selectedSkuPromotionFinalIsMember.value
    return hasMemberPrice.value
  })
  const mobileBarMemberPriceDisplay = computed(() => {
    if (hasSelectedSkuWholesalePrice.value && selectedSkuWholesaleFinalIsMember.value) {
      return formatPrice(selectedSkuWholesaleFinalPrice.value, siteCurrency.value)
    }
    if (selectedSku.value && hasSkuPromotionPrice(selectedSku.value) && selectedSkuPromotionFinalIsMember.value) {
      return formatPrice(selectedSkuPromotionFinalPrice.value, siteCurrency.value)
    }
    if (!selectedSkuMemberPrice.value) return ''
    return formatPrice(selectedSkuMemberPrice.value, siteCurrency.value)
  })
  const mobileBarShowSkuPromotionPrice = computed(() => {
    if (mobileBarShowMemberPrice.value) return false
    if (hasSelectedSkuWholesalePrice.value) return false
    return !!selectedSku.value && hasSkuPromotionPrice(selectedSku.value)
  })
  const mobileBarSkuPromotionPriceDisplay = computed(() => {
    if (!selectedSku.value) return ''
    return formatPrice(getSkuPromotionPriceAmount(selectedSku.value), siteCurrency.value)
  })
  const mobileBarShowSkuPrice = computed(() => {
    if (mobileBarShowMemberPrice.value || mobileBarShowSkuPromotionPrice.value) return false
    return !!selectedSku.value
  })
  const mobileBarSkuPriceDisplay = computed(() => {
    if (!selectedSku.value) return ''
    return formatPrice(selectedSku.value.price_amount, siteCurrency.value)
  })
  const mobileBarShowProductPromotionPrice = computed(() => {
    if (selectedSku.value) return false
    return product.value ? hasPromotionPrice(product.value) : false
  })
  const mobileBarProductPromotionPriceDisplay = computed(() => {
    if (!product.value) return ''
    return formatPrice(getPromotionPriceAmount(product.value), siteCurrency.value)
  })
  const mobileBarProductPriceDisplay = computed(() => {
    if (!product.value) return ''
    return formatPrice(product.value.price_amount, siteCurrency.value)
  })

  const loadProduct = async () => {
    loading.value = true
    try {
      const slug = route.params.slug as string
      const response = await productAPI.detail(slug)
      product.value = response.data.data || null
      currentImage.value = images.value[0] || ''
      const { sku, quantity } = route.query
      purchase.initSelection(
        typeof sku === 'string' ? Number(sku) : undefined,
        typeof quantity === 'string' ? Number(quantity) : undefined,
      )
      loading.value = false
      await nextTick()
      options.onLoaded?.()
    } catch (error) {
      console.error('Failed to load product:', error)
      product.value = null
      selectedSkuId.value = 0
    } finally {
      loading.value = false
    }
  }

  const canonicalUrl = computed(() => {
    if (!product.value?.slug) return ''
    const fromConfig = String(appStore.config?.brand?.site_url || '').trim().replace(/\/+$/, '')
    const base = fromConfig || window.location.origin.replace(/\/+$/, '')
    return `${base}/products/${product.value.slug}`
  })

  useHead({
    title: () => product.value ? getLocalizedText(product.value.title) : '',
    link: () => {
      if (!canonicalUrl.value) return []
      return [{ rel: 'canonical', href: canonicalUrl.value }]
    },
    meta: () => {
      if (!product.value) return []
      const seoMeta = product.value.seo_meta || {}
      const seoKeywords = getLocalizedText(seoMeta.keywords) || (typeof seoMeta.keywords === 'string' ? seoMeta.keywords : '')
      const seoDescription = getLocalizedText(seoMeta.description) || (typeof seoMeta.description === 'string' ? seoMeta.description : '')
      const tags = []

      if (seoKeywords) tags.push({ name: 'keywords', content: seoKeywords })
      if (seoDescription) tags.push({ name: 'description', content: seoDescription })

      tags.push({ property: 'og:type', content: 'product' })
      if (product.value.title) {
        tags.push({ property: 'og:title', content: getLocalizedText(product.value.title) })
      }
      if (seoDescription) {
        tags.push({ property: 'og:description', content: seoDescription })
      }
      if (images.value && images.value.length > 0) {
        tags.push({ property: 'og:image', content: images.value[0] })
      }
      if (canonicalUrl.value) {
        tags.push({ property: 'og:url', content: canonicalUrl.value })
      }

      tags.push({ name: 'twitter:card', content: 'summary_large_image' })
      if (product.value.title) {
        tags.push({ name: 'twitter:title', content: getLocalizedText(product.value.title) })
      }
      if (seoDescription) {
        tags.push({ name: 'twitter:description', content: seoDescription })
      }
      if (images.value && images.value.length > 0) {
        tags.push({ name: 'twitter:image', content: images.value[0] })
      }

      return tags
    },
    script: () => {
      if (!product.value) return []
      const title = getLocalizedText(product.value.title)
      const seoMeta = product.value.seo_meta || {}
      const description = getLocalizedText(seoMeta.description) || (typeof seoMeta.description === 'string' ? seoMeta.description : '')
      const priceAmount = product.value.price_amount || '0'
      const currency = siteCurrency.value || 'CNY'

      const jsonLd: Record<string, any> = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: title,
        url: canonicalUrl.value || window.location.href,
        offers: {
          '@type': 'Offer',
          price: priceAmount,
          priceCurrency: currency,
          availability: product.value.stock_status === 'out_of_stock'
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
        },
      }
      if (description) jsonLd.description = description
      if (images.value.length > 0) jsonLd.image = images.value
      if (product.value.category?.name) {
        jsonLd.category = getLocalizedText(product.value.category.name)
      }

      return [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify(jsonLd),
      }]
    },
  })

  onMounted(loadProduct)

  return {
    ...purchase,
    loading, relatedPosts, formatRelatedPostDate, currentImage, categoryName, backToListTo, loadProduct,
    canShareAffiliateLink, copyAffiliateLink, affiliateRateHint,
    selectedSkuMemberPrice, hasMemberPrice, showSelectedSkuMemberBadge,
    hasSelectedSkuWholesalePrice, selectedSkuWholesaleFinalIsMember, selectedSkuWholesaleFinalPrice,
    selectedSkuPromotionPrice, selectedSkuPromotionFinalIsMember, selectedSkuPromotionFinalPrice,
    // 移动端购买条
    mobileBarShowMemberPrice, mobileBarMemberPriceDisplay,
    mobileBarShowSkuPromotionPrice, mobileBarSkuPromotionPriceDisplay,
    mobileBarShowSkuPrice, mobileBarSkuPriceDisplay,
    mobileBarShowProductPromotionPrice, mobileBarProductPromotionPriceDisplay, mobileBarProductPriceDisplay,
  }
}
