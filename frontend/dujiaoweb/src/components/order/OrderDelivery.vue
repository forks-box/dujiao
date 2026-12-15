<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, ChevronDown, Copy, Download, PackageCheck } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { useOrderDisplayHelpers } from '@/composables/useOrderDisplayHelpers'

const props = defineProps<{
  order: Record<string, any>
  download: (orderNo: string) => Promise<void>
}>()
const { t } = useI18n()
const { fulfillmentDeliveryLines, fulfillmentCopied, handleCopyFulfillment, instructionBlocks,
  isFulfillmentTruncated, fulfillmentStatusLabelText } = useOrderDisplayHelpers(toRef(props, 'order'))
const delivery = computed(() => props.order.fulfillment)
const truncated = computed(() => isFulfillmentTruncated(delivery.value))
const content = computed(() => fulfillmentDeliveryLines(delivery.value).join('\n') || delivery.value?.payload)
const instructions = computed(() => instructionBlocks(props.order.items))
const downloading = ref(false)
async function downloadAll() {
  downloading.value = true
  try {
    await props.download(props.order.order_no)
  } finally {
    downloading.value = false
  }
}
</script>

<template>
  <div v-if="delivery?.status === 'delivered'" class="space-y-3">
    <div class="rounded-xl bg-primary/[.07] px-4 py-3">
      <div class="trade-row">
        <h3 class="flex items-center gap-2 text-sm font-semibold text-primary">
          <PackageCheck class="size-4" aria-hidden="true" />{{ t('orderDetail.fulfillmentTitle') }}
        </h3>
        <Button v-if="truncated" class="rounded-full" :disabled="downloading" @click="downloadAll">
          <Download />{{ t(downloading ? 'orderDetail.fulfillmentDownloading' : 'orderDetail.fulfillmentDownload') }}
        </Button>
        <Button v-else-if="content" variant="outline" class="rounded-full bg-card" @click="handleCopyFulfillment(delivery)">
          <Check v-if="fulfillmentCopied" /><Copy v-else />
          {{ t(fulfillmentCopied ? 'orderDetail.fulfillmentCopied' : 'orderDetail.fulfillmentCopy') }}
        </Button>
      </div>
      <p v-if="truncated" class="mt-2 text-xs leading-5 text-muted-foreground">
        {{ t('orderDetail.fulfillmentTotalLines', { count: delivery.payload_line_count }) }} · {{ t('orderDetail.fulfillmentTruncatedHint') }}
      </p>
      <details v-if="content" class="group mt-2 text-sm">
        <summary class="flex min-h-10 cursor-pointer items-center justify-between font-medium">
          {{ t('trade.showContent') }}<ChevronDown class="size-4 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div class="max-h-72 select-text overflow-y-auto whitespace-pre-wrap break-all border-t pt-3 font-mono leading-6">{{ content }}</div>
      </details>
    </div>
    <details v-if="instructions.length" class="group">
      <summary class="flex min-h-10 cursor-pointer items-center justify-between text-sm font-medium">
        {{ t('orderDetail.instructionsTitle') }}<ChevronDown class="size-4 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div v-for="(block, i) in instructions" :key="i" class="mt-2">
        <p v-if="instructions.length > 1" class="mb-1 font-medium">{{ block.title }}</p>
        <div class="theme-prose prose prose-sm max-w-none dark:prose-invert" v-html="block.html" />
      </div>
    </details>
  </div>
  <p v-else-if="delivery || ['paid', 'fulfilling', 'partially_delivered'].includes(order.status)"
    class="rounded-xl bg-secondary px-4 py-3 text-sm text-muted-foreground">
    {{ fulfillmentStatusLabelText(delivery?.status || 'pending') }} · {{ t('trade.awaitDelivery') }}
  </p>
</template>
