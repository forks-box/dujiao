<script setup lang="ts">
import { computed, toRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronRight, Image as ImageIcon, X } from 'lucide-vue-next'
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { Button } from '@/components/ui/button'
import { useProductPurchase } from '@/composables/useProductPurchase'
import { getActiveTemplate } from '@/templates/registry'
import { getImageUrl } from '@/utils/image'
import { productSelectionRoute } from '@/utils/sku'
import ProductActions from './product/ProductActions.vue'
import ProductOptions from './product/ProductOptions.vue'

const props = defineProps<{ product: any; visible: boolean }>()
const emit = defineEmits<{ 'update:visible': [value: boolean] }>()
const { t } = useI18n()
const close = () => emit('update:visible', false)
const purchase = useProductPurchase(toRef(props, 'product'), close)
const { getLocalizedText, images, selectedSkuId, quantity, initSelection } = purchase
const title = computed(() => getLocalizedText(props.product?.title))
const description = computed(() => getLocalizedText(props.product?.description))
const image = computed(() => images.value[0] || getImageUrl(props.product?.category?.icon))
const detailRoute = computed(() => productSelectionRoute(props.product.slug, selectedSkuId.value, quantity.value))

watch([() => props.visible, () => props.product], ([visible, product]) => {
  if (visible && product) initSelection()
}, { immediate: true })
</script>

<template>
  <DialogRoot :open="visible" @update:open="emit('update:visible', $event)">
    <DialogPortal :to="getActiveTemplate() === 'classic' ? '.market-store' : 'body'">
      <Transition appear name="quick-shade">
        <DialogOverlay v-if="visible" force-mount class="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
      </Transition>
      <Transition appear name="quick-buy">
        <DialogContent v-if="visible" force-mount :aria-describedby="undefined"
          class="quick-buy fixed inset-x-0 bottom-0 z-50 flex min-w-0 flex-col overflow-hidden rounded-t-[12px]! rounded-b-none! border bg-card md:rounded-b-[12px]! text-card-foreground shadow-2xl [overflow-wrap:anywhere]">
          <div class="flex shrink-0 items-center justify-between gap-3 px-[17px] pt-2.5 md:pt-3">
            <DialogTitle class="text-[17px] font-semibold">{{ t('quickBuy.title') }}</DialogTitle>
            <DialogClose as-child>
              <Button variant="ghost" size="icon" class="-mr-2 size-10 rounded-full text-muted-foreground" :aria-label="t('announcement.close')">
                <X />
              </Button>
            </DialogClose>
          </div>

          <div class="min-h-0 overflow-y-auto overscroll-contain px-[17px] pb-[17px] pt-2">
            <RouterLink :to="detailRoute" class="group mb-3 flex items-center gap-3.5 rounded-xl" @click="close">
              <div class="grid size-20 shrink-0 place-items-center overflow-hidden rounded-[12px] border bg-muted">
                <img v-if="image" :src="image" alt="" class="size-full object-cover" />
                <ImageIcon v-else class="size-7 text-muted-foreground" />
              </div>
              <div class="min-w-0">
                <h3 class="line-clamp-2 text-base font-semibold leading-snug">{{ title }}</h3>
                <p v-if="description" class="mt-1 line-clamp-2 text-[13px] text-muted-foreground">{{ description }}</p>
                <span class="mt-1 inline-flex items-center gap-0.5 text-[13px] font-medium text-[var(--market-green,var(--ui-accent))] group-hover:underline">
                  {{ t('quickBuy.viewDetail') }}<ChevronRight class="size-4" />
                </span>
              </div>
            </RouterLink>
            <ProductOptions :purchase="purchase" compact />
          </div>
          <ProductActions :purchase="purchase" compact />
        </DialogContent>
      </Transition>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.quick-buy {
  max-height: min(92dvh, calc(100dvh - env(safe-area-inset-top, 0px)));
}
@media (min-width: 48rem) {
  .quick-buy {
    inset: 0;
    margin: auto;
    width: min(552px, 100% - 48px);
    height: fit-content;
    max-height: calc(100dvh - 48px);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .quick-shade-enter-active, .quick-shade-leave-active { transition: opacity 180ms ease; }
  .quick-shade-enter-from, .quick-shade-leave-to { opacity: 0; }
  .quick-buy-enter-active, .quick-buy-leave-active { transition: transform 200ms ease-out, opacity 180ms ease-out; }
  .quick-buy-enter-from, .quick-buy-leave-to { transform: translateY(100%); }
  @media (min-width: 48rem) {
    .quick-buy-enter-from, .quick-buy-leave-to { transform: scale(.97); opacity: 0; }
  }
}
</style>
