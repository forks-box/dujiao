<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { Search, X } from 'lucide-vue-next'

const query = defineModel<string>({ required: true })
defineProps<{ placeholder: string; label?: string; clearLabel: string; fallback?: boolean }>()
const emit = defineEmits<{ submit: []; clear: [] }>()
const desktop = useMediaQuery('(min-width: 1024px)')
</script>

<template>
  <Teleport to="#market-search" :disabled="!desktop || fallback">
    <div :class="{ 'fallback-search': fallback }" class="relative mb-4 w-full min-w-0 lg:mb-0 lg:max-w-md xl:max-w-xl 2xl:max-w-2xl">
      <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        v-model="query"
        type="search"
        class="catalog-search h-10 w-full rounded-full border border-border/75 bg-card pl-10 pr-10 text-base text-foreground shadow-2xs transition-[background-color,border-color,box-shadow] placeholder:text-muted-foreground focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20 lg:h-9 lg:border-foreground/15 lg:bg-card/70 lg:text-sm lg:shadow-none lg:focus:bg-card"
        :placeholder="placeholder"
        :aria-label="label || placeholder"
        @keydown.enter="emit('submit')"
        @keydown.esc.prevent="emit('clear')"
      />
      <button
        v-if="query"
        type="button"
        class="absolute inset-y-0 right-3 flex items-center text-muted-foreground transition-colors hover:text-foreground"
        :aria-label="clearLabel"
        @click="emit('clear')"
      >
        <X class="h-4 w-4" />
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.fallback-search:not(:only-child) { display: none; }
.catalog-search::-webkit-search-cancel-button { display: none; }
</style>
