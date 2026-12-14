<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { getImageUrl } from '../../utils/image'
import { useLocalized } from '../../composables/useProduct'

interface Banner {
  id: number
  title: unknown
  subtitle: unknown
  image: string
  mobile_image?: string
  link_type?: string
  link_value?: string
  open_in_new_tab?: boolean
}

const props = defineProps<{ banners: Banner[]; index: number; loading: boolean }>()
defineEmits<{ select: [index: number]; open: [banner: Banner] }>()
const { t } = useI18n()
const { getLocalizedText } = useLocalized()
const visible = computed(() => {
  const items = props.banners
  if (items.length <= 2) return items
  return items.slice(props.index).concat(items.slice(0, props.index)).slice(0, 2)
})
function action(banner: Banner) {
  if (banner.link_type === 'none' || !banner.link_value?.trim()) return t('home.hero.cta')
  return t(banner.link_type === 'external' ? 'common.learnMore' : 'common.viewDetails')
}
</script>

<template>
  <section class="market-width pt-[4.6rem]">
    <div v-if="loading" class="theme-skeleton h-44 rounded-2xl sm:h-56"></div>
    <div v-else class="banners" :class="{ single: visible.length === 1 }">
      <button v-for="banner in visible" :key="banner.id" type="button" class="promo"
        :class="{ illustrated: !getLocalizedText(banner.title) && !getLocalizedText(banner.subtitle) }"
        :aria-label="getLocalizedText(banner.title) || getLocalizedText(banner.subtitle) || action(banner)" @click="$emit('open', banner)">
        <picture>
          <source v-if="banner.mobile_image" media="(max-width: 767px)" :srcset="getImageUrl(banner.mobile_image)" />
          <img :src="getImageUrl(banner.image || banner.mobile_image || '')" alt="" />
        </picture>
        <span class="copy">
          <strong v-if="getLocalizedText(banner.title)" class="line-clamp-2">{{ getLocalizedText(banner.title) }}</strong>
          <span v-if="getLocalizedText(banner.subtitle)" class="subtitle line-clamp-2">{{ getLocalizedText(banner.subtitle) }}</span>
          <span class="visit"><span>{{ action(banner) }}</span><ArrowUpRight class="size-4" aria-hidden="true" /></span>
        </span>
      </button>
    </div>
    <div v-if="banners.length > 2" class="mt-1 flex justify-center">
      <button v-for="(banner, i) in banners" :key="banner.id" type="button" class="p-2"
        :aria-label="t('common.switchBanner', { n: i + 1 })" :aria-current="index === i" @click="$emit('select', i)">
        <span class="block h-1.5 rounded-full transition-all" :class="index === i ? 'w-6 bg-foreground' : 'w-1.5 bg-foreground/25'"></span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.banners { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(10px, 1.6vw, 22px); }
.banners.single { grid-template-columns: 1fr; }
.promo {
  position: relative; isolation: isolate; width: 100%; min-width: 0; display: flex; align-items: center; overflow: hidden;
  padding: 6%; aspect-ratio: 2.22; background: #eaf3ee; color: #17211d; text-align: left;
  border-radius: clamp(16px, 1.9vw, 26px); min-height: 190px;
}
.single .promo { aspect-ratio: 4.2; padding: 3% 5%; }
.promo picture, .promo::after { position: absolute; z-index: -1; inset: 0; }
.promo img { width: 100%; height: 100%; object-fit: cover; transition: transform .45s ease; }
.promo::after { content: ''; background: linear-gradient(90deg, #fffefaed, #fffefab0 34%, transparent 75%); }
.illustrated .copy, .illustrated::after { display: none; }
@media (min-width: 701px) {
  .single .promo:not(.illustrated) picture { display: flex; justify-content: flex-end; }
  .single .promo:not(.illustrated) img { width: auto; max-width: 100%; mask-image: linear-gradient(90deg, transparent, black 30%); }
}
.copy { display: block; width: 61%; overflow-wrap: anywhere; }
.copy strong { font-size: clamp(23px, 3.05vw, 40px); line-height: 1.16; letter-spacing: -.04em; text-wrap: balance; }
.subtitle { margin-top: 9px; font-size: clamp(13px, 1.35vw, 17px); }
.visit {
  display: inline-flex; align-items: center; gap: 6px; min-height: 37px; margin-top: clamp(14px, 2vw, 25px);
  background: #20211f; padding: 6px 17px; color: white; border-radius: 999px; font-size: 13px;
}
@media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .promo:hover img { transform: scale(1.035); }
}
@media (max-width: 700px) {
  .promo { min-height: 165px; }
  .single .promo { aspect-ratio: 2.4; }
  .banners:not(.single) .promo { aspect-ratio: 1; align-items: start; justify-content: center; text-align: center; }
  .banners:not(.single) .promo::after { background: linear-gradient(#fffefaf2, #fffefab0 30%, transparent 65%); }
  .banners:not(.single) img { object-position: 72% center; }
  .banners:not(.single) .copy { width: 100%; }
  .copy strong { font-size: clamp(16px, 4.45vw, 23px); }
  .subtitle { margin-top: 5px; font-size: 12px; }
  .banners:not(.single) .visit { position: absolute; bottom: 9px; right: 9px; min-height: 30px; padding: 7px; }
  .banners:not(.single) .visit span { position: absolute; width: 1px; height: 1px; overflow: hidden; }
}
</style>
