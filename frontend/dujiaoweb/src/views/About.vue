<script setup lang="ts">
import { Check, Origami } from 'lucide-vue-next'
import AboutSupport from '../components/AboutSupport.vue'
import { useAbout } from '../composables/useAbout'

const {
  brandLogo, heroTitle, heroSubtitle, introductionText,
  servicesTitle, serviceItems, contactTitle, contactText,
} = useAbout()
</script>

<template>
  <article class="market-width max-w-5xl space-y-4 pb-12 pt-[var(--market-page-top)] text-foreground [overflow-wrap:anywhere] sm:space-y-5">
    <div class="theme-float overflow-hidden rounded-[22px] bg-card">
      <header class="about-intro px-5 py-6 sm:px-9 sm:py-9">
        <div class="flex items-center gap-3">
          <img v-if="brandLogo" :src="brandLogo" alt="" class="h-10 max-w-[30%] object-contain" />
          <span v-else class="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#29b39d] to-[#0a6c5a] text-white">
            <Origami class="size-6" aria-hidden="true" />
          </span>
          <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{{ heroTitle }}</h1>
        </div>
        <p v-if="heroSubtitle" class="mt-4 text-lg font-medium">{{ heroSubtitle }}</p>
        <p class="mt-4 max-w-3xl whitespace-pre-line text-pretty text-[15px] leading-7 sm:text-base sm:leading-8">
          {{ introductionText }}
        </p>
      </header>

      <section class="px-5 py-6 sm:px-9 sm:py-8">
        <h2 class="text-lg font-bold">{{ servicesTitle }}</h2>
        <ul class="mt-4 space-y-3">
          <li v-for="(item, index) in serviceItems" :key="index" class="flex items-start gap-3 text-[15px] leading-6 text-muted-foreground">
            <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--market-tint)] text-[var(--market-green)]">
              <Check class="size-3.5" :stroke-width="2.5" aria-hidden="true" />
            </span>
            {{ item }}
          </li>
        </ul>
      </section>
    </div>

    <AboutSupport :title="contactTitle" :text="contactText" />
  </article>
</template>

<style scoped>
.about-intro {
  background: linear-gradient(115deg, var(--market-tint), color-mix(in srgb, var(--market-tint) 32%, var(--ui-bg-elevated)));
}
</style>
