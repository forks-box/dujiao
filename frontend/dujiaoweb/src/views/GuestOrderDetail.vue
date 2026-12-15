<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowLeft } from 'lucide-vue-next'
import TradeLayout from '@/components/market/TradeLayout.vue'
import GuestAuthForm from '@/components/order/GuestAuthForm.vue'
import OrderContents from '@/components/order/OrderContents.vue'
import EmptyState from '@/components/EmptyState.vue'
import { useGuestOrderDetail } from '@/composables/useGuestOrderDetail'

const { t } = useI18n()
const { auth, authError, viewState, order, handleAuthSubmit, clearAuth, handleDownloadFulfillment } = useGuestOrderDetail()
</script>

<template>
  <TradeLayout :title="viewState === 'auth' ? undefined : t('orderDetail.title')">
    <template v-if="viewState !== 'auth'" #actions>
      <RouterLink class="trade-link" to="/guest/orders"><ArrowLeft />{{ t('guestOrderDetail.backSearch') }}</RouterLink>
    </template>
    <GuestAuthForm v-if="viewState === 'auth'" v-model:email="auth.email" v-model:password="auth.order_password"
      :title="t('trade.verify')" :hint="t('guestOrderDetail.authHint')"
      :error="authError === t('guestOrderDetail.authRequired') ? '' : authError"
      :submit-label="t('trade.verifyView')" @submit="handleAuthSubmit">
      <template #links>
        <RouterLink class="trade-link" to="/guest/orders">{{ t('guestOrderDetail.backSearch') }}</RouterLink>
        <button v-if="auth.email || auth.order_password" type="button" class="trade-link" @click="clearAuth">
          {{ t('guestOrderDetail.authClear') }}
        </button>
      </template>
    </GuestAuthForm>
    <div v-else-if="viewState === 'loading'" class="trade-grid" role="status" :aria-label="t('common.loading')">
      <div class="theme-skeleton h-64 rounded-xl" /><div class="theme-skeleton h-48 rounded-xl" />
    </div>
    <OrderContents v-else-if="viewState === 'detail' && order" :order="order" guest
      :download="handleDownloadFulfillment" @refresh="handleAuthSubmit" />
    <EmptyState v-else icon="order" :title="t('guestOrderDetail.notFound')"
      action-to="/guest/orders" :action-label="t('guestOrderDetail.backSearch')" />
  </TradeLayout>
</template>
