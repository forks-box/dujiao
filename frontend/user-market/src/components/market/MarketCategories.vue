<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronDown, Folder, LayoutGrid, ListTree } from 'lucide-vue-next'
import { useLocalized } from '../../composables/useProduct'
import type { CategoryGroup } from '../../utils/category'
import { getImageUrl } from '../../utils/image'

const props = defineProps<{
  directory: boolean
  groups: CategoryGroup[]
  selected: number | null
  expanded: number[]
}>()
const emit = defineEmits<{ select: [id: number | null]; toggle: [id: number] }>()
const { t } = useI18n()
const { getLocalizedText: label } = useLocalized()
const menuOpen = shallowRef(false)
const active = computed(() => props.groups.find(group =>
  group.id === props.selected || group.children.some(child => child.id === props.selected),
))
const children = computed(() => props.groups.length === 1 ? props.groups[0]?.children : active.value?.children)
function pick(id: number | null) {
  emit('select', id)
  menuOpen.value = props.groups.some(group => group.id === id && group.children.length > 0)
}
</script>

<template>
  <nav v-if="directory" class="directory" :aria-label="t('market.category')">
    <h2 class="hidden h-10 items-center text-lg font-semibold md:flex">{{ t('market.category') }}</h2>
    <button type="button" class="menu" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
      <ListTree class="size-4" />{{ t('market.category') }}
      <ChevronDown class="size-4" :class="menuOpen && 'rotate-180'" />
    </button>
    <div class="branches" :class="{ open: menuOpen }">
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
            <ChevronDown class="size-4" :class="!expanded.includes(group.id) && '-rotate-90'" />
          </button>
        </div>
        <div v-if="group.children.length && expanded.includes(group.id)" class="subtree">
          <button v-for="child in group.children" :key="child.id" type="button"
            :aria-pressed="selected === child.id" @click="pick(child.id)">{{ label(child.name) }}</button>
        </div>
      </div>
    </div>
  </nav>

  <nav v-else class="horizontal" :aria-label="t('market.category')">
    <div v-if="groups.length > 1" class="tabs">
      <button type="button" :aria-pressed="selected === null" @click="pick(null)">{{ t('products.allCategories') }}</button>
      <button v-for="group in groups" :key="group.id" type="button"
        :aria-pressed="active?.id === group.id" @click="pick(group.id)">
        <img v-if="group.icon" :src="getImageUrl(group.icon)" alt="" class="size-5 rounded-md object-cover" />
        {{ label(group.name) }}
      </button>
    </div>
    <h2 v-else class="min-h-10 content-center text-xl font-semibold tracking-tight">
      {{ label(groups[0]?.name) || t('products.allCategories') }}
    </h2>
    <div v-if="children?.length" class="subtabs">
      <button type="button" :aria-pressed="!selected || selected === active?.id"
        @click="pick(groups.length === 1 ? null : active?.id ?? null)">
        {{ groups.length === 1 ? t('products.allCategories') : t('market.allIn', { name: label(active?.name) }) }}
      </button>
      <button v-for="child in children" :key="child.id" type="button"
        :aria-pressed="selected === child.id" @click="pick(child.id)">{{ label(child.name) }}</button>
    </div>
    <button v-else-if="groups.length === 1 && selected" type="button" class="text-xs text-primary" @click="pick(null)">
      {{ t('products.allCategories') }}
    </button>
  </nav>
</template>

<style scoped>
nav, button, span { min-width: 0; overflow-wrap: anywhere; }
button { transition: color .15s, background .15s; text-align: start; }
button:hover { color: var(--market-green); }
.horizontal { grid-column: 1; }
.tabs, .subtabs { display: flex; align-items: center; flex-wrap: wrap; gap: 4px clamp(16px, 3vw, 40px); }
.tabs button {
  display: inline-flex; gap: 7px; align-items: center; min-height: 42px; font-size: clamp(14px, 1.55vw, 19px);
  font-weight: 500; border-bottom: 2px solid transparent; color: var(--ui-text-muted);
}
.tabs button[aria-pressed=true] { border-color: var(--market-green); color: var(--ui-text-primary); font-weight: 650; }
.subtabs { gap: 6px; margin-top: 10px; }
.subtabs button, .menu { font-size: 13px; min-height: 34px; padding: 5px 13px; border-radius: 99px; background: var(--ui-bg-soft); }
.directory { position: sticky; top: 5rem; grid-row: 1 / 3; align-self: start; max-height: calc(100dvh - 6rem); overflow-y: auto; }
.branches { display: grid; gap: 4px; padding: 2px; margin-top: 16px; }
.entry, .branch, .menu, .toggle { display: flex; align-items: center; border-radius: 11px; }
.menu { display: none; }
.entry { flex: 1; gap: 10px; padding: 9px 12px; min-height: 43px; font-weight: 560; font-size: 15px; }
.toggle { justify-content: center; width: 38px; min-height: 40px; flex-shrink: 0; }
.branch:hover, .entry:hover, .subtree button:hover, .toggle:hover { background: var(--ui-bg-soft); }
.entry[aria-pressed=true], .branch.current, .subtabs button[aria-pressed=true] {
  background: var(--market-tint); color: var(--market-green);
}
.subtree { display: grid; margin: 4px 0 7px 20px; border-left: 1px solid var(--ui-border); padding-left: 9px; }
.subtree button { padding: 7px 10px; border-radius: 8px; color: var(--ui-text-muted); font-size: 14px; }
.subtree button[aria-pressed=true] { font-weight: 650; color: var(--market-green); }
@media (max-width: 767px) {
  .directory { position: static; grid-row: 1; grid-column: 1 / -1; overflow: visible; max-height: none; }
  .menu { display: flex; max-width: 45vw; gap: 8px; min-height: 40px; }
  .branches { display: none; margin-top: 9px; }
  .branches.open { display: grid; }
  .entry, .toggle, .subtree button { min-height: 44px; }
  .tabs { gap: 0 16px; }
  .tabs button { font-size: 14px; min-height: 42px; }
  .tabs img { display: none; }
}
</style>
