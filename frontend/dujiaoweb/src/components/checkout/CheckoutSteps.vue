<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, ClipboardCheck, CreditCard, ShoppingBag } from 'lucide-vue-next'

const phases = [
  { key: 'cart', label: 'cart.title', icon: ShoppingBag },
  { key: 'checkout', label: 'trade.confirmOrder', icon: ClipboardCheck },
  { key: 'payment', label: 'trade.pay', icon: CreditCard },
] as const

const props = defineProps<{
  currentStep: typeof phases[number]['key']
  skipCart?: boolean
}>()
const { t } = useI18n()
const steps = computed(() => props.skipCart ? phases.slice(1) : phases)
const current = computed(() => steps.value.findIndex(step => step.key === props.currentStep))
</script>

<template>
  <ol class="purchase-steps" :aria-label="t('checkoutSteps.label')">
    <li v-for="(step, index) in steps" :key="step.key" class="purchase-phase"
      :class="{ completed: index < current }" :aria-current="index === current ? 'step' : undefined">
      <span class="phase-icon">
        <component :is="index < current ? Check : step.icon" class="size-5 lg:size-[22px]" aria-hidden="true" />
      </span>
      <div class="min-w-0">
        <component :is="index === current ? 'h1' : 'span'" class="block text-[13px] font-semibold sm:text-base lg:text-lg">
          {{ t(step.label) }}
        </component>
        <p class="mt-0.5 hidden text-[13px] text-muted-foreground lg:block">{{ t(`checkoutSteps.${step.key}`) }}</p>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.purchase-steps {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  width: 100%;
  overflow: hidden;
  background: var(--ui-bg-elevated);
  border: 1px solid var(--ui-border);
  border-radius: var(--trade-radius);
}
.purchase-phase {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 18px;
  color: var(--ui-text-muted);
}
.purchase-phase + .purchase-phase { border-inline-start: 1px solid var(--ui-border); }
.phase-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: var(--trade-radius);
  background: var(--ui-bg-soft);
}
.purchase-phase[aria-current] {
  background: color-mix(in srgb, var(--market-green) 8%, var(--ui-bg-elevated));
  color: var(--market-green);
  box-shadow: inset 0 -3px var(--market-green);
}
[aria-current] .phase-icon { background: var(--market-green); color: var(--ui-bg-elevated); }
.completed .phase-icon { color: var(--market-green); background: var(--market-tint); }
@media (width < 64rem) {
  .purchase-phase { padding: 12px 4px; gap: 7px; }
  .phase-icon { width: 34px; height: 34px; }
}
@media (width < 40rem) {
  .purchase-phase { flex-direction: column; gap: 4px; text-align: center; }
  .phase-icon { width: 30px; height: 30px; border-radius: 9px; }
}
</style>
