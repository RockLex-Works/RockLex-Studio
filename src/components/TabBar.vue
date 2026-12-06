<template>
  <div class="vscode-tabbar">
    <!-- Tab滚动容器 -->
    <div ref="scrollWrapRef" class="tab-scroll-wrap" @contextmenu.prevent="openContextMenu($event, null)">
      <OverlayScrollbarsComponent
        ref="scrollRef"
        defer
        class="scroll-box"
        :options="{
          scrollbars: {
            autoHide: 'leave',
            autoHideDelay: 0,
            scrollMomentum: true
          }
        }"
        @os-initialized="onOsInit"
      >
        <div ref="tabListRef" class="tab-list">
          <div
            v-for="(tab, index) in tabs"
            :key="tab.getFullPath()"
            class="tab-item"
            :class="{
              active: PathInfoJoin(activePath) == PathInfoJoin(tab.props.path)
              }"
            @click="$emit('update:activePath', tab.props.path)"
            @mousedown.middle="$emit('close', tab.props.path)"
            @contextmenu.stop.prevent="openContextMenu($event, tab.props.path)"
            :title="tab.getFullPath()"
          >
            <div>
              <!-- 文件图标 -->
              <FileTypesIcon :ext="tab.props.path.ext"/>
              
              <!-- 文件名 -->
              <span class="tab-name" :class="{ preview: tab.props.preview }">{{ tab.getFileName() }}</span>
              <!-- 关闭按钮 -->
              <span  v-if="!tab.props.dirty" class="close-btn" @click.stop="$emit('close', tab.props.path)">×</span>
              <span  v-if="tab.props.dirty" class="close-btn" @click.stop="$emit('close', tab.props.path)">●</span>
            </div>
          </div>
        </div>
      </OverlayScrollbarsComponent>
    </div>
    <!-- 右键菜单 -->
    <div
      v-if="contextMenu.show"
      class="context-menu"
      :style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }"
    >
      <div v-if="contextMenu.targetPath != null">
        <div class="menu_item" @click="$emit('close', contextMenu.targetPath); closeContextMenu()">关闭<div>Ctrl+F4</div></div>
        <div class="menu_item" @click="$emit('closeOthers', contextMenu.targetPath); closeContextMenu()">关闭其他</div>
        <div class="menu_item" @click="$emit('closeAll'); closeContextMenu()">全部关闭<div>Ctrl+K W</div></div>
        <div class="menu_line"></div>
        <div class="menu_item" @click="funcScrollIntoView()">快速定位</div>
      </div>
      <div v-if="contextMenu.targetPath == null">
        <div class="menu_item" @click="$emit('create', new_file);">新建文本文件<div>Ctrl+N</div></div>
        <div class="menu_item" @click="$emit('open', test_file);">打开文件<div>Ctrl+P</div></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted, onUnmounted, nextTick, computed } from 'vue'

import  { FileNodeObj } from '@/types/fileNode'
import type { PathInfo } from '@/types/fileNode'

import FileTypesIcon from '@/components/icons/FileTypes.vue'

import { OverlayScrollbarsComponent } from 'overlayscrollbars-vue'
import type { OverlayScrollbars } from 'overlayscrollbars'

const scrollRef = ref<InstanceType<typeof OverlayScrollbarsComponent> | null>(null)
let osInstance: OverlayScrollbars | null = null
let viewport: HTMLElement | null = null

function handleWheel(e: WheelEvent) {
  if (e.shiftKey) return
  e.preventDefault()
  const delta = e.deltaY * 0.4
  viewport?.scrollBy({
    left: delta,
    behavior: 'auto'
  })
}

function onOsInit(instance: OverlayScrollbars) {
  osInstance = instance
  viewport = instance.elements().viewport
  viewport?.addEventListener('wheel', handleWheel, { passive: false })
}

onUnmounted(() => {
  viewport?.removeEventListener('wheel', handleWheel)
})
  

function PathInfoJoin(path: PathInfo) {
  return path.dir+'/'+path.name+'.'+path.ext;
}

const props = defineProps<{
  tabs: FileNodeObj[]
  activePath: PathInfo
}>()
const emit = defineEmits<{
  'update:activePath': [path: PathInfo]
  close: [path: PathInfo]
  closeOthers: [path: PathInfo]
  closeAll: []
  create: [tab: FileNodeObj]
  open: [tab: FileNodeObj]
}>()


const new_file = new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'Untitled',  ext: ''}, dirty: true, preview: false });
const test_file = new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'command',  ext: 'js'}, dirty: true, preview: false });

const scrollWrapRef = ref<HTMLDivElement | null>(null)
const tabListRef = ref<HTMLDivElement | null>(null)
const showScrollLeft = ref(false)
const showScrollRight = ref(false)

const contextMenu = ref<{
  show: boolean
  x: number
  y: number
  targetPath: PathInfo | null
}>({
  show: false,
  x: 0,
  y: 0,
  targetPath: null
})


// 判断Tab是否溢出，控制滚动箭头
function checkOverflow() {
  if (!scrollWrapRef.value || !tabListRef.value) return
  const wrap = scrollWrapRef.value
  const list = tabListRef.value
  showScrollLeft.value = wrap.scrollLeft > 5
  showScrollRight.value = wrap.scrollLeft + wrap.clientWidth < list.scrollWidth - 5
}

// 右键菜单
function openContextMenu(e: MouseEvent, path: PathInfo | null ) {
  contextMenu.value = {
    show: true,
    x: e.clientX,
    y: e.clientY,
    targetPath: path
  }
}
function closeContextMenu() {
  contextMenu.value.show = false
}


