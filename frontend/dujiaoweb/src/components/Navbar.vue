<template>
  <nav
    aria-label="Primary"
    class="market-navbar fixed inset-x-0 top-0 z-50 border-b text-foreground backdrop-blur-xl backdrop-saturate-125 transition-[background-color,border-color,box-shadow]"
    :class="{ 'is-scrolled': scrolled }">
    <div class="market-width flex h-[var(--market-header-height)] items-center gap-3 lg:gap-5 xl:gap-7">
      <router-link to="/" class="flex min-w-0 flex-1 items-center gap-2.5 lg:flex-none lg:max-w-[18%] lg:shrink-0" :title="appStore.standaloneLogo ? t('nav.home') : brandSiteName">
        <img v-if="appStore.brandLogo" :src="appStore.brandLogo" :alt="appStore.standaloneLogo ? t('nav.home') : ''"
          class="shrink-0 object-contain" :class="appStore.standaloneLogo ? 'h-11 max-w-full sm:h-13' : 'h-7 max-w-[45%] sm:h-8'" />
        <span v-else class="grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#29b39d] to-[#0a6c5a] text-white shadow-sm">
          <Origami class="size-4.5" aria-hidden="true" />
        </span>
        <span v-if="!appStore.standaloneLogo" class="truncate text-base font-bold tracking-tight sm:text-lg">{{ brandSiteName }}</span>
      </router-link>

      <div v-if="desktop" class="flex shrink-0 items-center gap-1 xl:gap-1.5">
        <router-link :to="isListMode ? '/' : '/products'" class="nav-link" :class="{ current: browsing }">
          {{ t('nav.products') }}
        </router-link>
        <template v-for="item in directLinks" :key="item.key">
          <router-link v-if="item.type === 'route'" :to="item.path" class="nav-link" :class="{ 'help-link': item.key === 'blog' }" active-class="current" :title="item.label">
            {{ item.label }}
          </router-link>
          <a v-else :href="item.path" :target="item.target" rel="noopener noreferrer" class="nav-link" :title="item.label">
            {{ item.label }}
          </a>
        </template>
        <Popover v-if="overflowLinks.length" v-model:open="navOpen">
          <PopoverTrigger as-child>
            <button type="button" class="nav-link inline-flex items-center gap-1">
              {{ t('navbar.more') }}<ChevronDown class="size-3.5 transition-transform duration-200" :class="{ 'rotate-180': navOpen }" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" class="max-h-[70vh] w-56 overflow-y-auto rounded-2xl p-2">
            <MarketNavLinks :items="overflowLinks" @navigate="navOpen = false" />
          </PopoverContent>
        </Popover>
      </div>

      <!-- 列表页把自己的搜索框传送到这里，交易页回车后进入商品搜索结果。 -->
      <div id="market-search" class="hidden min-w-0 flex-1 lg:flex lg:justify-center">
        <MarketSearch v-if="desktop && (browsing || orderPage || purchasePage)" v-model="keyword" fallback
          :placeholder="t('products.searchBoxPlaceholder')" :label="t('products.searchPlaceholder')"
          :clear-label="t('products.clearFilters')" @submit="searchProducts" @clear="keyword = ''" />
      </div>

      <div class="ml-auto flex shrink-0 items-center gap-1 xl:gap-1.5">
        <router-link :class="{ 'bg-primary/10 text-primary': orderPage }"
          :to="userAuthStore.isAuthenticated ? '/me/orders' : '/guest/orders'"
          class="flex h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium lg:h-9 transition-colors hover:bg-card/60 hover:text-foreground lg:mr-0.5 lg:px-3">
          <ClipboardList class="hidden size-4 lg:block" aria-hidden="true" />
          {{ userAuthStore.isAuthenticated ? t('personalCenter.tabs.orders') : t('navbar.guestOrders') }}
        </router-link>

        <Button as-child variant="ghost" size="icon" class="relative size-10 lg:size-9 rounded-full border border-foreground/10 bg-card/60 hover:bg-card [&_svg]:size-[18px]">
          <router-link to="/cart" active-class="!border-primary/40 !bg-primary/10 !text-primary" :title="t('navbar.cart')">
            <ShoppingBag aria-hidden="true" />
            <span class="sr-only">{{ t('navbar.cart') }}</span>
            <span v-if="cartCount > 0" class="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-emerald-400 px-1 text-[10px] font-bold leading-4 text-[#041d15]"
              :class="{ 'theme-bounce-in': cartBounce }">{{ cartCount > 99 ? '99+' : cartCount }}</span>
          </router-link>
        </Button>

        <Popover v-model:open="settingsOpen">
          <PopoverTrigger as-child>
            <Button variant="ghost" size="icon" class="size-10 rounded-full border border-foreground/10 bg-card/60 hover:bg-card lg:size-9 [&_svg]:size-[18px]"
              :aria-label="t(desktop ? 'navbar.preferences' : 'navbar.more')" :title="t(desktop ? 'navbar.preferences' : 'navbar.more')">
              <SlidersHorizontal v-if="desktop" />
              <Menu v-else />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" class="max-h-[75dvh] w-64 overflow-y-auto rounded-2xl p-3">
            <template v-if="!desktop">
              <MarketNavLinks :items="extraLinks" @navigate="settingsOpen = false" />
              <Button v-if="userAuthStore.isAuthenticated" variant="ghost" class="h-11 w-full justify-start text-destructive"
                @click="logout">
                <LogOut />{{ t('navbar.logout') }}
              </Button>
              <hr v-if="secondaryNavItems.length || userAuthStore.isAuthenticated" class="my-2" />
            </template>
            <div class="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
              <button v-for="mode in modes" :key="mode" type="button" :aria-pressed="theme === mode"
                class="flex h-10 items-center justify-center gap-2 rounded-lg text-sm text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
                @click="theme !== mode && toggleTheme()">
                <Sun v-if="mode === 'light'" class="size-4" /><Moon v-else class="size-4" />
                {{ t('navbar.' + mode) }}
              </button>
            </div>
            <p class="px-3 pb-1 pt-4 text-xs font-medium text-muted-foreground">{{ t('navbar.selectLanguage') }}</p>
            <button v-for="lang in languages" :key="lang.code" type="button" :aria-pressed="appStore.locale === lang.code"
              class="flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-sm hover:bg-secondary lg:min-h-10"
              @click="appStore.setLocale(lang.code); settingsOpen = false">
              {{ lang.name }}<Check v-if="appStore.locale === lang.code" class="size-4" />
            </button>
          </PopoverContent>
        </Popover>

        <template v-if="desktop">
          <Button v-if="!userAuthStore.isAuthenticated" as-child :class="accountButton">
            <router-link to="/auth/login">{{ t('navbar.login') }}</router-link>
          </Button>
          <Popover v-else v-model:open="accountOpen">
            <PopoverTrigger as-child>
              <Button :class="accountButton">{{ t('bottomNav.me') }}<ChevronDown /></Button>
            </PopoverTrigger>
            <PopoverContent align="end" class="w-48 rounded-2xl p-2">
              <Button as-child variant="ghost" class="h-10 w-full justify-start">
                <router-link to="/me" @click="accountOpen = false"><User />{{ t('navbar.personalCenter') }}</router-link>
              </Button>
              <Button variant="ghost" class="h-10 w-full justify-start text-destructive" @click="logout">
                <LogOut />{{ t('navbar.logout') }}
              </Button>
            </PopoverContent>
          </Popover>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../stores/app'
