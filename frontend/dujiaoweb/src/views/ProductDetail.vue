<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight, BookOpen, Link2, RotateCw } from 'lucide-vue-next'
import { getImageUrl } from '@/utils/image'
import { processHtmlForDisplay } from '@/utils/content'
import { useProductDetail } from '@/composables/useProductDetail'
import TradeLayout from '@/components/market/TradeLayout.vue'
import ProductActions from '@/components/product/ProductActions.vue'
import ProductOptions from '@/components/product/ProductOptions.vue'
import ProductStage from '@/components/product/ProductStage.vue'
import BreadcrumbNav from '@/components/BreadcrumbNav.vue'
import EmptyState from '@/components/EmptyState.vue'
import { Button } from '@/components/ui/button'

const { t } = useI18n()
const purchase = useProductDetail()
const {
  getLocalizedText, loading, product, categoryName, relatedPosts, formatRelatedPostDate, currentImage, images,
  backToListTo, loadProduct, canShareAffiliateLink, copyAffiliateLink, affiliateRateHint,
} = purchase
const title = computed(() => getLocalizedText(product.value?.title))
const description = computed(() => getLocalizedText(product.value?.description))
const content = computed(() => getLocalizedText(product.value?.content))
</script>

<template>
  <TradeLayout class="product-detail-page">
    <div v-if="loading" class="trade-stack" aria-hidden="true">
      <div class="theme-skeleton h-5 w-48 rounded"></div>
      <div class="product-sheet trade-panel">
        <div class="theme-skeleton aspect-[1.55] max-h-72 rounded-xl lg:aspect-auto lg:max-h-none lg:min-h-[27rem]"></div>
        <div class="trade-stack">
          <div class="theme-skeleton h-4 w-24 rounded"></div>
          <div class="theme-skeleton h-8 w-3/4 rounded"></div>
          <div class="theme-skeleton h-5 w-full rounded"></div>
          <div class="theme-skeleton h-12 w-40 rounded"></div>
          <div class="theme-skeleton h-24 w-full rounded-xl"></div>
          <div class="theme-skeleton h-11 w-full rounded-full"></div>
        </div>
      </div>
    </div>

    <div v-else-if="product" class="trade-stack">
      <BreadcrumbNav :items="[
        { label: t('nav.home'), to: '/' },
        { label: t('nav.products'), to: backToListTo },
        { label: title },
      ]" />

      <div class="product-sheet trade-panel">
        <ProductStage v-model:current-image="currentImage" :images="images" :product-title="title" :product-id="product.id" />
        <section class="trade-stack product-purchase">
          <header>
            <p v-if="categoryName" class="mb-1.5 text-[13px] text-muted-foreground">{{ categoryName }}</p>
            <h1 class="text-balance text-2xl font-bold leading-snug tracking-tight md:text-[28px]">{{ title }}</h1>
            <p v-if="description" class="mt-2 text-[15px] leading-relaxed text-muted-foreground">{{ description }}</p>
          </header>
          <ProductOptions :purchase="purchase" />
          <ProductActions :purchase="purchase" />
          <div v-if="canShareAffiliateLink" class="flex flex-wrap items-center justify-center gap-x-3">
            <button class="trade-link" @click="copyAffiliateLink"><Link2 />{{ t('productDetail.copyAffiliateLink') }}</button>
            <p v-if="affiliateRateHint" class="text-xs text-muted-foreground">{{ affiliateRateHint }}</p>
          </div>
        </section>
      </div>

      <div v-if="content || relatedPosts.length" class="product-info grid min-w-0 grid-cols-1 gap-[17px]"
        :class="{ 'lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]': content && relatedPosts.length }">
        <section v-if="content" class="trade-panel">
          <h2 class="trade-title mb-[17px]">{{ t('productDetail.details') }}</h2>
          <div v-html="processHtmlForDisplay(content)" class="product-copy prose prose-gray max-w-none theme-prose dark:prose-invert"></div>
        </section>

        <aside v-if="relatedPosts.length" class="trade-panel">
          <h2 class="trade-title mb-[17px] flex items-center gap-2"><BookOpen class="size-[18px] text-primary" />{{ t('productDetail.relatedPosts') }}</h2>
          <div class="divide-y">
            <RouterLink v-for="post in relatedPosts" :key="post.id" :to="`/blog/${post.slug}`"
              class="group flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <img v-if="post.thumbnail" :src="getImageUrl(post.thumbnail)" alt="" loading="lazy" class="size-16 shrink-0 rounded-xl object-cover" />
              <div class="min-w-0 flex-1">
                <h3 class="line-clamp-2 text-[15px] font-semibold group-hover:text-primary">{{ getLocalizedText(post.title) }}</h3>
                <p v-if="getLocalizedText(post.summary)" class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{{ getLocalizedText(post.summary) }}</p>
                <time v-if="post.published_at" class="mt-2 block text-xs text-muted-foreground">{{ formatRelatedPostDate(post.published_at) }}</time>
              </div>
              <ArrowUpRight class="mt-0.5 size-[18px] shrink-0 text-primary" aria-hidden="true" />
            </RouterLink>
          </div>
        </aside>
      </div>
    </div>

    <EmptyState v-else size="lg" icon="alert" :title="t('productDetail.notFound')">
      <template #action>
        <Button class="h-10 rounded-full" @click="loadProduct"><RotateCw />{{ t('errorBoundary.retry') }}</Button>
        <Button variant="secondary" as-child class="h-10 rounded-full">
          <RouterLink :to="backToListTo">{{ t('productDetail.backToProducts') }}</RouterLink>
        </Button>
      </template>
    </EmptyState>
  </TradeLayout>
</template>

<style scoped>
.product-sheet {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--trade-gap);
}
.product-copy { overflow-x: auto; font-size: 15px; line-height: 1.85; }
.product-copy :deep(> :first-child) { margin-top: 0; }
.product-copy :deep(> :last-child) { margin-bottom: 0; }
@media (min-width: 64rem) {
  .product-sheet {
    grid-template-columns: minmax(0, 45fr) minmax(0, 55fr);
    gap: clamp(24px, 2.5vw, 48px);
  }
  .product-purchase { padding: 8px clamp(8px, 1vw, 20px) 8px 0; }
  .product-info > .trade-panel { padding: clamp(22px, 2vw, 32px); }
}
</style>
