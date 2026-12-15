<template>
  <div class="flex min-w-0 flex-col">
    <div
      class="relative flex aspect-[1.55] max-h-72 items-center justify-center overflow-hidden rounded-[12px] lg:aspect-auto lg:max-h-none lg:min-h-80 lg:flex-1"
      :class="shownImage ? 'bg-muted' : 'bg-[hsl(var(--h)_62%_94%)] dark:bg-[hsl(var(--h)_32%_17%)]'"
      :style="{ '--h': hue }"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <template v-if="shownImage">
        <img :src="currentImage" alt="" aria-hidden="true" class="absolute inset-0 size-full scale-125 object-cover blur-2xl" />
        <button type="button" class="group absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          :aria-label="t('productDetail.enlargeImage')" @click="preview?.showModal()">
          <img :src="currentImage" :alt="productTitle" @error="failedImage = currentImage" class="mx-auto h-full w-auto object-contain" />
          <span class="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-card/90 text-foreground shadow-sm group-hover:bg-card">
            <ZoomIn class="size-[18px]" aria-hidden="true" />
          </span>
        </button>
      </template>
      <span v-else class="select-none text-8xl font-black text-[hsl(var(--h)_55%_38%)] md:text-[160px] dark:text-[hsl(var(--h)_60%_76%)]" aria-hidden="true">
        {{ Array.from(productTitle.trim())[0] }}
      </span>
    </div>

    <div v-if="images.length > 1" class="mt-3 flex gap-2 overflow-x-auto p-1 scrollbar-hide">
      <button
        v-for="(image, index) in images"
        :key="index"
        type="button"
        class="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        :class="currentImage === image ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : 'opacity-60 hover:opacity-100'"
        :aria-label="`${productTitle} ${index + 1}`"
        :aria-pressed="currentImage === image"
        @click="emit('update:currentImage', image)"
      >
        <img :src="image" alt="" loading="lazy" class="h-full w-full object-cover" />
      </button>
    </div>

    <dialog ref="preview" class="product-preview fixed inset-0 m-auto max-h-dvh max-w-full bg-transparent p-0 backdrop:bg-black/80"
      :aria-label="productTitle" @click.self="preview?.close()" @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)"
      @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
      <img v-if="shownImage" :src="shownImage" :alt="productTitle" class="h-[90dvh] w-[94vw] cursor-zoom-out object-contain" @click="preview?.close()" />
      <button type="button" class="zoom-control right-3 top-3" :aria-label="t('productDetail.closePreview')" @click="preview?.close()"><X /></button>
      <template v-if="images.length > 1">
        <button type="button" class="zoom-control left-3 top-1/2 -translate-y-1/2" :aria-label="t('common.previousBanner')" @click="move(-1)"><ChevronLeft /></button>
        <button type="button" class="zoom-control right-3 top-1/2 -translate-y-1/2" :aria-label="t('common.nextBanner')" @click="move(1)"><ChevronRight /></button>
      </template>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-vue-next'
import { placeholderHue } from '../../utils/image'

const props = defineProps<{
  images: string[]
  currentImage: string
  productTitle: string
  productId?: number | string
}>()

const emit = defineEmits<{
  'update:currentImage': [value: string]
}>()

const { t } = useI18n()
const preview = ref<HTMLDialogElement>()
const hue = computed(() => placeholderHue(props.productId))

// 图片加载失败时退回首字母占位，与商品卡一致
const failedImage = ref('')
const shownImage = computed(() => (props.currentImage !== failedImage.value ? props.currentImage : ''))

// 左右滑动切图
let touchStartX = 0
const onTouchStart = (e: TouchEvent) => {
  touchStartX = e.touches[0]?.clientX ?? 0
}
const onTouchEnd = (e: TouchEvent) => {
  const diff = touchStartX - (e.changedTouches[0]?.clientX ?? 0)
  if (Math.abs(diff) >= 50) move(diff > 0 ? 1 : -1)
}
function move(offset: number) {
  const count = props.images.length
  const index = props.images.indexOf(props.currentImage)
  if (count <= 1 || index === -1) return
  emit('update:currentImage', props.images[(index + offset + count) % count] ?? '')
}
</script>

<style scoped>
:global(html:has(.product-preview[open])) { overflow: hidden; }
.zoom-control {
  position: fixed;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #181818b3;
  color: white;
}
.zoom-control:hover { background: #181818; }
</style>
