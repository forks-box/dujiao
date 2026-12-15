<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Megaphone } from 'lucide-vue-next'
import { postAPI } from '../../api'
import { useLocalized } from '../../composables/useProduct'

interface Notice {
  title: Record<string, string>
  summary?: Record<string, string>
  published_at?: string
}

const { t, locale } = useI18n()
const { getLocalizedText } = useLocalized()
const notice = shallowRef<Notice | null>(null)
const title = computed(() => getLocalizedText(notice.value?.title))
const summary = computed(() => getLocalizedText(notice.value?.summary))
const date = computed(() => {
  const published = notice.value?.published_at
  return published ? new Date(published).toLocaleDateString(locale.value) : ''
})

onMounted(async () => {
  try {
    const response = await postAPI.list({ type: 'notice', page: 1, page_size: 1 })
    notice.value = response.data.data?.[0] ?? null
  } catch (error) {
    console.error('Failed to load the latest notice:', error)
  }
})
</script>

<template>
  <aside
    v-if="notice && title"
    class="market-width notice-strip relative flex h-11 items-center gap-2 rounded-xl px-3 text-[13px] sm:h-12 sm:gap-3 sm:px-4 sm:text-sm"
  >
    <span class="flex shrink-0 items-center gap-1.5 font-semibold text-[var(--market-green)]">
      <Megaphone class="size-4" aria-hidden="true" />{{ t('nav.notice') }}
    </span>
    <span class="h-3.5 w-px shrink-0 bg-current/15" aria-hidden="true"></span>
    <span class="min-w-0 flex-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
      <span class="font-medium">{{ title }}</span>
      <span v-if="summary && summary !== title" class="ml-3 text-muted-foreground">{{ summary }}</span>
    </span>
    <time v-if="date" :datetime="notice.published_at" class="hidden shrink-0 text-xs tabular-nums text-muted-foreground sm:block">{{ date }}</time>
  </aside>
</template>

<style scoped>
.notice-strip {
  background: color-mix(in srgb, var(--market-tint) 65%, var(--ui-bg-elevated));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--market-green) 10%, transparent);
}
</style>
