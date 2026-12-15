<template>
  <div class="home-page min-h-screen bg-background text-foreground" :class="!showBanners && 'pt-[var(--market-header-height)]'">
    <h1 class="sr-only">{{ t('nav.products') }}</h1>
    <MarketBanners v-if="showBanners" :banners="banners" :loading="bannerLoading"
      :index="currentBannerIndex" @select="selectHeroBanner" @open="openBanner"
      @touchstart="onBannerTouchStart" @touchend="onBannerTouchEnd" />

    <MarketNotice v-if="noticeEnabled" v-show="!route.query.q" :class="!showBanners && 'mt-4'" />

    <ProductCatalog
      class="relative pb-9 pt-5 lg:pt-6"
      :layout="isListMode ? 'list' : 'grid'"
      @category-name="seoCategoryName = $event"
    />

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
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import MarketBanners from '../components/market/MarketBanners.vue'
import MarketNotice from '../components/market/MarketNotice.vue'
import { useNavConfig } from '../composables/useNavConfig'
import { useBannerCarousel } from '../composables/useBannerCarousel'
import { usePageSeo } from '../composables/usePageSeo'
import { useAppStore } from '../stores/app'
import ProductCatalog from '../components/ProductCatalog.vue'
import AnnouncementModal from '../components/AnnouncementModal.vue'
import { useAnnouncement, type HomeAnnouncement } from '../composables/useAnnouncement'

const { t } = useI18n()
const appStore = useAppStore()
const { isListMode, noticeEnabled } = useNavConfig()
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
  await loadBanners()
  showAnnouncementIfNeeded()
})

onUnmounted(() => {
  stopHeroAutoPlay()
})
</script>
