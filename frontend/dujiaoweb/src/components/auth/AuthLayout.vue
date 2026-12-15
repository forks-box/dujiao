<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, Check, ChevronDown, CircleHelp, ClipboardList, Globe2, Moon, Origami, Sun } from 'lucide-vue-next'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { authEmailKey } from '@/composables/useAuthLinks'
import { useNavConfig } from '@/composables/useNavConfig'
import { useAppStore } from '@/stores/app'
import { getImageUrl } from '@/utils/image'
import { useTheme } from '@/utils/theme'

// 仅在本次认证流程里共享邮箱，离开页面时一并丢弃。
provide(authEmailKey, ref(''))

const { t } = useI18n()
const appStore = useAppStore()
const { theme, toggleTheme } = useTheme()
const { blogEnabled } = useNavConfig()
const languageOpen = ref(false)
const languages = ['zh-CN', 'zh-TW', 'en-US']
const brand = computed(() => String(appStore.config?.brand?.site_name || '').trim() || 'Dujiao-Next')
const logo = computed(() => getImageUrl(String(appStore.config?.brand?.site_logo || '').trim()))
const themeLabel = computed(() => t(theme.value === 'light' ? 'navbar.dark' : 'navbar.light'))
</script>

<template>
  <main class="auth-page text-foreground">
    <header class="flex items-center justify-between gap-3 text-sm text-ink-secondary">
      <RouterLink to="/" class="inline-flex min-h-11 items-center gap-2 hover:text-primary">
        <ArrowLeft class="size-4" aria-hidden="true" />{{ t('auth.login.backHome') }}
      </RouterLink>
      <div class="flex items-center gap-1 sm:gap-2">
        <Popover v-model:open="languageOpen">
          <PopoverTrigger class="inline-flex h-11 items-center justify-center gap-2 rounded-full px-3 hover:bg-secondary" :aria-label="t('navbar.selectLanguage')">
            <Globe2 class="size-[18px]" aria-hidden="true" />
            <span class="hidden sm:inline">{{ t('auth.common.languages.' + appStore.locale) }}</span>
            <ChevronDown class="hidden size-3.5 sm:block" aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent align="end" class="w-40 rounded-2xl p-1.5">
            <button v-for="lang in languages" :key="lang" type="button" :lang="lang"
              class="flex h-11 w-full items-center justify-between rounded-xl px-3 text-sm hover:bg-secondary aria-pressed:font-semibold"
              :aria-pressed="appStore.locale === lang" @click="appStore.setLocale(lang); languageOpen = false">
              {{ t('auth.common.languages.' + lang) }}
              <Check v-if="appStore.locale === lang" class="size-4" aria-hidden="true" />
            </button>
          </PopoverContent>
        </Popover>
        <span class="h-4 border-l border-hairline-strong" aria-hidden="true" />
        <button type="button" class="grid size-11 place-items-center rounded-full hover:bg-secondary"
          :aria-label="themeLabel" :title="themeLabel" @click="toggleTheme">
          <Moon v-if="theme === 'light'" class="size-[19px]" aria-hidden="true" />
          <Sun v-else class="size-5" aria-hidden="true" />
        </button>
      </div>
    </header>

    <div class="auth-center">
      <div class="auth-content">
        <RouterLink to="/" class="auth-brand" :aria-label="brand">
          <img v-if="logo" :src="logo" alt="" class="h-12 max-w-full object-contain" />
          <span v-else class="auth-mark">
            <Origami class="size-7" :stroke-width="1.7" aria-hidden="true" />
          </span>
        </RouterLink>
        <slot />
      </div>
      <nav class="flex flex-wrap items-center justify-center gap-x-4 text-[13px] text-muted-foreground" :aria-label="t('footer.quickLinks')">
        <RouterLink to="/guest/orders">
          <ClipboardList class="size-4" aria-hidden="true" />{{ t('navbar.guestOrders') }}
        </RouterLink>
        <template v-if="blogEnabled">
          <span class="h-3 border-l border-hairline-strong" aria-hidden="true" />
          <RouterLink to="/blog"><CircleHelp class="size-4" aria-hidden="true" />{{ t('nav.blog') }}</RouterLink>
        </template>
      </nav>
    </div>
  </main>
</template>

