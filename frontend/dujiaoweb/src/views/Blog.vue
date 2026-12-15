<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRight, ChevronRight } from 'lucide-vue-next'
import { getImageUrl } from '../utils/image'
import { guidePreview } from '../utils/guideHeadings'
import HelpLayout from '../components/market/HelpLayout.vue'
import MarketSearch from '../components/market/MarketSearch.vue'
import PaginationNav from '../components/PaginationNav.vue'
import { usePostList } from '../composables/usePostList'

const { t } = useI18n()
const {
  loading, posts, currentPage, total, totalPages, searchKeyword,
  getLocalizedText, changePage,
} = usePostList('blog', { title: () => t('nav.blog'), canonicalPath: '/blog' })

const guides = computed(() => posts.value.map(post => ({
  id: post.id,
  to: { name: 'blog-detail', params: { slug: post.slug } },
  title: getLocalizedText(post.title),
  summary: getLocalizedText(post.summary),
  thumbnail: post.thumbnail,
  sections: guidePreview(getLocalizedText(post.content)),
})))
</script>

<template>
  <HelpLayout>
    <template #heading>
      <h1 class="flex items-center gap-2 text-lg font-bold tracking-tight sm:text-[22px]">
        {{ t('nav.blog') }}
        <span v-if="!loading" class="rounded-full bg-secondary px-2.5 text-xs font-semibold leading-6 tabular-nums text-muted-foreground" aria-live="polite">
          {{ total }}
        </span>
      </h1>
    </template>

    <MarketSearch
      v-model="searchKeyword"
      :placeholder="t('blog.searchPlaceholder')"
      :clear-label="t('blog.searchClear')"
      @clear="searchKeyword = ''"
    />

    <div v-if="loading" class="guide-grid" aria-hidden="true">
      <div v-for="i in 6" :key="i" class="theme-skeleton h-56 rounded-[20px]"></div>
    </div>
    <template v-else-if="guides.length">
      <div class="guide-grid">
        <article v-for="guide in guides" :key="guide.id"
          class="theme-float relative row-span-2 grid min-w-0 grid-cols-1 grid-rows-subgrid gap-y-0 rounded-[20px] bg-card p-4 sm:p-5 2xl:p-6">
          <RouterLink :to="guide.to" class="group flex gap-2 after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary">
            <img v-if="guide.thumbnail" :src="getImageUrl(guide.thumbnail)" alt="" loading="lazy" class="size-12 shrink-0 rounded-xl object-cover" />
            <div class="min-w-0 flex-1">
              <h2 class="text-balance text-base font-semibold leading-relaxed transition-colors group-hover:text-primary 2xl:text-[17px]">
                {{ guide.title }}
              </h2>
              <p v-if="guide.summary" class="mt-1.5 line-clamp-2 text-pretty text-sm leading-6 text-muted-foreground">{{ guide.summary }}</p>
            </div>
            <ArrowRight class="mt-1 size-[18px] shrink-0 text-[var(--market-green)] motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
          </RouterLink>
          <ul v-if="guide.sections.length" class="relative mt-4 border-t border-border/70 pt-2.5">
            <li v-for="(section, i) in guide.sections" :key="i">
              <RouterLink :to="{ ...guide.to, query: { section: i + 1 } }"
                class="group -mx-2 flex min-h-10 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-secondary/70 hover:text-primary focus-visible:outline-primary sm:min-h-9">
                <span class="truncate">{{ section }}</span>
                <ChevronRight class="size-[15px] shrink-0 text-muted-foreground/70 group-hover:text-primary" aria-hidden="true" />
              </RouterLink>
            </li>
          </ul>
        </article>
      </div>
      <PaginationNav :current-page="currentPage" :total-pages="totalPages" compact :scroll-top="false" @change-page="changePage" />
    </template>
    <p v-else class="theme-float rounded-[20px] bg-card px-4 py-12 text-center text-sm text-muted-foreground" role="status">
      {{ searchKeyword.trim() ? t('blog.noResults') : t('blog.empty') }}
    </p>
  </HelpLayout>
</template>

<style scoped>
.guide-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 23rem), 1fr));
  gap: clamp(0.875rem, 1.5vw, 1.375rem);
  overflow-wrap: anywhere;
}
</style>
