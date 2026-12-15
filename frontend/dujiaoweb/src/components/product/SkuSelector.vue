<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Check } from 'lucide-vue-next'
import { normalizeSkuId } from '@/utils/sku'

const selected = defineModel<number>({ required: true })
defineProps<{
  skus: any[]
  available: (sku: any) => boolean
  display: (sku: any) => string
  stock: (sku: any) => string
}>()
const { t } = useI18n()
</script>

<template>
  <fieldset class="min-w-0">
    <legend class="mb-2.5 text-sm font-semibold">{{ t('productDetail.skuTitle') }}</legend>
    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(128px,100%),1fr))] gap-2">
      <button v-for="sku in skus" :key="sku.id" type="button" :disabled="!available(sku)"
        class="rounded-[10px] border p-3 text-left text-sm transition-colors [overflow-wrap:anywhere] enabled:hover:border-primary disabled:cursor-not-allowed disabled:border-dashed disabled:opacity-55"
        :class="selected === normalizeSkuId(sku.id) && available(sku) ? 'border-primary bg-primary/[.06] text-primary' : 'bg-card'"
        :aria-pressed="selected === normalizeSkuId(sku.id)" @click="selected = normalizeSkuId(sku.id)">
        <span class="flex items-center justify-between gap-2 font-semibold">
          {{ display(sku) }}<Check v-if="selected === normalizeSkuId(sku.id)" class="size-4 shrink-0" aria-hidden="true" />
        </span>
        <span class="mt-1 block text-xs text-muted-foreground">{{ stock(sku) }}</span>
      </button>
    </div>
  </fieldset>
</template>
