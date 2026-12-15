<template>
  <div id="app" :class="{ 'market-store': activeTemplate === 'classic' && !isResellerConsole }" class="min-h-screen bg-background text-foreground flex flex-col">
    <!-- 首次访问还不知道站点用哪套模板时先不渲染外壳，等配置返回（见 shellReady） -->
    <template v-if="shellReady">
      <!-- vault 模板：自带顶栏/页脚的外壳包裹页面（控制台仍走下方分支） -->
      <VaultLayout v-if="activeTemplate === 'vault' && !isResellerConsole">
        <ErrorBoundary>
          <RouterView v-slot="{ Component }">
            <Transition name="page-fade" mode="out-in">
              <component :is="Component" />
            </Transition>
          </RouterView>
        </ErrorBoundary>
      </VaultLayout>

      <!-- atelier 模板：Prism 精密科技外壳（悬浮导航 + 点阵画布 + 靛蓝令牌） -->
      <AtelierLayout v-else-if="activeTemplate === 'atelier' && !isResellerConsole">
        <ErrorBoundary>
          <RouterView v-slot="{ Component }">
            <Transition name="page-fade" mode="out-in">
              <component :is="Component" />
            </Transition>
          </RouterView>
        </ErrorBoundary>
      </AtelierLayout>

      <!-- classic 模板 / 分销控制台 -->
      <template v-else>
        <Navbar v-if="showStoreNav" />
        <component :is="isAuthPage ? AuthLayout : 'main'" class="flex-1">
          <ErrorBoundary>
            <RouterView v-slot="{ Component }">
              <Transition name="page-fade" mode="out-in">
                <component :is="Component" :key="route.params.order_no as string" />
              </Transition>
            </RouterView>
          </ErrorBoundary>
        </component>
        <template v-if="showStoreNav">
          <Footer />
          <BackToTop />
          <MobileBottomNav v-if="!hideBottomNav" />
        </template>
      </template>
    </template>

    <Loading :loading="appStore.loading" />
    <Toast />
    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from './stores/app'
import { getActiveTemplate, hasTemplateHint, rememberTemplate } from './templates/registry'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
import Loading from './components/Loading.vue'
import Toast from './components/Toast.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import ErrorBoundary from './components/ErrorBoundary.vue'
import BackToTop from './components/BackToTop.vue'
import MobileBottomNav from './components/MobileBottomNav.vue'

// 独立模板外壳按需加载，classic 用户不会拉取其 chunk/样式
const VaultLayout = defineAsyncComponent(() => import('./templates/vault/layout/VaultLayout.vue'))
const AtelierLayout = defineAsyncComponent(() => import('./templates/atelier/layout/AtelierLayout.vue'))
const AuthLayout = defineAsyncComponent(() => import('./components/auth/AuthLayout.vue'))

// config 由 router.beforeEach 统一加载，无需在此重复调用
const appStore = useAppStore()
const route = useRoute()
const isResellerConsole = computed(() => route.meta.resellerConsole === true)
const isAuthPage = computed(() => route.meta.userGuest === true)
const hideBottomNav = computed(() => ['checkout', 'payment'].includes(String(route.name)))
const showStoreNav = computed(() => !isResellerConsole.value && !isAuthPage.value && route.matched.length > 0)
// getActiveTemplate 读取 appStore.config（响应式），config 加载后会重新计算
const activeTemplate = computed(() => getActiveTemplate())

// 模板来自异步的站点配置。已有线索（预览覆盖 / 上次访问记住的模板）时立即渲染外壳；
// 首次访问则等配置返回再渲染，避免先闪一下 classic 外壳。配置加载失败时由首个路由就绪兜底
// （守卫里的加载无论成败都会结束），不会一直停在空白。
const shellReady = ref(hasTemplateHint())
if (!shellReady.value) {
  watch(() => appStore.config, (config) => { if (config) shellReady.value = true }, { immediate: true })
  void useRouter().isReady().catch(() => {}).finally(() => { shellReady.value = true })
}
watch(() => appStore.config?.storefront_template, (value) => rememberTemplate(value), { immediate: true })
</script>

