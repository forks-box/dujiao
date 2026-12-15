<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import AboutSupport from '../../components/AboutSupport.vue'
import { Card } from '@/components/ui/card'
import { useAbout } from '../../composables/useAbout'

const {
  heroTitle, heroSubtitle, introductionText, servicesTitle, serviceItems, contactTitle, contactText,
} = useAbout()
</script>

<template>
  <div class="mx-auto w-full max-w-[840px] px-6 pb-10 pt-2">
    <header class="my-8 text-center">
      <h1 class="mb-2.5 text-4xl font-extrabold">{{ heroTitle }}</h1>
      <p v-if="heroSubtitle" class="text-muted-foreground">{{ heroSubtitle }}</p>
    </header>

    <Card class="p-7 sm:p-[34px]">
      <div class="mb-9 last:mb-0">
        <p class="whitespace-pre-line text-base leading-[1.8] text-muted-foreground">{{ introductionText }}</p>
      </div>

      <div class="mb-9 last:mb-0">
        <h2 class="mb-[18px] flex items-center gap-3 text-[22px] font-bold">
          <span class="h-[26px] w-[5px] flex-none rounded-full bg-primary"></span>{{ servicesTitle }}
        </h2>
        <div class="grid gap-3.5 sm:grid-cols-2">
          <div v-for="(service, index) in serviceItems" :key="`about-service-${index}`" class="flex items-start gap-3 sm:last:odd:col-span-2 rounded-md border bg-secondary px-4 py-3.5">
            <Check class="mt-0.5 h-5 w-5 flex-none text-[color:var(--teal-strong)]" />
            <span class="text-[14.5px] text-muted-foreground">{{ service }}</span>
          </div>
        </div>
      </div>
    </Card>
    <AboutSupport :title="contactTitle" :text="contactText" class="mt-5" />
  </div>
</template>
