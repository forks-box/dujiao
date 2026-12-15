<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ResellerCopyButton from './reseller-console/ResellerCopyButton.vue'

defineProps<{ label: string; value: string }>()
const { t } = useI18n()
</script>

<template>
  <div class="flex min-w-0 items-center justify-between gap-1">
    <div class="min-w-0">
      <span class="block text-xs text-muted-foreground">{{ label }}</span>
      <span class="select-all break-all text-sm font-medium text-foreground">{{ value }}</span>
    </div>
    <ResellerCopyButton
      class="shrink-0"
      :value="value"
      :label="t('footer.copyAccount', { label })"
      :show-label="false"
    />
  </div>
</template>
