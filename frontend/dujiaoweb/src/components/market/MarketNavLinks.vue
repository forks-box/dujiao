<script setup lang="ts">
import type { NavItem } from '@/composables/useNavConfig'
import { Button } from '@/components/ui/button'

defineProps<{ items: NavItem[] }>()
defineEmits<{ navigate: [] }>()
</script>

<template>
  <Button v-for="item in items" :key="item.key" as-child variant="ghost"
    class="h-auto min-h-11 w-full justify-start gap-3 whitespace-normal break-words rounded-lg px-3 py-2.5 text-left">
    <router-link v-if="item.type === 'route'" :to="item.path" active-class="bg-secondary" @click="$emit('navigate')">
      <component :is="item.icon" class="shrink-0 opacity-70" />
      <span class="min-w-0">{{ item.label }}</span>
    </router-link>
    <a v-else :href="item.path" :target="item.target" rel="noopener noreferrer" @click="$emit('navigate')">
      <component :is="item.icon" class="shrink-0 opacity-70" />
      <span class="min-w-0">{{ item.label }}</span>
    </a>
  </Button>
</template>
