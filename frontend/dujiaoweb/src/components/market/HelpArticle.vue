<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { ArrowLeft, Lightbulb, List } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import HelpLayout from './HelpLayout.vue'
import { guideHeadings } from '@/utils/guideHeadings'
import { processHtmlForDisplay } from '@/utils/content'

const props = defineProps<{
  title: string
  summary: string
  content: string
  cover: string
  date: string
}>()

const { t } = useI18n()
const route = useRoute()
const html = computed(() => processHtmlForDisplay(props.content))
const body = useTemplateRef<HTMLElement>('body')
const sections = shallowRef<HTMLElement[]>([])
const current = shallowRef(0)

function updateCurrent() {
  if (sections.value.length < 2) return
  if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight) {
    current.value = sections.value.length - 1
    return
  }
  const next = sections.value.findIndex(el => el.getBoundingClientRect().top > 112)
  current.value = next < 0 ? sections.value.length - 1 : Math.max(0, next - 1)
}

// 从清洗后的实际正文取标题，切换语言时同步更新目录。
watch([body, html], ([element]) => {
  if (!element) return
  sections.value = guideHeadings(element)
  const index = Number(route.query.section) - 1
  if (sections.value[index]) goToSection(index)
  else updateCurrent()
}, { flush: 'post' })

useEventListener('scroll', updateCurrent, { passive: true })

function goToSection(index: number) {
  const heading = sections.value[index]
  if (!heading || !body.value) return
  current.value = index
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
  const end = sections.value[index + 1]?.getBoundingClientRect().top ?? body.value.getBoundingClientRect().bottom
  // 窄屏底部有固定的商城导航，留出它占用的阅读空间。
  const bottomGap = window.matchMedia('(min-width: 1024px)').matches ? 24 : 80
  if (heading.getBoundingClientRect().top < 88 || end > window.innerHeight - bottomGap) {
    heading.scrollIntoView({ block: 'start' })
  }
}
</script>

<template>
  <HelpLayout class="help-article">
    <template #heading>
      <RouterLink to="/blog" class="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary">
        <ArrowLeft class="size-4" aria-hidden="true" />
        {{ t('blogDetail.backToBlog') }}
      </RouterLink>
    </template>

    <div class="theme-float grid grid-cols-[minmax(0,51rem)] items-start justify-center gap-10 rounded-[20px] bg-card px-5 py-6 sm:p-8 xl:gap-16 xl:px-12 xl:py-10"
      :class="{ 'lg:grid-cols-[minmax(0,51rem)_23%]': sections.length > 1 }">
      <article class="min-w-0">
        <header class="mb-7">
          <h1 class="text-balance text-[22px] font-bold leading-snug tracking-tight sm:text-[26px] xl:text-[28px]">{{ title }}</h1>
          <p v-if="summary" class="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--market-tint)]/60 px-4 py-3 text-[15px] leading-7">
            <Lightbulb class="mt-1 size-[18px] shrink-0 text-[var(--market-green)]" aria-hidden="true" />
            <span>{{ summary }}</span>
          </p>
          <img v-if="cover" :src="cover" :alt="title" class="mt-6 max-h-96 w-full rounded-xl object-contain" />
        </header>
        <div ref="body" class="guide-body prose max-w-none dark:prose-invert" v-html="html"></div>
        <slot />
        <footer class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4 text-[13px] text-muted-foreground">
          <RouterLink to="/blog" class="inline-flex min-h-9 items-center gap-1.5 font-medium hover:text-primary">
            <ArrowLeft class="size-4" aria-hidden="true" />{{ t('blogDetail.backToBlog') }}
          </RouterLink>
          <time v-if="date">{{ date }}</time>
        </footer>
      </article>

      <nav v-if="sections.length > 1" :aria-label="t('blogDetail.outline')"
        class="sticky top-[calc(var(--market-page-top)+1rem)] hidden max-h-[calc(100dvh-8rem)] overflow-y-auto lg:block">
        <div class="mb-3 flex items-center gap-2 text-[15px] font-semibold leading-9">
          <List class="size-[18px] text-[var(--market-green)]" aria-hidden="true" />{{ t('blogDetail.outline') }}
        </div>
        <button v-for="(heading, i) in sections" :key="i" type="button"
          :aria-current="current === i ? 'location' : undefined"
          class="block w-full cursor-pointer border-l-2 py-2 pl-4 text-left text-sm leading-6 transition-colors hover:text-primary focus-visible:-outline-offset-2"
          :class="current === i ? 'border-primary font-semibold text-primary' : 'border-border text-muted-foreground'"
          @click="goToSection(i)">
          {{ heading.textContent }}
        </button>
      </nav>
    </div>
  </HelpLayout>
</template>

<style scoped>
.help-article {
  overflow-wrap: anywhere;
}

.guide-body {
  --tw-prose-body: var(--ui-text-secondary);
  --tw-prose-headings: var(--ui-text-primary);
  --tw-prose-bold: var(--ui-text-primary);
  --tw-prose-links: var(--market-green);
  --tw-prose-bullets: var(--market-green);
  line-height: 1.85;
}

.guide-body :deep(:is(h1, h2, h3, h4)) {
  margin: 1.875rem 0 0.75rem;
  scroll-margin-top: calc(var(--market-header-height) + 1.75rem);
  font-size: clamp(1.125rem, 2vw, 1.25rem);
  font-weight: 650;
  line-height: 1.5;
}

.guide-body :deep(:is(h3, h4)) {
  margin-top: 1.25rem;
  font-size: 1.0625rem;
}

.guide-body :deep(table) {
  display: block;
  overflow-x: auto;
}

.guide-body :deep(:is(p, ul, ol)) {
  margin-block: 0.75rem;
}

.guide-body :deep(:is(h1, h2, h3):focus) {
  color: var(--market-green);
}

.guide-body :deep(a) {
  font-weight: 600;
  text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
  text-underline-offset: 0.22em;
}

.guide-body :deep(a:hover) {
  text-decoration-color: currentColor;
}

.guide-body :deep(> ol) {
  padding: 0;
  list-style: none;
}

.guide-body :deep(> ol > li) {
  position: relative;
  margin: 0;
  padding-left: 2.25rem;
}

.guide-body :deep(> ol > li + li) {
  margin-top: 0.875rem;
}

.guide-body :deep(> ol > li::before) {
  content: counter(list-item);
  content: counter(list-item) / "";
  position: absolute;
  top: 0.19rem;
  left: 0;
  display: grid;
  place-items: center;
  min-width: 1.5rem;
  height: 1.5rem;
  border-radius: 1rem;
  background: var(--market-tint);
  color: var(--market-green);
  font-size: 0.8125rem;
  font-weight: 650;
}

.guide-body :deep(> ol > li:not(:last-child)::after) {
  content: '';
  position: absolute;
  top: 1.9rem;
  bottom: -0.8rem;
  left: 0.75rem;
  border-left: 1px solid var(--ui-border);
}

.guide-body :deep(blockquote) {
  margin: 1.25rem 0;
  padding: 0.75rem 1rem;
  border-left: 3px solid var(--market-green);
  background: var(--ui-bg-soft);
  color: var(--ui-text-secondary);
  font-size: 0.9375rem;
  font-style: normal;
  font-weight: 400;
  quotes: none;
}

.guide-body :deep(> :first-child),
.guide-body :deep(:is(li, blockquote) > p:first-child) {
  margin-top: 0;
}

.guide-body :deep(> :last-child),
.guide-body :deep(:is(li, blockquote) > p:last-child) {
  margin-bottom: 0;
}
</style>
