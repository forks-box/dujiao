<script setup lang="ts">
defineProps<{ label: string; amount: string; currency: string; busy?: boolean; horizontal?: boolean }>()
</script>

<template>
  <div class="trade-bar fixed inset-x-0 bottom-0 z-[45] border-t bg-card theme-safe-bottom lg:static lg:border-0 lg:bg-transparent lg:pb-0">
    <div class="flex items-center justify-between gap-3 px-4 py-3 lg:p-0"
      :class="horizontal ? 'lg:gap-6' : 'lg:grid lg:grid-cols-1'">
      <div class="min-w-0 lg:flex lg:flex-wrap lg:items-baseline lg:justify-between lg:gap-2" aria-live="polite" :aria-busy="busy">
        <p class="text-xs text-muted-foreground lg:text-sm">{{ label }}</p>
        <p class="text-xl font-bold leading-tight tracking-tight tabular-nums lg:text-[28px]" :class="{ 'opacity-50': busy }">
          {{ amount }}<span class="ml-1 text-xs font-medium text-muted-foreground">{{ currency }}</span>
        </p>
      </div>
      <div class="max-w-[56%] lg:max-w-none" :class="{ 'lg:min-w-48': horizontal }"><slot /></div>
    </div>
  </div>
</template>
