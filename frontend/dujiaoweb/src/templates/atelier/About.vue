<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import AboutSupport from '../../components/AboutSupport.vue'
import { useAbout } from '../../composables/useAbout'

const {
  heroTitle, heroSubtitle, introductionText, servicesTitle, serviceItems, contactTitle, contactText,
} = useAbout()
</script>

<template>
  <div class="min-h-screen pb-16 pt-[88px] text-foreground">
    <div class="mx-auto w-full max-w-4xl px-4 sm:px-6">
      <div class="mb-7 border-b pb-5">
        <h1 class="text-[28px] font-bold tracking-[-0.03em] md:text-[38px]">{{ heroTitle }}</h1>
        <p v-if="heroSubtitle" class="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {{ heroSubtitle }}
        </p>
      </div>

      <div class="atelier-card space-y-9 rounded-[16px] bg-card p-6 md:p-10">
        <section>
          <p class="whitespace-pre-line text-base leading-relaxed text-muted-foreground md:text-[17px]">
            {{ introductionText }}
          </p>
        </section>

        <section class="border-t pt-8">
          <h2 class="mb-4 text-base font-bold tracking-[-0.015em]">
            {{ servicesTitle }}
          </h2>
          <div class="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <div
              v-for="(service, index) in serviceItems"
              :key="`at-about-service-${index}`"
              class="flex items-start gap-3 md:last:odd:col-span-2 rounded-[14px] border bg-background p-4"
            >
              <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-success-soft text-success">
                <Check class="h-3 w-3" :stroke-width="2.8" />
              </span>
              <span class="text-sm leading-relaxed text-muted-foreground">{{ service }}</span>
            </div>
          </div>
        </section>
      </div>
      <AboutSupport :title="contactTitle" :text="contactText" class="mt-5" />
    </div>
  </div>
</template>
