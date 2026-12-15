import { useProductLabels } from './useProduct'

// 排序和卡片共用原有展示价优先级。付款金额仍由结算接口决定。
export function useMarketPrice(labels = useProductLabels()) {
  const { getCardExclusivePrice, hasPromotionPrice, getPromotionPriceAmount } = labels
  return (product: any) => {
    const exclusive = getCardExclusivePrice(product)
    if (exclusive !== null) return { amount: exclusive, kind: 'member' }
    if (hasPromotionPrice(product)) return { amount: getPromotionPriceAmount(product), kind: 'promotion' }
    return { amount: product.price_amount, kind: 'regular' }
  }
}
