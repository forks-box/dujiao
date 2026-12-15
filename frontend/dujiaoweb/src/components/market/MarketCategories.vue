<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronDown, Folder, LayoutGrid } from 'lucide-vue-next'
import { useLocalized } from '../../composables/useProduct'
import type { CategoryGroup } from '../../utils/category'
import { getImageUrl } from '../../utils/image'

const props = withDefaults(defineProps<{
  directory: boolean
  inlineMobile?: boolean
  groups: CategoryGroup[]
  selected: number | null
  expanded: number[]
}>(), {
  inlineMobile: false,
})
const emit = defineEmits<{ select: [id: number | null]; toggle: [id: number] }>()
const { t } = useI18n()
const { getLocalizedText: label } = useLocalized()
const active = computed(() => props.groups.find(group =>
  group.id === props.selected || group.children.some(child => child.id === props.selected),
))
const hasSubcategories = computed(() => props.groups.some(group => group.children.length))
const children = computed(() => props.groups.length === 1 ? props.groups[0]?.children : active.value?.children)
function pick(id: number | null) {
  emit('select', id)
}
</script>

<template>
  <nav v-if="directory" :class="inlineMobile ? 'directory-inline' : 'directory theme-float rounded-[22px] bg-card p-3'" :aria-label="t('market.category')">
    <h2 v-if="!inlineMobile" class="px-2.5 pb-2 pt-1 text-xs font-semibold tracking-wide text-muted-foreground">
      {{ t('market.category') }}
    </h2>
    <div class="branches" :class="{ 'mt-0': inlineMobile }">
      <button class="entry" type="button" :aria-pressed="selected === null" @click="pick(null)">
        <LayoutGrid class="size-4 shrink-0" />{{ t('products.allCategories') }}
      </button>
      <div v-for="group in groups" :key="group.id">
        <div class="branch" :class="{ current: active?.id === group.id }">
          <button class="entry" type="button" :aria-pressed="selected === group.id" @click="pick(group.id)">
            <img v-if="group.icon" :src="getImageUrl(group.icon)" alt="" class="size-5 shrink-0 rounded-md object-cover" />
            <Folder v-else class="size-4 shrink-0" />
            <span>{{ label(group.name) }}</span>
          </button>
          <button v-if="group.children.length" type="button" class="toggle"
            :aria-expanded="expanded.includes(group.id)" :aria-label="t('market.toggle', { name: label(group.name) })"
            @click="emit('toggle', group.id)">
            <ChevronDown class="size-4 transition-transform duration-200" :class="!expanded.includes(group.id) && '-rotate-90'" />
          </button>
        </div>
        <div v-if="group.children.length && expanded.includes(group.id)" class="subtree">
          <button v-for="child in group.children" :key="child.id" type="button"
            :aria-pressed="selected === child.id" @click="pick(child.id)">{{ label(child.name) }}</button>
        </div>
      </div>
    </div>
  </nav>

  <nav v-else class="flex justify-between gap-x-4 gap-y-2"
    :class="hasSubcategories ? 'flex-col lg:flex-row lg:items-center' : 'items-center'" :aria-label="t('market.category')">
    <div v-if="groups.length > 1" class="pills" :class="hasSubcategories && 'lg:max-w-[60%] lg:shrink-0'">
      <button type="button" class="pill" :aria-pressed="selected === null" @click="pick(null)">
        {{ t('products.allCategories') }}
      </button>
      <button v-for="group in groups" :key="group.id" type="button" class="pill"
        :aria-pressed="active?.id === group.id" @click="pick(group.id)">
        <img v-if="group.icon" :src="getImageUrl(group.icon)" alt="" class="size-4 shrink-0 rounded-full object-cover" />
        <span>{{ label(group.name) }}</span>
      </button>
    </div>
    <h2 v-else class="min-h-9.5 content-center px-1.5 text-base font-bold tracking-tight sm:text-lg">
      {{ label(groups[0]?.name) || t('products.allCategories') }}
    </h2>
    <div v-if="hasSubcategories" class="flex min-h-[30px] min-w-0 items-center gap-3 lg:flex-1">
      <slot />
      <div v-if="children?.length" :key="active?.id" class="subtabs">
        <button type="button" :aria-pressed="!selected || selected === active?.id"
          @click="pick(groups.length === 1 ? null : active?.id ?? null)">
          {{ groups.length === 1 ? t('products.allCategories') : t('market.allIn', { name: label(active?.name) }) }}
        </button>
        <button v-for="child in children" :key="child.id" type="button"
          :aria-pressed="selected === child.id" @click="pick(child.id)">{{ label(child.name) }}</button>
      </div>
    </div>
    <button v-else-if="groups.length === 1 && selected" type="button" class="mt-1 px-1.5 text-xs font-medium text-[var(--market-green)]" @click="pick(null)">
      {{ t('products.allCategories') }}
    </button>
    <div v-else class="hidden shrink-0 md:flex"><slot /></div>
  </nav>