// 激活标签自动滚动到视野内
function funcScrollIntoView() {
  const activeDom = tabListRef.value?.querySelector<HTMLDivElement>('.tab-item.active')
  activeDom?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
  checkOverflow();
}

// 检测标签切换
watch(() => props.activePath, async () => {
  await nextTick()
  funcScrollIntoView();
})

let resizeObserver: ResizeObserver | null = null
onMounted(() => {
  checkOverflow()
  resizeObserver = new ResizeObserver(checkOverflow)
  if (scrollWrapRef.value) {
    resizeObserver.observe(scrollWrapRef.value)
  }
  scrollWrapRef.value?.addEventListener('scroll', checkOverflow)
  document.addEventListener('click', closeContextMenu)
})
onUnmounted(() => {
  resizeObserver?.disconnect()
  scrollWrapRef.value?.removeEventListener('scroll', checkOverflow)
  document.removeEventListener('click', closeContextMenu)
})
</script>

<style scoped>
.vscode-tabbar {
  display: flex;
  align-items: center;
  height: 35px;
  background: var(--color-bg-sidebar);
  /* background: var(--color-bg-editor); */
  user-select: none;
  position: relative;
}
.scroll-btn {
  width: 24px;
  height: 100%;
  border: none;
  background: var(--color-aux-btn-bg);
  color: var(--color-text-base);
  cursor: pointer;
  font-size: 16px;
}
.scroll-btn-left {
  position: absolute;
  left: 0;
  top: 0;
  /* z-index: 1; */
  border-radius: 0 10px 10px 0;
}
.scroll-btn-right {
  position: absolute;
  right: 0;
  top: 0;
  /* z-index: 1; */
  border-radius: 10px 0 0 10px;
}
.scroll-btn:hover {
  /* background: rgb(from var(--alpha-color) r g b / var(--alpha-hover)); */
  background: hsl(from var(--color-aux-btn-bg) h s calc(l + 128 * var(--alpha-hover)));
}

.tab-scroll-wrap {
  flex: 1;
  height: 100%;
  overflow: hidden;
  min-height: 0;
}
.tab-list {
  /* background-color: var(--color-bg-editor); */
  display: flex;
  height: 100%;
  padding: 5px 1px 0;
  flex-shrink: 0;
}
.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  /* padding: 5px 5px; */
  height: 100%;
  box-sizing: border-box;
  color: var(--color-text-muted);
  /* background-color: var(--color-bg-sidebar); */
  /* border-right: 1px solid var(--color-bg-editor); */
  cursor: pointer;
  position: relative;
  padding: 3px;
}
.tab-item.active {
  position: relative;
  background-color: var(--color-bg-editor);
  color: var(--color-text-white);
  border-radius: 10px 10px 0 0;
  border-top: 2px solid var(--color-focus);
}

.tab-item.active::before {
  content: '';
  width: 11px;
  height: 10px;
  display: block;
  position: absolute;
  left: -10px;
  bottom: 0px;
  clip-path: path('M 10.5,10 L 0,10 A 10,10 0 0 0 10,0 L 10.5,0 Z');
  background-color: var(--color-bg-editor);
}
.tab-item.active::after {
  content: '';
  width: 11px;
  height: 10px;
  display: block;
  position: absolute;
  right: -10px;
  bottom: 0px;
  clip-path: path('M 0.5,10 L 0.5,0 L 1,0 A 10,10 0 0 0 11,10 Z');
  background-color: var(--color-bg-editor);
}

.tab-item > div {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  height: 100%;
  box-sizing: border-box;
  color: var(--color-text-muted);
  background-color: var(--color-bg-sidebar);
  /* border-right: 1px solid var(--color-bg-editor); */
  border-radius: 8px;
  /* cursor: pointer; */
  position: relative;
}
.tab-item.active > div {
  background: var(--color-bg-editor);
  color: var(--color-text-white);
}
.tab-item:not(.active) > div:hover {
  background: rgb(from var(--alpha-color) r g b / var(--alpha-hover));
  color: var(--color-text-base);
}
.tab-name {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 13px;
}
.tab-name.preview {
  font-style: italic;
}
.close-btn {
  width: 16px;
  height: 16px;
  border-radius: 3px;
  text-align: center;
  font-size: 14px;
  line-height: 16px;
}
.close-btn:hover {
  background: rgb(from var(--alpha-color) r g b / var(--alpha-hover));
}
.context-menu {
  position: fixed;
  z-index: 999;
  background: var(--color-bg-sidebar);
  border: 1px solid var(--color-border);
  padding: 4px 0;
  border-radius: 10px;
  overflow: hidden;
}
.menu_item {
  margin: 0 4px;
  padding: 2px 16px;
  color: var(--color-text-base);
  font-size:13px;
  cursor: pointer;
  border-radius: 6px;

  display: flex;
  flex-direction: row;
}
.menu_item:hover {
  background: rgb(from var(--color-focus) r g b / var(--alpha-colorful));
}
.menu_item div{
  padding-left: 30px;
  margin-left: auto;
  color: var(--color-text-base);
}
.menu_line {
  height: 1px;
  margin-top: 4px;
  margin-bottom: 4px;
  background-color: var(--color-border);
}
.scroll-box {
  width: 100%;
  height: 100%;
  /* margin: 0 auto;
  overflow: auto; */
}
.scroll-box :deep(.os-scrollbar) {
  --os-size: 5px;
}
.scroll-box :deep(.os-scrollbar-horizontal) {
  --os-padding-perpendicular: 1px;
  top: 0px;
  bottom: auto;
}
</style>

