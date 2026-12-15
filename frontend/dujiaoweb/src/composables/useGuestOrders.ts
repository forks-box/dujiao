import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { guestOrderAPI } from '../api'
import { orderStatusVariant, orderStatusLabel } from '../utils/status'
import { debounceAsync } from '../utils/debounce'
import { amountToCents } from '../utils/money'
import { clearGuestOrderAuth, loadGuestOrderAuth, saveGuestOrderAuth } from '../utils/guestOrderAuth'

// 只在本次站内查看详情期间记住列表位置，不保存订单数据或把凭据放进 URL。
let returnPosition: { page: number; filter: string; top: number } | undefined

export function useGuestOrders() {
  const { t } = useI18n()

  const savedAuth = ref<{ email: string; order_password: string }>({ email: '', order_password: '' })
  const email = ref('')
  const orderPassword = ref('')
  const orderNo = ref('')
  const loading = ref(false)
  const searched = ref(false)
  let requestId = 0
  const error = ref('')
  const orders = ref<any[]>([])
  const pagination = ref({
    page: 1,
    page_size: 20,
    total: 0,
    total_page: 1,
  })

  const loadSavedAuth = () => {
    savedAuth.value = loadGuestOrderAuth()
    email.value = savedAuth.value.email
    orderPassword.value = savedAuth.value.order_password
  }

  const hasSavedAuth = computed(() => Boolean(savedAuth.value.email && savedAuth.value.order_password))

  const editSearch = () => {
    debouncedLoadOrders.cancel()
    error.value = ''
    searched.value = false
  }

  const clearSaved = () => {
    requestId++
    debouncedLoadOrders.cancel()
    loading.value = false
    searched.value = false
    returnPosition = undefined
    clearGuestOrderAuth()
    savedAuth.value = { email: '', order_password: '' }
    email.value = ''
    orderPassword.value = ''
    orderNo.value = ''
    orders.value = []
    pagination.value = {
      page: 1,
      page_size: 20,
      total: 0,
      total_page: 1,
    }
    error.value = ''
  }

  const handleSearch = async () => {
    error.value = ''
    if (loading.value) return
    email.value = email.value.trim()
    if (!email.value || !orderPassword.value) {
      error.value = t('guestOrders.errors.missing')
      return
    }
    orderNo.value = orderNo.value.trim()
    await loadOrders(1)
  }

  const loadOrders = async (page: number) => {
    const id = ++requestId
    const auth = { email: email.value, order_password: orderPassword.value }
    const filter = orderNo.value
    loading.value = true
    error.value = ''
    try {
      const response = await guestOrderAPI.list({
        ...auth,
        order_no: filter || undefined,
        page,
        page_size: pagination.value.page_size,
      })
      if (id !== requestId) return
      if (email.value !== auth.email || orderPassword.value !== auth.order_password || orderNo.value !== filter) return
      searched.value = true
      orders.value = response.data.data || []
      if (orders.value.length) {
        saveGuestOrderAuth(auth)
        savedAuth.value = auth
      }
      pagination.value = response.data.pagination || pagination.value
      if (orderNo.value && orders.value.length === 0) {
        error.value = t('guestOrders.errors.notFound')
      }
    } catch (err: any) {
      if (id !== requestId) return
      searched.value = false
      orders.value = []
      error.value = err.message || t('guestOrders.errors.searchFailed')
    } finally {
      if (id === requestId) loading.value = false
    }
  }

  const debouncedLoadOrders = debounceAsync(loadOrders, 300)

  const emptyMessage = computed(() => {
    if (orderNo.value) {
      return t('guestOrders.emptyOrderNo')
    }
    return t('guestOrders.empty')
  })

  const changePage = (page: number) => {
    if (page < 1 || page > pagination.value.total_page) return
    debouncedLoadOrders(page)
  }

  const statusLabel = (status: string) => orderStatusLabel(t, status)
  const statusVariant = (status: string) => orderStatusVariant(status)

  // vault 模板：BadgeTone → vault pill 类名（classic 不使用）
  const statusPillClass = (status?: string) => {
    const map: Record<string, string> = {
      success: 'pill-done',
      warning: 'pill-low',
      danger: 'pill-sale',
      info: 'pill-stock',
      accent: 'pill-sale',
      neutral: 'pill-out',
    }
    return map[orderStatusVariant(status)] || 'pill-out'
  }

  const formatMoney = (amount?: string, currency?: string) => {
    if (amount === null || amount === undefined || amount === '') return '-'
    if (currency === null || currency === undefined || currency === '') {
      return String(amount)
    }
    return `${amount} ${currency}`
  }

  const formatDiscountMoney = (amount?: string, currency?: string) => {
    return hasDiscountAmount(amount) ? `-${formatMoney(amount, currency)}` : formatMoney(amount, currency)
  }

  const hasDiscountAmount = (amount?: string) => {
    if (amount === null || amount === undefined || amount === '') return false
    const valueCents = amountToCents(amount)
    return valueCents !== null && valueCents > 0
  }

  const hasDiscount = (order: any) => {
    if (!order) return false
    return hasDiscountAmount(order.discount_amount) || hasDiscountAmount(order.promotion_discount_amount)
  }

  const formatDate = (raw?: string) => {
    if (!raw) return ''
    const date = new Date(raw)
    if (Number.isNaN(date.getTime())) return raw
    return date.toLocaleString()
  }

  onBeforeRouteLeave((to) => {
    returnPosition = searched.value && to.name === 'guest-order-detail'
      ? { page: pagination.value.page, filter: orderNo.value, top: window.scrollY }
      : undefined
  })

  onMounted(async () => {
    const previous = returnPosition
    returnPosition = undefined
    loadSavedAuth()
    if (!hasSavedAuth.value) return
    orderNo.value = previous?.filter ?? ''
    await loadOrders(previous?.page ?? 1)
    if (previous && searched.value) {
      await nextTick()
      window.scrollTo(0, previous.top)
    }
  })

  onUnmounted(() => {
    requestId++
    debouncedLoadOrders.cancel()
  })

  return {
    savedAuth,
    searched,
    email,
    orderPassword,
    orderNo,
    loading,
    error,
    orders,
    pagination,
    hasSavedAuth,
    clearSaved,
    handleSearch,
    editSearch,
    emptyMessage,
    changePage,
    statusLabel,
    statusVariant,
    statusPillClass,
    formatMoney,
    formatDiscountMoney,
    hasDiscountAmount,
    hasDiscount,
    formatDate,
  }
}