</template>

<style scoped>
nav, button, span { min-width: 0; overflow-wrap: anywhere; }
button { transition: color .15s, background-color .15s, border-color .15s; text-align: start; }
.pills { display: flex; min-width: 0; align-items: center; flex-wrap: wrap; gap: 6px; }
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 15px;
  border-radius: 9999px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ui-text-muted);
  background: var(--ui-bg-elevated);
  border: 1px solid color-mix(in srgb, var(--ui-border) 75%, transparent);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}
.pill:hover {
  color: var(--ui-text-primary);
  border-color: var(--ui-border-strong);
}
.pill[aria-pressed=true] {
  background: var(--ui-text-primary);
  border-color: var(--ui-text-primary);
  color: var(--ui-bg-page);
}
.dark .pill[aria-pressed=true] {
  background: var(--market-green);
  border-color: transparent;
  color: var(--ui-text-on-accent);
}
.subtabs {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
}
.subtabs button {
  flex-shrink: 0;
  font-size: 12.5px;
  font-weight: 600;
  min-height: 30px;
  padding: 4px 12px;
  border-radius: 9999px;
  color: var(--ui-text-muted);
  background: color-mix(in srgb, var(--ui-bg-soft) 90%, transparent);
}
.subtabs button:hover { color: var(--ui-text-primary); background: var(--ui-bg-soft); }
.subtabs button[aria-pressed=true] {
  background: var(--market-tint);
  color: var(--market-green);
}
@media (min-width: 1024px) {
  .subtabs { border-left: 1px solid var(--ui-border); padding-left: 16px; }
}
.directory {
  position: sticky;
  top: calc(var(--market-header-height, 4.25rem) + 1.5rem);
  align-self: start;
  max-height: calc(100dvh - var(--market-header-height, 4.25rem) - 2.5rem);
  overflow-y: auto;
}
.branches { display: grid; gap: 3px; }
.entry, .branch, .toggle { display: flex; align-items: center; border-radius: 12px; }
.entry { flex: 1; gap: 9px; padding: 8px 11px; min-height: 40px; font-weight: 550; font-size: 14px; color: var(--ui-text-primary); }
.toggle { justify-content: center; width: 34px; min-height: 36px; flex-shrink: 0; color: var(--ui-text-muted); }
.branch:hover, .entry:hover, .subtree button:hover, .toggle:hover { background: var(--ui-bg-soft); }
.entry[aria-pressed=true], .branch.current {
  background: var(--market-tint);
  color: var(--market-green);
}
.subtree { display: grid; gap: 2px; margin: 4px 0 6px 18px; border-left: 1px solid var(--ui-border); padding-left: 9px; }
.subtree button { padding: 6px 10px; border-radius: 8px; color: var(--ui-text-muted); font-size: 13.5px; }
.subtree button[aria-pressed=true] { font-weight: 600; color: var(--market-green); background: color-mix(in srgb, var(--market-tint) 55%, transparent); }
@media (max-width: 767px) {
  .pills {
    flex-wrap: nowrap;
    gap: 4px;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }
  .pills::-webkit-scrollbar { display: none; }
  .pill { flex-shrink: 0; padding-inline: clamp(6px, 8vw - 1.5rem, 15px); font-size: 12.5px; }
  .subtabs button { padding-inline: 9px; }
  .entry, .toggle, .subtree button { min-height: 44px; }
}
</style>
