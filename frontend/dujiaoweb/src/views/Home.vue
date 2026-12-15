<template>
  <div class="home-page min-h-screen bg-background text-foreground">
    <h1 class="sr-only">{{ t('nav.products') }}</h1>
    <MarketBanners v-if="showBanners" :banners="banners" :loading="bannerLoading"
      :index="currentBannerIndex" @select="selectHeroBanner" @open="openBanner"
      @touchstart="onBannerTouchStart" @touchend="onBannerTouchEnd" />

    <ProductCatalog
      class="pb-9 dark:relative"
      :class="showBanners ? 'pt-5 lg:pt-6' : 'pt-[calc(var(--market-header-height,4rem)+1.25rem)]'"
      :layout="isListMode ? 'list' : 'grid'"
      @category-name="seoCategoryName = $event"
    />

    <template v-if="latestSectionVisible && posts.length">
      <hr class="theme-section-divider mx-4 md:mx-auto md:max-w-6xl" />

      <section class="relative z-10 py-12">
        <div class="market-width">
          <div class="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 class="theme-section-heading text-[1.7rem]">{{ t('home.latest.title') }}</h2>
              <p class="mt-1 text-sm text-muted-foreground">{{ t('home.latest.description') }}</p>
            </div>
            <div class="flex items-center gap-1.5">
              <router-link v-if="blogEnabled" to="/blog" class="theme-pill-link"><Newspaper class="mr-1 h-3.5 w-3.5" aria-hidden="true" />{{ t('nav.blog') }}<ChevronRight class="h-3.5 w-3.5" aria-hidden="true" /></router-link>
              <router-link v-if="noticeEnabled" to="/notice" class="theme-pill-link"><Bell class="mr-1 h-3.5 w-3.5" aria-hidden="true" />{{ t('nav.notice') }}<ChevronRight class="h-3.5 w-3.5" aria-hidden="true" /></router-link>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            <article
              v-for="post in posts"
              :key="post.id"
              class="theme-float group flex cursor-pointer flex-col rounded-[22px] bg-card p-5"
              @click="goToPost(post.slug)"
            >
              <div class="mb-2 text-xs text-muted-foreground">
                {{ t(post.type === 'notice' ? 'nav.notice' : 'nav.blog') }} · {{ formatDate(post.published_at) }}
              </div>
              <h3 class="line-clamp-2 text-base font-semibold">{{ getLocalizedText(post.title) }}</h3>
              <p class="mt-2 line-clamp-2 text-sm text-muted-foreground">{{ getLocalizedText(post.summary) }}</p>
              <div class="mt-auto pt-4"><span class="theme-pill-link group-hover:bg-foreground group-hover:text-background">{{ t('blog.readMore') }}<ChevronRight class="h-3.5 w-3.5" aria-hidden="true" /></span></div>
            </article>
          </div>
        </div>
      </section>
    </template>

    <AnnouncementModal
      v-if="activeAnnouncement"
      :announcement="activeAnnouncement"
      :visible="announcementVisible"
      @update:visible="announcementVisible = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Bell, ChevronRight, Newspaper } from 'lucide-vue-next'
import { postAPI } from '../api'
import MarketBanners from '../components/market/MarketBanners.vue'
import { useLocalized } from '../composables/useProduct'
import { useBannerCarousel } from '../composables/useBannerCarousel'
import { usePageSeo } from '../composables/usePageSeo'
import { useAppStore } from '../stores/app'
import ProductCatalog from '../components/ProductCatalog.vue'
import AnnouncementModal from '../components/AnnouncementModal.vue'
import { useAnnouncement, type HomeAnnouncement } from '../composables/useAnnouncement'

const router = useRouter()
const { t } = useI18n()
const { getLocalizedText } = useLocalized()
const appStore = useAppStore()

const templateMode = computed(() => appStore.config?.template_mode || 'card')
const navBuiltin = computed(() => (appStore.config?.nav_config as { builtin?: Record<string, boolean> } | undefined)?.builtin)
const blogEnabled = computed(() => navBuiltin.value?.blog !== false)
const noticeEnabled = computed(() => navBuiltin.value?.notice !== false)
const latestSectionVisible = computed(() => blogEnabled.value || noticeEnabled.value)
const isListMode = computed(() => templateMode.value === 'list')

// ==================== Shared State ====================
const posts = ref<any[]>([])

const { shouldShow } = useAnnouncement()
const activeAnnouncement = ref<HomeAnnouncement | null>(null)
const announcementVisible = ref(false)

// ==================== Banner Carousel ====================
const {
  banners,
  bannerLoading,
  currentBannerIndex,
  showHeroSection,
  loadBanners,
  selectHeroBanner,
  openBanner,
  onBannerTouchStart,
  onBannerTouchEnd,
  stopHeroAutoPlay,
} = useBannerCarousel(2)

const route = useRoute()
const showBanners = computed(() => showHeroSection.value && !route.query.q)

// ==================== SEO ====================
const seoCategoryName = ref('')
usePageSeo({
  canonicalPath: () => route.path,
  title: () => {
    if (route.name === 'category-products') {
      return seoCategoryName.value || t('nav.products')
    }
    if (route.name === 'products') return t('nav.products')
    return undefined
  },
})

// ==================== Card Mode ====================
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString()
}

const goToPost = (slug: string) => {
  router.push(`/blog/${slug}`)
}

const loadLatestPosts = async () => {
  if (!latestSectionVisible.value) return
  try {
    const params: Record<string, unknown> = { page: 1, page_size: 4 }
    if (blogEnabled.value && !noticeEnabled.value) params.type = 'blog'
    if (!blogEnabled.value && noticeEnabled.value) params.type = 'notice'
    const response = await postAPI.list(params)
    posts.value = response.data.data || []
  } catch (error) {
    console.error('Failed to load posts:', error)
  }
}

// ==================== Lifecycle ====================
const showAnnouncementIfNeeded = () => {
  const announcement = appStore.config?.announcement as HomeAnnouncement | undefined
  if (announcement && shouldShow(announcement)) {
    activeAnnouncement.value = announcement
    announcementVisible.value = true
  }
}

onMounted(async () => {
  await appStore.loadConfig()
  await Promise.all([loadBanners(), loadLatestPosts()])
  showAnnouncementIfNeeded()
})

onUnmounted(() => {
  stopHeroAutoPlay()
})
</script>
