<template>
  <div ref="rootRef">
    <div class="market-width">
      <Teleport to="#market-search" :disabled="!desktop">
        <div class="relative mb-4 min-w-0 lg:mb-0">
          <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            v-model="searchQuery"
            type="search"
            class="catalog-search h-10 w-full rounded-full bg-secondary pl-10 pr-10 text-base lg:text-sm text-foreground transition-shadow placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            :placeholder="t('products.searchBoxPlaceholder')"
            :aria-label="t('products.searchPlaceholder')"
            @keydown.enter="onSearch"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="absolute inset-y-0 right-3 flex items-center text-muted-foreground transition-colors hover:text-foreground"
            :aria-label="t('products.clearFilters')"
            @click="clearSearch"
          >
            <X class="h-4 w-4" />
          </button>
        </div>
      </Teleport>
      <div class="shelf" :class="{ 'with-directory': hasDirectory }">
        <MarketCategories :directory="hasDirectory" :groups="categoryGroups" :selected="selectedCategory" :expanded="expandedParentIds"
          @select="selectCategory" @toggle="toggleParentCategory" />
        <div class="catalog-tools">
          <h2 v-if="hasDirectory" class="min-w-0 truncate text-base font-semibold sm:text-xl">
            {{ selectedName || t('products.allCategories') }}
          </h2>
          <span v-if="!loading" class="hidden shrink-0 text-xs text-muted-foreground md:inline" aria-live="polite">
            {{ t('market.count', { count: total }) }}
          </span>
          <label v-if="!isList && products.length > 1" class="sort">
            <select v-model="sort" :aria-label="t('market.sort')">
              <option value="default">{{ t('market.defaultOrder') }}</option>
              <option value="asc">{{ t('market.lowFirst') }}</option>
              <option value="desc">{{ t('market.highFirst') }}</option>
            </select>
            <ArrowUpDown class="pointer-events-none absolute right-2 size-4" />
          </label>
        </div>
        <div class="results">
          <div v-if="loading" :class="isList ? 'theme-float rounded-[22px] bg-card p-2 md:p-3' : gridClass" aria-hidden="true">
            <template v-if="isList">
              <div v-for="i in 8" :key="i" class="flex items-center gap-3 px-2 py-2 md:px-3">
                <div class="h-12 w-12 shrink-0 rounded-xl theme-skeleton"></div>
                <div class="h-4 w-1/3 rounded theme-skeleton"></div>
                <div class="ml-auto h-5 w-20 rounded theme-skeleton"></div>
              </div>
            </template>
            <div v-for="i in 6" v-else :key="i" class="theme-float rounded-[22px] bg-card p-1.5">
              <div class="aspect-[16/10] rounded-2xl theme-skeleton"></div>
              <div class="space-y-2 px-2.5 pb-2 pt-3">
                <div class="h-4 w-full rounded theme-skeleton"></div>
                <div class="h-3 w-16 rounded theme-skeleton"></div>
                <div class="flex items-end justify-between pt-3">
                  <div class="h-6 w-20 rounded theme-skeleton"></div>
                  <div class="h-[34px] w-[34px] rounded-full theme-skeleton"></div>
                </div>
              </div>
            </div>
          </div>

          <template v-else-if="products.length > 0">
            <!-- 列表模式：每个分类是一张价目表，表头一行、商品一行一条 -->
            <template v-if="isList">
              <section v-for="group in groups" :key="group.categoryId ?? 'uncategorized'" class="@container theme-float mb-5 rounded-[22px] bg-card p-2 last:mb-0 md:p-3">
                <div class="flex items-center gap-3 px-2 pb-2 pt-1.5 md:px-3 md:pt-2">
                  <img v-if="group.categoryIcon" :src="getImageUrl(group.categoryIcon)" alt="" loading="lazy" class="h-8 w-8 shrink-0 rounded-[10px] object-cover" />
                  <h2 class="min-w-0 truncate text-[17px] font-bold tracking-tight md:text-[19px]">{{ group.categoryName }}</h2>
                  <span class="shrink-0 rounded-full bg-secondary px-2 text-xs font-semibold leading-[22px] tabular-nums text-muted-foreground">{{ group.products.length }}</span>
                  <button
                    v-if="group.categoryId && selectedCategory !== group.categoryId"
                    type="button"
                    class="theme-pill-link ml-auto"
                    @click="selectCategory(group.categoryId)"
                  >
                    {{ t('home.featured.viewAll') }}
                    <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div class="hidden items-center gap-x-4 px-3 pb-2 text-xs text-muted-foreground" :class="rowColsClass" aria-hidden="true">
                  <span>{{ t('bottomNav.products') }}</span>
                  <span>{{ t('productDetail.fulfillmentLabel') }}</span>
                  <span>{{ t('quickBuy.stock') }}</span>
                  <span class="text-right">{{ t('products.price') }}</span>
                  <span></span>
                </div>
                <div class="flex flex-col gap-1.5">
                  <ProductCard
                    v-for="product in group.products"
                    :key="product.id"
                    :product="product"
                    row
                    @click="goToProduct"
                    @quick-buy="openQuickBuy"
                  />
                </div>
              </section>
            </template>

            <div v-else :class="gridClass">
              <ProductCard v-for="product in displayed" :key="product.id" :product="product"
                @click="goToProduct" @quick-buy="openQuickBuy" />
            </div>

            <PaginationNav
              :current-page="currentPage"
              :total-pages="totalPages"
              :loading="loading"
              compact
              :scroll-top="false"
              @change-page="changePage"
            />
          </template>

          <EmptyState
            v-else
            size="lg"
            :icon="(searchQuery || selectedCategory) ? 'search' : 'package'"
            :title="(searchQuery || selectedCategory) ? t('products.emptyFiltered') : t('products.empty')"
          >
            <template v-if="searchQuery || selectedCategory" #action>
              <Button variant="secondary" @click="clearSearch(); selectCategory(null)">
                {{ t('products.clearFilters') }}
              </Button>
            </template>
          </EmptyState>
        </div>
      </div>
    </div>

    <ProductQuickBuy
      v-if="quickBuyProduct"
      :product="quickBuyProduct"
      :visible="quickBuyVisible"
      @update:visible="quickBuyVisible = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import MarketCategories from './market/MarketCategories.vue'
