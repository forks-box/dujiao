<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronRight, Mail, PencilLine } from 'lucide-vue-next'
import TradeLayout from '@/components/market/TradeLayout.vue'
import GuestAuthForm from '@/components/order/GuestAuthForm.vue'
import OrderSummaryRow from '@/components/order/OrderSummaryRow.vue'
import PaginationNav from '@/components/PaginationNav.vue'
import FormField from '@/components/FormField.vue'
import EmptyState from '@/components/EmptyState.vue'
import { Input } from '@/components/ui/input'
import { useGuestOrders } from '@/composables/useGuestOrders'

const { t } = useI18n()
const { email, orderPassword, orderNo, loading, error, orders, pagination, searched,
  hasSavedAuth, clearSaved, handleSearch, editSearch, emptyMessage, changePage } = useGuestOrders()
const submitting = ref(false)
const maskedEmail = computed(() => email.value.trim().replace(/^(.).*@/, '$1***@'))

async function search() {
  submitting.value = true
  await handleSearch()
  submitting.value = false
}
</script>

<template>
  <TradeLayout :title="searched ? t('navbar.guestOrders') : undefined">
    <template v-if="searched" #actions>
      <button type="button" class="trade-link" @click="clearSaved">{{ t('guestOrders.clearSaved') }}</button>
    </template>
    <div v-if="loading && !searched && !submitting" class="trade-stack" role="status" :aria-label="t('guestOrders.searching')">
      <div class="theme-skeleton h-16 rounded-xl"></div>
      <div class="theme-skeleton h-44 rounded-xl"></div>
    </div>
    <GuestAuthForm v-else-if="!searched" v-model:email="email" v-model:password="orderPassword"
      :title="t('navbar.guestOrders')" :hint="t('guestOrders.tip')" :submit-label="t('guestOrders.search')"
      :error="error" :loading="loading" @submit="search">
      <FormField v-slot="{ id }" :label="t('guestOrders.orderNoPlaceholder')">
        <Input :id="id" v-model="orderNo" type="text" autocomplete="off" :placeholder="t('trade.optionalOrder')" />
      </FormField>
      <template #links>
        <RouterLink to="/me/orders" class="trade-link">{{ t('trade.memberOrders') }}<ChevronRight /></RouterLink>
        <button v-if="hasSavedAuth" type="button" class="trade-link" @click="clearSaved">{{ t('guestOrders.clearSaved') }}</button>
      </template>
    </GuestAuthForm>
    <div v-else class="trade-stack">
      <section class="trade-panel trade-row">
        <div class="flex min-w-0 flex-wrap items-center gap-2 text-sm">
          <Mail class="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{{ maskedEmail }}</span>
          <span v-if="orderNo" class="text-muted-foreground">{{ orderNo }}</span>
        </div>
        <button v-if="orders.length" class="trade-link" :disabled="loading" @click="editSearch">
          <PencilLine aria-hidden="true" />{{ t('trade.editQuery') }}
        </button>
      </section>
      <EmptyState v-if="!orders.length" icon="order" :title="emptyMessage" :description="t('trade.noMatches')"
        :action-label="t('trade.editQuery')" @action="editSearch" />
      <section v-else class="trade-panel @container divide-y" :class="{ 'opacity-60': loading }" :aria-busy="loading">
        <OrderSummaryRow v-for="order in orders" :key="order.order_no" :order="order" guest />
      </section>
      <PaginationNav compact :current-page="pagination.page" :total-pages="pagination.total_page" :loading="loading" @change-page="changePage" />
    </div>
  </TradeLayout>
</template>