<style scoped>
.auth-page {
  --mint: #94e5c851;
  --sky: #a9dedd50;
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  padding: 1rem clamp(1.25rem, 3.5vw, 4rem);
  background:
    radial-gradient(ellipse 44% 49% at 28% 12%, var(--mint), transparent),
    radial-gradient(ellipse 39% 42% at 72% 21%, var(--sky), transparent),
    var(--ui-bg-page);
}
.auth-page:where(.dark *) {
  --mint: #24796136;
  --sky: #29586738;
}
.auth-center {
  width: min(100%, 27rem);
  margin-inline: auto;
  /* 以相同的起点排版，切换表单或显示错误时保持输入框位置。 */
  padding-top: max(.75rem, 50svh - 22rem);
}
.auth-content {
  padding: 2.25rem;
  background: var(--ui-bg-elevated);
  border-radius: 1.5rem;
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--ui-text-primary) 6%, transparent),
    0 2px 4px #142c2607, 0 12px 38px -16px #17332c1f, 0 36px 68px -36px #175c4726;
  overflow-wrap: anywhere;
}
.auth-brand {
  display: flex;
  width: fit-content;
  max-width: 100%;
  margin: 0 auto 1.25rem;
}
.auth-mark {
  display: grid;
  width: 3.375rem;
  height: 3.375rem;
  place-items: center;
  color: #fff;
  background: linear-gradient(145deg, #2ab89e, #0a6c5a 88%);
  border-radius: 1rem;
  box-shadow: inset 0 1px 2px #ffffff69, inset 0 -1px 2px #073f3459, 0 4px 9px -3px #0d705956;
}
nav {
  margin-top: 1rem;
}
nav a {
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  min-height: 44px;
}
nav a:hover {
  color: var(--ui-accent);
}
@media (min-width: 32.01rem) and (max-height: 48rem) {
  .auth-page { padding-block: .5rem; }
  .auth-content { padding-block: 1.625rem; }
  .auth-brand { margin-bottom: 1rem; }
  .auth-mark { width: 3rem; height: 3rem; }
  nav { margin-top: .5rem; }
}
@media (max-width: 32rem) {
  .auth-page {
    padding: .5rem 1.5rem max(.5rem, env(safe-area-inset-bottom));
    background: var(--ui-bg-elevated);
  }
  header { margin-right: -.625rem; }
  .auth-center {
    max-width: 24rem;
    padding-top: max(.75rem, 50svh - 20rem);
  }
  .auth-content { padding: 0; box-shadow: none; }
  nav { margin-top: 1.75rem; }
}
</style>

<style>
.auth-content h1 {
  text-align: center;
  font-size: clamp(1.5rem, 5vw, 1.6875rem);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -.015em;
}
.auth-content h1 + p, .auth-switch {
  margin-top: .55rem;
  font-size: .875rem;
  text-align: center;
  line-height: 1.5;
  color: var(--ui-text-muted);
}
.auth-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.125rem;
  margin-top: 1.75rem;
}
.auth-form .form-field > label, .auth-label {
  display: block;
  margin-bottom: .45rem;
  font-size: .875rem;
  font-weight: 600;
  color: var(--ui-text-primary);
}
.auth-form input:not([type="checkbox"], [type="hidden"]), .auth-form [role="combobox"] {
  height: 2.875rem;
  border-radius: .65rem;
  padding-inline-start: .875rem;
  border-color: color-mix(in srgb, var(--ui-text-primary) 16%, transparent);
  background: var(--ui-bg-elevated);
  --ui-shadow-1: 0 1px 2px #1229200a;
  transition: box-shadow .16s, border-color .16s;
}
.auth-form input::placeholder {
  color: color-mix(in srgb, var(--ui-text-muted) 76%, transparent);
}
.auth-form input:focus, .auth-form [role="combobox"]:focus-visible {
  outline: none;
  border-color: var(--ui-accent);
  --ui-shadow-1: 0 0 0 3px var(--ui-focus-ring);
  box-shadow: var(--ui-shadow-1);
}
.auth-form input[aria-invalid="true"] {
  border-color: var(--ui-danger);
}
.auth-form [data-slot="checkbox"] {
  border-color: var(--ui-border-strong);
}
.auth-form [data-slot="checkbox"][data-state="checked"] {
  background: var(--market-green);
  border-color: var(--market-green);
  color: var(--ui-bg-elevated);
}
.auth-switch a, .auth-form a, .auth-link {
  color: var(--ui-accent);
  font-weight: 600;
  text-underline-offset: .25em;
}
.auth-switch a:hover, .auth-form a:hover, .auth-link:hover {
  text-decoration: underline;
}
@media (max-height: 48rem) {
  .auth-form { margin-top: 1.375rem; gap: 1rem; }
}
@media (max-width: 40rem) {
  .auth-form input { font-size: 1rem; }
  .auth-form input::placeholder { font-size: .875rem; }
}
</style>
