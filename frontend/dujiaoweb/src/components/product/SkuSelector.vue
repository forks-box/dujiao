<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check } from 'lucide-vue-next'
import { normalizeSkuId } from '@/utils/sku'

const selected = defineModel<number>({ required: true })
const props = defineProps<{
  skus: any[]
  available: (sku: any) => boolean
  display: (sku: any) => string
  stock: (sku: any) => string
  unitPrice: (sku: any) => string
}>()
const { t } = useI18n()
const options = computed(() => props.skus.map(sku => ({
  id: normalizeSkuId(sku.id),
  name: props.display(sku),
  price: props.unitPrice(sku),
  stock: props.stock(sku),
  available: props.available(sku),
})))
const compact = computed(() => options.value.every(item =>
  item.name.length <= 6 && item.price.length <= 8 && item.stock.length <= 10,
))
</script>

<template>
  <fieldset class="sku-selector min-w-0">
    <legend class="mb-2.5 text-sm font-semibold">{{ t('productDetail.skuTitle') }}</legend>
    <div class="sku-list grid gap-2" :class="{ compact }">
      <button v-for="item in options" :key="item.id" type="button" :disabled="!item.available"
        class="sku-option flex min-w-0 flex-col items-start gap-1 rounded-[10px] border bg-card text-left text-sm transition-colors [overflow-wrap:anywhere] enabled:hover:border-primary disabled:cursor-not-allowed disabled:border-dashed disabled:opacity-55"
        :aria-pressed="selected === item.id" @click="selected = item.id">
        <span class="flex w-full items-center justify-between gap-1 font-medium">
          {{ item.name }}
          <Check v-if="selected === item.id && item.available" class="size-4 shrink-0" aria-hidden="true" />
        </span>
        <span class="text-base font-semibold leading-tight tabular-nums">{{ item.price }}</span>
        <span class="mt-auto text-xs text-muted-foreground">{{ item.stock }}</span>
      </button>
    </div>
  </fieldset>
</template>

<style scoped>
.sku-selector { container-type: inline-size; }
.sku-list { grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); }
.sku-option { padding: 12px 14px; }
.sku-option[aria-pressed=true]:enabled {
  color: var(--market-green, var(--ui-accent));
  border-color: currentColor;
  background: color-mix(in srgb, currentColor 6%, var(--ui-bg-elevated));
}
@container (width < 28rem) {
  .sku-list { grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr)); }
  .sku-list.compact { grid-template-columns: repeat(auto-fit, minmax(min(100%, max(89px, 30%)), 1fr)); }
  .sku-option { padding: 10px 8px; }
  .compact .sku-option { font-size: 13px; }
  .compact .sku-option > span:nth-child(2) { font-size: 14px; }
  .compact .sku-option > span:last-child { font-size: 11px; }
}
</style>