import { useCartStore } from '../stores/cart'
import { useUserAuthStore } from '../stores/userAuth'
import { useTheme } from '../utils/theme'
import { useNavConfig } from '../composables/useNavConfig'
import { Check, ChevronDown, ClipboardList, LogOut, Menu, Moon, Origami, ShoppingBag, SlidersHorizontal, Sun, User } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import MarketSearch from './market/MarketSearch.vue'
import MarketNavLinks from './market/MarketNavLinks.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const cartStore = useCartStore()
const userAuthStore = useUserAuthStore()
const { theme, toggleTheme } = useTheme()
const { isListMode, secondaryNavItems } = useNavConfig()

const desktop = useMediaQuery('(min-width: 1024px)')
const wide = useMediaQuery('(min-width: 1200px)')
const browsing = computed(() => ['home', 'products', 'category-products', 'product-detail'].includes(String(route.name)))
const orderPage = computed(() => ['guest-orders', 'guest-order-detail', 'personal-center-orders', 'order-detail'].includes(String(route.name)))
const purchasePage = computed(() => ['cart', 'checkout', 'payment'].includes(String(route.name)))
const keyword = ref('')
function searchProducts() {
  const q = keyword.value.trim()
  if (!q) return
  router.push({ path: isListMode.value ? '/' : '/products', query: { q } })
  keyword.value = ''
}