import { useMarketPrice } from '../composables/useMarketPrice'
import { amountToCents } from '../utils/money'
import { useI18n } from 'vue-i18n'
import { ArrowUpDown, ChevronRight, Search, X } from 'lucide-vue-next'
import { getImageUrl } from '../utils/image'
import { useLocalized } from '../composables/useProduct'
import { useProductList } from '../composables/useProductList'
import { useProductListGroups } from '../composables/useProductListGroups'
import ProductCard, { rowColsClass } from './ProductCard.vue'
import ProductQuickBuy from './ProductQuickBuy.vue'
import PaginationNav from './PaginationNav.vue'
import EmptyState from './EmptyState.vue'
import { Button } from '@/components/ui/button'

const props = withDefaults(defineProps<{
  /** 取消分类筛选后回到的路由 */
  homeRouteName?: string
  /** grid：卡片网格；list：紧凑的横条，一屏能看更多商品 */
  layout?: 'grid' | 'list'
}>(), {
  homeRouteName: 'home',
  layout: 'grid',
})

const emit = defineEmits<{
  /** 当前选中分类的本地化名称（未选为空串），供页面设置 SEO 标题 */
  categoryName: [name: string]
}>()

const router = useRouter()
const { t } = useI18n()
const rootRef = ref<HTMLElement | null>(null)
const { getLocalizedText } = useLocalized()

const {
  loading,
  products,
  selectedCategory,
  searchQuery,
  currentPage,
  totalPages,
  total,
  expandedParentIds,
  toggleParentCategory,
  categoryGroups,
  categoryMap,
  selectCategory,
  changePage,
  clearSearch,
  onSearch,
  initialize,
  cleanup,
} = useProductList({
  pageSize: 24,
  homeRouteName: props.homeRouteName,
  // 首页商品区上面还有横幅，翻页后回到商品区顶部（留出固定导航栏的高度），而不是整页顶部
  getScrollTop: () => Math.max(0, (rootRef.value?.getBoundingClientRect().top ?? 0) + window.scrollY - 96),
})

