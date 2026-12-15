<script setup lang="ts">
import { nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { Minus, Plus } from 'lucide-vue-next'

const props = defineProps<{ modelValue: number; min: number; max: number | null; label?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()
const { t } = useI18n()
async function commit(event: Event) {
  const field = event.target as HTMLInputElement
  const value = Number(field.value)
  if (/^\d+$/.test(field.value) && Number.isSafeInteger(value)) {
    emit('update:modelValue', Math.max(props.min, Math.min(value, props.max ?? Number.MAX_SAFE_INTEGER)))
  }
  await nextTick()
  field.value = String(props.modelValue)
}
</script>

<template>
  <div class="inline-flex shrink-0 items-center rounded-full border border-border/70 bg-secondary/80 text-sm"
    role="group" :aria-label="label || t('productDetail.quantity')">
    <button type="button" class="grid size-10 place-items-center rounded-full hover:bg-card disabled:opacity-30 pointer-coarse:size-11"
      :aria-label="t('trade.decrease')" :disabled="modelValue <= min"
      @click="emit('update:modelValue', Math.max(min, Math.min(modelValue - 1, max ?? modelValue)))">
      <Minus class="size-4" />
    </button>
    <input type="text" inputmode="numeric" class="h-10 w-11 bg-transparent text-center font-semibold tabular-nums"
      :aria-label="t('productDetail.quantity')" :value="modelValue" :disabled="max !== null && max < min"
      @change="commit" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" />
    <button type="button" class="grid size-10 place-items-center rounded-full hover:bg-card disabled:opacity-30 pointer-coarse:size-11"
      :aria-label="t('trade.increase')" :disabled="max !== null && modelValue >= max"
      @click="emit('update:modelValue', Math.max(min, modelValue + 1))">
      <Plus class="size-4" />
    </button>
  </div>
</template>