// 通知在首页横幅下展示，桌面和手机菜单共用其余入口。
const extraLinks = computed(() => secondaryNavItems.value.filter(item => item.key !== 'notice'))
const slots = computed(() => wide.value ? 3 : 2)
const directLinks = computed(() => extraLinks.value.slice(0, slots.value))
const overflowLinks = computed(() => extraLinks.value.slice(slots.value))

const settingsOpen = ref(false)
const accountOpen = ref(false)
const navOpen = ref(false)
const scrolled = ref(false)
const cartBounce = ref(false)
const modes = ['light', 'dark'] as const
const accountButton = 'ml-0.5 h-9 rounded-full bg-[var(--market-green)] px-4 sm:px-5 text-[13px] font-semibold text-card shadow-xs hover:bg-[var(--market-green)] hover:brightness-95'
const languages = [
  { code: 'zh-CN', name: '简体中文' },
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en-US', name: 'English' },
]

const cartCount = computed(() => cartStore.totalItems)

const brandSiteName = computed(() => {
  const text = String(appStore.config?.brand?.site_name || '').trim()
  return text !== '' ? text : 'Dujiao-Next'
})

const logout = () => {
  settingsOpen.value = false
  accountOpen.value = false
  userAuthStore.logout()
}

const handleScroll = () => {
  scrolled.value = window.scrollY > 20
}

// Cart badge bounce animation on count change
watch(cartCount, (newVal, oldVal) => {
  if (newVal > oldVal) {
    cartBounce.value = true
    setTimeout(() => { cartBounce.value = false }, 400)
  }
})

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.market-navbar {
  background: linear-gradient(110deg, color-mix(in srgb, var(--market-tint) 50%, transparent), transparent 55%),
    var(--ui-bg-overlay);
  border-color: color-mix(in srgb, var(--ui-text-primary) 8%, transparent);
}
.market-store .market-navbar:not(.is-scrolled) {
  background: color-mix(in srgb, var(--ui-bg-elevated) 54%, transparent);
  border-color: color-mix(in srgb, var(--ui-bg-elevated) 45%, transparent);
}
.market-navbar.is-scrolled {
  background-color: var(--ui-bg-overlay-strong);
  box-shadow: 0 4px 18px -8px rgb(14 42 45 / .18);
}
.market-store:not(:has(.hero-stage)) .market-navbar.is-scrolled {
  background: color-mix(in srgb, var(--ui-bg-page) 92%, transparent);
}
.nav-link {
  position: relative;
  flex-shrink: 0;
  max-width: 8.5rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  height: 2.25rem;
  line-height: 2.25rem;
  padding-inline: .875rem;
  border-radius: 9999px;
  color: var(--ui-text-secondary);
  font-size: 13.5px;
  font-weight: 550;
  transition: color var(--ui-duration-fast) var(--ui-ease-out), background-color var(--ui-duration-fast) var(--ui-ease-out), box-shadow var(--ui-duration-fast) var(--ui-ease-out);
}
.nav-link:hover, .nav-link[aria-expanded="true"] {
  color: var(--ui-text-primary);
  background: color-mix(in srgb, var(--ui-bg-elevated) 50%, transparent);
}
/* 通知和教程共用详情路由，仅在教程中选中帮助中心。 */
.nav-link.current,
.market-store:has(.help-article) .nav-link.help-link {
  color: var(--market-green);
  background: color-mix(in srgb, var(--ui-bg-elevated) 70%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--market-green) 18%, transparent);
}
</style>
