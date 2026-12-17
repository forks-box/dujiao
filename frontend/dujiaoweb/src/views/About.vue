<script setup lang="ts">
import { Check, PackageCheck } from 'lucide-vue-next'
import AboutSupport from '../components/AboutSupport.vue'
import { useAbout } from '../composables/useAbout'

const {
  heroTitle, heroSubtitle, introductionText,
  servicesTitle, serviceItems, contactTitle, contactText,
} = useAbout()
</script>

<template>
  <article class="market-width grid gap-[17px] pb-12 pt-[var(--market-page-top)] text-foreground [overflow-wrap:anywhere] lg:grid-cols-2">
    <header class="about-intro theme-float rounded-xl bg-card p-5 sm:p-7 lg:col-span-2">
      <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{{ heroTitle }}</h1>
      <p v-if="heroSubtitle" class="mt-3 text-lg font-medium">{{ heroSubtitle }}</p>
      <p class="mt-3 whitespace-pre-line text-pretty text-[15px] leading-7 sm:text-base">
        {{ introductionText }}
      </p>
    </header>

    <AboutSupport :title="contactTitle" :text="contactText" class="lg:col-start-2 lg:row-start-2" />

    <section class="theme-float min-w-0 rounded-xl bg-card p-5 sm:p-7">
      <h2 class="flex items-center gap-2.5 text-lg font-bold">
        <PackageCheck class="size-5 shrink-0 text-primary" aria-hidden="true" />{{ servicesTitle }}
      </h2>
      <ul class="mt-4 space-y-3">
        <li v-for="(item, index) in serviceItems" :key="index" class="flex items-start gap-3 text-[15px] leading-6 text-muted-foreground">
          <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--market-tint)] text-[var(--market-green)]">
            <Check class="size-3.5" :stroke-width="2.5" aria-hidden="true" />
          </span>
          {{ item }}
        </li>
      </ul>
    </section>
  </article>
</template>

<style scoped>
.about-intro {
  background: linear-gradient(115deg, var(--market-tint), color-mix(in srgb, var(--market-tint) 32%, var(--ui-bg-elevated)));
}
</style>