const groups = useProductListGroups(products, categoryMap)

const desktop = useMediaQuery('(min-width: 1024px)')
const isList = computed(() => props.layout === 'list')
const hasDirectory = computed(() => categoryGroups.value.length >= 5)
const gridClass = computed(() => ['product-grid', {
  'compact-grid': !hasDirectory.value && ([4, 7, 8].includes(products.value.length) || products.value.length > 9),
  'two-products': products.value.length === 2,
}])
const sort = ref<'default' | 'asc' | 'desc'>('default')
const getPrice = useMarketPrice()
const displayed = computed(() => {
  if (sort.value === 'default') return products.value
  const direction = sort.value === 'asc' ? 1 : -1
  return products.value
    .map(product => ({ product, amount: amountToCents(getPrice(product).amount) ?? 0 }))
    .sort((a, b) => direction * (a.amount - b.amount))
    .map(row => row.product)
})

const selectedName = computed(() => {
  const category = selectedCategory.value ? categoryMap.value.get(selectedCategory.value) : undefined
  return category ? getLocalizedText(category.name) : ''
})
watch(selectedName, (name) => emit('categoryName', name))

const quickBuyProduct = ref<any>(null)
const quickBuyVisible = ref(false)
const openQuickBuy = (product: any) => {
  quickBuyProduct.value = product
  quickBuyVisible.value = true
}

const goToProduct = (slug: string) => {
  router.push(`/products/${slug}`)
}

onMounted(initialize)
onUnmounted(cleanup)
</script>

<style scoped>
.catalog-search::-webkit-search-cancel-button { display: none; }
.shelf { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: 19px 1.5rem; }
.results { min-width: 0; grid-column: 1 / -1; }
.catalog-tools { display: flex; align-items: center; min-height: 42px; gap: 12px; min-width: 0; }
.sort { position: relative; margin-left: auto; display: flex; align-items: center; color: var(--ui-text-muted); }
.sort select {
  appearance: none; cursor: pointer; min-height: 40px; padding: 0 33px 0 4px; font-size: 13px;
  text-align: right; background: transparent; color: inherit;
}
.sort option { background-color: var(--ui-bg-elevated); color: var(--ui-text-primary); }
.product-grid { display: grid; gap: clamp(12px, 1.6vw, 22px); grid-template-columns: repeat(3, minmax(0, 1fr)); }
@media (min-width: 641px) {
  .two-products { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .product-grid > .pcard:only-child { grid-column: 1 / -1; flex-direction: row; }
  .product-grid > .pcard:only-child :deep(.cover) { width: 42%; min-height: 192px; }
}
@media (min-width: 768px) {
  .with-directory { grid-template-rows: auto 1fr; grid-template-columns: clamp(158px, 17vw, 220px) minmax(0, 1fr); }
  .with-directory .results { grid-column: 2; }
}
@media (min-width: 960px) {
  .shelf:not(.with-directory) .two-products > :deep(.pcard) { flex-direction: row; min-height: 180px; }
  .shelf:not(.with-directory) .two-products :deep(.cover) { width: 42%; aspect-ratio: auto; }
  .compact-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 959px) {
  .with-directory .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  .shelf { gap: 12px 9px; }
  .with-directory .catalog-tools { grid-area: 1 / 2; z-index: 1; }
  .catalog-tools { gap: 6px; max-width: 48vw; }
  .sort select { width: 36px; padding: 0; color: transparent; }
}
@media (max-width: 640px) {
  .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .product-grid > :last-child:nth-child(odd) { grid-column: 1 / -1; flex-direction: row; }
  .product-grid > :last-child:nth-child(odd) :deep(.cover) { width: 36%; aspect-ratio: auto; min-height: 120px; }
}
</style>
