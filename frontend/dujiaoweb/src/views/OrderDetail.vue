<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowLeft } from 'lucide-vue-next'
import TradeLayout from '@/components/market/TradeLayout.vue'
import OrderContents from '@/components/order/OrderContents.vue'
import EmptyState from '@/components/EmptyState.vue'
import { useOrderDetail } from '@/composables/useOrderDetail'

const { t } = useI18n()
const { loading, order, debouncedLoadOrder, cancelOrder, handleDownloadFulfillment } = useOrderDetail()
</script>

<template>
  <TradeLayout :title="t('orderDetail.title')">
    <template #actions>
      <RouterLink class="trade-link" to="/me/orders"><ArrowLeft />{{ t('payment.backToOrders') }}</RouterLink>
    </template>
    <div v-if="loading" class="trade-grid" role="status" :aria-label="t('common.loading')">
      <div class="theme-skeleton h-64 rounded-xl" /><div class="theme-skeleton h-48 rounded-xl" />
    </div>
    <OrderContents v-else-if="order" :order="order" :download="handleDownloadFulfillment"
      @refresh="debouncedLoadOrder()" @cancel="cancelOrder" />
    <EmptyState v-else icon="alert" :title="t('orderDetail.notFound')" :action-label="t('errorBoundary.retry')" @action="debouncedLoadOrder()" />
  </TradeLayout>
</template>
