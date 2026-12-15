<script setup lang="ts">
import { LoaderCircle } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'

defineProps<{ loading: boolean; disabled?: boolean; label: string; pendingLabel: string }>()
</script>

<template>
  <Button type="submit" variant="ghost" :disabled="disabled || loading" :aria-busy="loading"
    class="auth-submit mt-1 h-[2.875rem] w-full rounded-[.65rem] bg-[var(--market-green)] text-[15px] font-semibold text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground active:translate-y-px">
    <LoaderCircle v-if="loading" class="motion-safe:animate-spin" aria-hidden="true" />
    {{ loading ? pendingLabel : label }}
  </Button>
</template>

<style scoped>
.auth-submit {
  background-image: linear-gradient(#ffffff0d, #0000000a);
  box-shadow: inset 0 1px 0 #ffffff26, 0 1px 3px #195b4826;
}
</style>
