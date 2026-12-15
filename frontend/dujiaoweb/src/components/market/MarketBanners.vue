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
  <div class="hero-stage">
    <div v-if="!loading" class="banner-ambient" aria-hidden="true">
      <picture v-for="banner in visible" :key="banner.id">
        <source v-if="banner.mobile_image" media="(max-width: 767px)" :srcset="getImageUrl(banner.mobile_image)" />
        <img :src="getImageUrl(banner.image || banner.mobile_image || '')" alt="" />
      </picture>
    </div>
    <section class="market-width banner-section">
      <div v-if="loading" class="h-48 animate-pulse rounded-[22px] bg-foreground/5 sm:h-60"></div>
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
      <div v-if="banners.length > 2" class="mt-2.5 flex justify-center">
        <button v-for="(banner, i) in banners" :key="banner.id" type="button" class="p-2"
          :aria-label="t('common.switchBanner', { n: i + 1 })" :aria-current="index === i" @click="$emit('select', i)">
          <span class="block h-1.5 rounded-full transition-all" :class="index === i ? 'w-6 bg-[var(--market-green)]' : 'w-1.5 bg-foreground/30 hover:bg-foreground/55'"></span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-stage {
  --wash: #d2dce0;
  --center: #e6eeee;
  --sheen: .92;
  --edge: #ffffffad;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background:
    linear-gradient(to top, var(--ui-bg-page), transparent 40%),
    radial-gradient(40% 110% at 50% 60%, var(--center), transparent),
    var(--wash);
}
.dark .hero-stage {
  --wash: #29363e;
  --center: #1f2b31;
  --sheen: .14;
  --edge: #e2f5ff26;
  /* 让横幅的环境色渐隐到分类栏下方，不改变商品区的位置。 */
  --fade: clamp(6rem, 9vw, 10rem);
  padding-bottom: var(--fade);
  margin-bottom: calc(-1 * var(--fade));
}
.dark .banner-ambient {
  opacity: .56;
  mask-image: linear-gradient(#000 30%, transparent 89%);
}
/* 只混合当前横幅的色彩，亮度由主题控制。左图镜像，让两张图的插画色延伸到各自外侧。 */
.banner-ambient {
  position: absolute;
  inset: -14% -4%;
  z-index: -2;
  display: flex;
  pointer-events: none;
  mix-blend-mode: color;
  filter: blur(clamp(40px, 5vw, 128px)) saturate(1.8);
  opacity: .75;
  mask-image: linear-gradient(#000 45%, transparent 87%);
}
.banner-ambient picture { min-width: 0; flex: 1; }
.banner-ambient picture:first-child:not(:only-child) { transform: scaleX(-1); }
.banner-ambient img { width: 100%; height: 100%; object-fit: cover; }
/* 两侧的弧光从导航栏下沿开始，向商品区淡出。 */
.hero-stage::before,
.hero-stage::after {
  content: '';
  position: absolute;
  inset: var(--market-header-height) auto 0;
  width: 46%;
  z-index: -1;
  pointer-events: none;
  opacity: var(--sheen);
  mask-image: linear-gradient(#000 45%, transparent);
  background:
    radial-gradient(99% 142% at 68% -35%, transparent 54%, #fff1 62%, #ffffff87 71.8%, #fffd 72%, transparent 72.2%),
    radial-gradient(94% 157% at 76% -49%, transparent 56%, #ffffff21 66%, #ffffff70 74%, transparent 74.3%),
    radial-gradient(99% 149% at 47% 161%, transparent 65%, #ffffff50 72%, #fffd 72.1%, #fff1 72.3%, transparent 80%);
}
.hero-stage::before { left: 0; }
.hero-stage::after { right: 0; transform: scaleX(-1); }
.banner-section {
  --banner-gap: clamp(12px, 1.4vw, 22px);
  padding-top: var(--market-page-top, calc(var(--market-header-height) + clamp(0.75rem, 1vw, 1rem)));
  padding-bottom: clamp(1.375rem, 1.9vw, 1.875rem);
}
.banners { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--banner-gap); }
.banners.single { grid-template-columns: 1fr; }
.promo {
  position: relative; isolation: isolate; width: 100%; min-width: 0; display: flex; align-items: center; overflow: hidden;
  padding: clamp(22px, 3vw, 44px) clamp(24px, 4vw, 52px); aspect-ratio: 2.35; background: #eaf3ee; color: #17211d; text-align: left;
  border-radius: clamp(18px, 1.9vw, 24px); min-height: 190px; max-height: 330px;
  box-shadow:
    0 0 0 1px var(--edge),
    0 2px 8px -2px #09281c0c,
    0 14px 30px -15px rgb(25 52 63 / .25);
  transition: transform .3s var(--ui-ease-out), box-shadow .3s var(--ui-ease-out);
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .promo:hover {
    transform: translateY(-2px);
    box-shadow:
      0 0 0 1px var(--edge),
      0 4px 10px -3px #09281c12,
      0 18px 34px -15px rgb(25 52 63 / .32);
  }
}
.single .promo { aspect-ratio: 3.6; min-height: 220px; max-height: 320px; padding: clamp(24px, 3.2vw, 48px) clamp(28px, 4.5vw, 60px); }
.promo picture, .promo::after { position: absolute; z-index: -1; inset: 0; }
.promo img { width: 100%; height: 100%; object-fit: cover; transition: transform .45s ease; }
.promo::after { content: ''; background: linear-gradient(90deg, #fffefaed, #fffefab0 34%, transparent 75%); }
.illustrated .copy, .illustrated::after { display: none; }
.dark .promo:not(.illustrated) {
  --direction: 90deg;
  background: rgb(12 20 26 / 36%);
  color: var(--ui-text-primary);
}
.dark .promo:not(.illustrated) picture {
  mask-image: linear-gradient(var(--direction), transparent, #0001 28%, #000e var(--art-stop, 83%));
}
.dark .banners .promo:not(.illustrated)::after {
  background: linear-gradient(var(--direction), #10171d40, #10171d80 40%, transparent var(--art-stop, 78%));
}
.dark .subtitle { color: #e0e9eb; }
.dark .visit { background: #ffffff1c; box-shadow: inset 0 0 0 1px #ffffff38; }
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
  .single .promo { aspect-ratio: 2.2; min-height: 176px; }
  .banners:not(.single) .promo { aspect-ratio: 1; align-items: start; justify-content: center; text-align: center; }
  .banners:not(.single) .promo::after { background: linear-gradient(#fffefaf2, #fffefab0 30%, transparent 65%); }
  .dark .banners:not(.single) .promo { --direction: 180deg; --art-stop: 68%; }
  .dark .banners:not(.single) .visit { background: #10171dc9; }
  .banners:not(.single) img { object-position: 72% center; }
  .banners:not(.single) .copy { width: 100%; }
  .copy strong { font-size: clamp(16px, 4.45vw, 23px); }
  .subtitle { margin-top: 5px; font-size: 12px; }
  .banners:not(.single) .visit { position: absolute; bottom: 9px; right: 9px; min-height: 30px; padding: 7px; }
  .banners:not(.single) .visit span { position: absolute; width: 1px; height: 1px; overflow: hidden; }
}
</style>
