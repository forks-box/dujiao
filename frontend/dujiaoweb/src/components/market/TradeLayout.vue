<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<template>
  <div class="trade-page market-width">
    <header v-if="title || $slots.actions" class="trade-heading">
      <h1 v-if="title" class="text-[22px] font-bold tracking-tight sm:text-[26px]">{{ title }}</h1>
      <slot name="actions" />
    </header>
    <slot />
  </div>
</template>

<style>
/* Classic 的购买流程共用同一栅格，其他店面沿用各自的页面外壳。 */
.trade-page {
  --trade-gap: 17px;
  --trade-radius: 12px;
  --ui-radius-md: var(--trade-radius);
  --ui-radius-lg: var(--trade-radius);
  --ui-radius-xl: var(--trade-radius);
  --trade-aside-width: clamp(20rem, 28vw, 26rem);
  padding-block: var(--market-page-top, 6rem) 3rem;
  overflow-wrap: anywhere;
}
.trade-heading, .trade-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px 14px;
}
.trade-heading {
  min-height: 44px;
  margin-bottom: var(--trade-gap);
}
.trade-grid, .trade-stack {
  display: grid;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--trade-gap);
  align-items: start;
  align-content: start;
}
.trade-panel {
  min-width: 0;
  padding: var(--trade-gap);
  border-radius: var(--trade-radius);
  background: var(--ui-bg-elevated);
  border: 1px solid var(--ui-border);
  box-shadow: 0 2px 6px #211c1005;
}
.trade-title { font-weight: 650; font-size: 1.0625rem; line-height: 1.5; }
.trade-page .trade-primary {
  min-height: 44px;
  height: auto;
  border-radius: 999px;
  font-weight: 600;
  color: var(--ui-bg-page);
  background: var(--ui-text-primary);
  white-space: normal;
}
.trade-page .trade-primary:hover { opacity: .87; }
.trade-link {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  gap: 6px;
  color: var(--ui-accent);
  font-size: .875rem;
  font-weight: 550;
}
.trade-link:hover { text-decoration: underline; text-underline-offset: 4px; }
.trade-link svg { width: 16px; height: 16px; }
.trade-page .form-field input {
  height: 44px;
  border-radius: 10px;
  box-shadow: none;
  background: var(--ui-bg-page);
}
.trade-page .form-field label { color: var(--ui-text-primary); font-size: 13px; }
.trade-divider { padding-top: var(--trade-gap); border-top: 1px solid var(--ui-border); }
.trade-breakdown { display: grid; gap: 10px; font-size: .875rem; }
.trade-breakdown > div { display: flex; flex-wrap: wrap; gap: 4px 10px; align-items: baseline; justify-content: space-between; }
.trade-breakdown dt { color: var(--ui-text-muted); }
.trade-breakdown dd { font-variant-numeric: tabular-nums; text-align: right; margin-left: auto; }
@media (min-width: 64rem) {
  .trade-grid { grid-template-columns: minmax(0, 1fr) var(--trade-aside-width); }
  .trade-panel > .trade-title:first-child,
  .trade-panel > .trade-row:first-child > h2 {
    display: flex;
    align-items: center;
    min-height: 40px;
  }
  .trade-aside { position: sticky; top: var(--market-page-top, 6rem); }
}
@media (max-width: 639px) {
  .trade-page { padding-bottom: 1.5rem; }
  .trade-page .form-field input { font-size: 16px; }
  .trade-heading { margin-bottom: 12px; }
}
</style>
