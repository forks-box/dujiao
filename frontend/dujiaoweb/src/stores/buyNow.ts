import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useSessionStorage } from '@vueuse/core'
import type { CartItem } from './cart'

export const useBuyNowStore = defineStore('buyNow', () => {
    // 同一标签页刷新或登录返回时恢复商品，不包含订单密码和交付资料。
    const item = useSessionStorage<CartItem | null>('buy_now_item', null, {
        serializer: { read: JSON.parse, write: JSON.stringify },
    })

    const hasItem = computed(() => item.value !== null)

    const setItem = (newItem: CartItem) => {
        item.value = { ...newItem }
    }

    const clear = () => {
        item.value = null
    }

    return {
        item,
        hasItem,
        setItem,
        clear,
    }
})
