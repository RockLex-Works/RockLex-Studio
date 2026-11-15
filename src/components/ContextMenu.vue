<!-- ContextMenu.vue -->
<template>
  <div
    ref="rootRef"
    class="context-menu"
    :style="{
      left: `${x}px`,
      top: `${y}px`,
      display: visible ? 'block' : 'none'
    }"
    @click.stop
  >
    <template v-for="item in items" :key="JSON.stringify(item)">
      <div v-if="item.type === 'divider'" class="context-menu__divider"></div>
      <div
        v-else-if="item.type === 'item'"
        class="context-menu__item"
        :class="{ 'context-menu__item--disabled': item.disabled }"
        @click="handleItemClick(item)"
      >
        <span v-if="item.icon" class="context-menu__icon">{{ item.icon }}</span>
        <span>{{ item.label }}</span>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ContextMenuItem } from '@/utils/contextMenu'

const rootRef = ref<HTMLDivElement | null>(null)

const props = defineProps<{
  visible: boolean
  items: ContextMenuItem[]
  x: number
  y: number
}>()
const emit = defineEmits<{
  close: []
}>()

type MenuItemType = Extract<ContextMenuItem, {type:'item'}>
const handleItemClick = (item: MenuItemType) => {
  if (item.disabled) return
  item.onClick?.()
  emit('close')
}

// 关键：对外暴露rootRef，App.vue才能访问
defineExpose({
  rootRef
})
</script>

<style>
.context-menu {
  position: fixed;
  z-index: 999;
  background: #252526;
  border: 1px solid #444;
  padding: 4px 0;
  border-radius: 10px;
  overflow: hidden;
}
.context-menu__item {
  /* padding: 6px 12px;
  cursor: pointer; */
  margin: 0 4px;
  padding: 2px 16px;
  color: #ccc;
  font-size:13px;
  cursor: pointer;
  border-radius: 6px;

  display: flex;
  flex-direction: row;
}
.context-menu__item:hover:not(.context-menu__item--disabled) {
  background: #094771;
}
.context-menu__item--disabled {
  color: #888;
  cursor: default;
}
.context-menu__divider {
  /* height: 1px;
  margin: 4px 0;
  background-color: #e5e5e5; */
  height: 1px;
  margin-top: 4px;
  margin-bottom: 4px;
  background-color: #444;
}
</style>