<style>
.market-store {
  --market-width: clamp(1240px, 86vw, 1720px);
  --market-header-height: 3.5rem;
  --market-header-gap: clamp(0.75rem, 1vw, 1rem);
  --market-page-top: calc(var(--market-header-height) + var(--market-header-gap));
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif;
}
@media (min-width: 640px) {
  .market-store {
    --market-header-height: 4rem;
  }
}
/* 挂到 body 的快速购买和外观菜单也使用当前商城配色。 */
:root:not(.dark):has(.market-store) {
  --market-green: #176b58;
  --market-tint: #e2f0e9;
  --ui-bg-page: #f8f8f5;
  --ui-bg-soft: #f0f0ec;
  --ui-bg-muted: #ecece8;
  --ui-text-primary: #1e1f1d;
  --ui-text-muted: #656661;
  --ui-border: #e5e5e0;
  --ui-accent: var(--market-green);
  --ui-accent-hover: #125646;
  --ui-accent-soft: var(--market-tint);
  --ui-focus-ring: #176b5830;
}
:root.dark:has(.market-store) {
  --market-green: #87dec3;
  --market-tint: #223e39;
  --ui-bg-page: #11161a;
  --ui-bg-elevated: #1c2429;
  --ui-bg-soft: #293339;
  --ui-bg-muted: #232d33;
  --ui-bg-overlay: rgb(22 29 34 / 80%);
  --ui-bg-overlay-strong: rgb(22 29 34 / 92%);
  --ui-text-primary: #f0f5f4;
  --ui-text-secondary: #cbd6d7;
  --ui-text-muted: #a5b3ba;
  --ui-border: #d6ecf51f;
  --ui-border-strong: #d6ecf53d;
  --ui-accent: var(--market-green);
  --ui-accent-hover: #a5ecd6;
  --ui-accent-soft: var(--market-tint);
  --ui-text-on-accent: #10231e;
  --ui-focus-ring: #87dec344;
  color-scheme: dark;
}
.market-store .market-width {
  width: min(94%, var(--market-width));
  margin-inline: auto;
}
/* 有横幅时保留原图取色，其他页面使用低饱和度的暖色背景。 */
:root .market-store:not(:has(.hero-stage)) {
  --market-page-top-color: #f4eeeb;
  --ui-bg-page: #f9f8f7;
  background-image: linear-gradient(var(--market-page-top-color), var(--ui-bg-page) clamp(22rem, 42vw, 38rem));
}
:root.dark .market-store:not(:has(.hero-stage)) {
  --market-page-top-color: #392c23;
  --ui-bg-page: #191715;
  --ui-bg-elevated: #272421;
  --ui-bg-soft: #35312d;
  --ui-bg-muted: #302b27;
}
.market-store > main > .bg-background {
  background-color: transparent;
}
/* 交易页使用和正文对齐的页头与页脚，移动操作条替代底部导航。 */
.market-store:has(.trade-page) .market-width {
  max-width: 75rem;
}
.market-store:has(.trade-page) > footer > .market-width {
  padding-block: 17px;
}
@media (width < 40rem) {
  .market-store:has(.trade-page) .market-width { width: calc(100% - 28px); }
}
@media (width < 64rem) {
  .market-store:has(.store-tabs) > footer {
    padding-bottom: calc(3.5rem + env(safe-area-inset-bottom, 0px));
  }
  .market-store:has(.trade-bar, .purchase-bar) > .store-tabs {
    display: none;
  }
  .market-store:has(.trade-bar, .purchase-bar) > footer {
    padding-bottom: calc(5rem + env(safe-area-inset-bottom, 0px));
  }
  .market-store:has(.trade-bar, .purchase-bar) .back-to-top {
    bottom: calc(5.75rem + env(safe-area-inset-bottom, 0px));
  }
}
.market-store .theme-float {
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--ui-border) 68%, transparent), 0 2px 6px #211c1005;
}
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 200ms ease;
}

.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
}
</style>
