<template>
  <OverlayScrollbarsComponent
    ref="scrollRef"
    defer
    class="scroll-box"
    :options="{
      scrollbars: {
        autoHide: 'leave', // 滚动时才显示
        autoHideDelay: 0
      }
    }"
    @os-scroll="onScroll"
  >
    <div
      v-for="node in nodeList"
      class="tree-root"
      @contextmenu.prevent="onRightClick($event, node)"
    >
      <div 
        class="node-row"
        @click="handleClickNode(node)"
      >
        <span class="arrow" v-if="node.props.isDir">
          <OtherIcon type="down" width="11.5px" height="11.5px" v-if="expandedSet.has(node.getFullPath())"/>
          <OtherIcon type="right" width="11.5px" height="11.5px" v-if="!expandedSet.has(node.getFullPath())"/>
        </span>

        <span class="icon">
          {{ '◉' }}
        </span>
        <span class="name">{{ node.getFileName() }}</span>
      </div>

      <!-- 选中高亮 -->
      <div 
        v-if="node.getFullPath() === selectedPath" 
        class="active-bg"
      ></div>

      <!-- 递归调用自己 -->
      <div v-if="node.props.isDir && expandedSet.has(node.getFullPath())" class="children">
        <FileNode
          v-for="child in node.props.children"
          :key="child.getFullPath()"
          :node="child"
          :selected-path="selectedPath"
          :expanded-set="expandedSet"
          @select="handleTreeSelect"
          @mouse-right="onRightClick"
        /><!-- openContextMenu -->
      </div>
    </div>
  </OverlayScrollbarsComponent>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { FileNodeObj } from '@/types/fileNode.ts'

import FileNode from './FileNode.vue'

import OtherIcon from '@/components/icons/Other.vue'

import { OverlayScrollbarsComponent } from 'overlayscrollbars-vue'


const scrollRef = ref<InstanceType<typeof OverlayScrollbarsComponent> | null>(null)

function onScroll() {
  // 获取实例
  // const os = scrollRef.value?.osInstance()
  // console.log(os?.scroll())
}

const props = defineProps<{
  nodeList: FileNodeObj[]
  selectedPath: string
}>()

const emit = defineEmits<{
  'select': [node: FileNodeObj]
  'mouse-right': [node: FileNodeObj]
  openDir: []
  addDir: []
  open: [tab: FileNodeObj | null]
}>()

const expandedSet = ref<Set<string>>(new Set())

// 把API返回的原始属性传入FileNode构造函数
function toFileNode(rawNode: { isDir: boolean, path: { dir: string, name: string, ext: string }, children: FileNodeObj[] | null }): FileNodeObj {
  return new FileNodeObj({
    isDir: rawNode.isDir,
    path: rawNode.path,
    children: null
  })
}

async function expandNode(node: FileNodeObj) {
  if (!node.props.isDir) return
  if (node.props.children !== null) return
  const children = await window.fileAPI?.loadDirChildren(node.getFullPath())
  if (!children) return

  const treeNodeList = children.map(raw => toFileNode(raw))

  // 拷贝数组，避免直接修改原始响应式对象
  const sorted = [...treeNodeList].sort((a, b) => {
    // 文件夹优先
    if (a.props.isDir !== b.props.isDir) {
      return a.props.isDir ? -1 : 1
    }
    // VSCode风格自然排序
    return a.getFileName().localeCompare(b.getFileName(), undefined, { sensitivity: 'base', numeric: true })
  })
  node.props.children = sorted
}

async function handleClickNode(node: FileNodeObj) {
  if (node.props.isDir) {
    if (node.props.children === null) {
      await expandNode(node)
    }
    // TS逻辑内必须加 .value
    if (expandedSet.value.has(node.getFullPath())) {
      expandedSet.value.delete(node.getFullPath())
    } else {
      expandedSet.value.add(node.getFullPath())
    }
  } else {
    // 文件点击，向上抛出 select 事件
    emit('select', node)
  }
}

// 接收子组件往上冒泡的选中事件，继续向上传递
function handleTreeSelect(node: FileNodeObj) {
  emit('select', node)
}

import { showContextMenu, type ContextMenuItem } from '@/utils/contextMenu'
// 右键事件回调，e 是鼠标事件对象，必须写在参数里
const onRightClick = (e: MouseEvent, node: FileNodeObj | null ) => {
  e.preventDefault()
  e.stopPropagation()
  var open_item : ContextMenuItem =  { type: 'item', label: '打开', disabled: true }
  if (!node?.props.isDir) {
    open_item = { type: 'item', label: '打开',  onClick: () => emit('open', node) }
  }
  const menuItems: ContextMenuItem[] = [
    open_item,
    { type: 'divider' },
    { type: 'item', label: '添加新目录', onClick: () => emit('addDir') },
    { type: 'item', label: '打开新目录', onClick: () => emit('openDir') }
  ]
  showContextMenu({
    x: e.clientX,
    y: e.clientY,
    items: menuItems
  })
}

</script>

<style scoped>
.tree-root {
  position: relative;
  padding: 0 6px;
}
.node-row {
  display: flex;
  gap: 6px;
  cursor: pointer;
  padding: 3px 0;
  position: relative;
  z-index:2;
}
.children {
  margin-left: 5px;
  border-left: 1px solid var(--color-line);
}
.active-bg {
  position:absolute;
  left:0;right:0;top:0;bottom:0;
  background:rgb(from var(--color-focus) r g b / var(--alpha-colorful));
  z-index:1;
}
.name {
  white-space: nowrap; /* 禁止换行，全部挤一行 */
  overflow: hidden;    /* 超出容器直接隐藏 */
  text-overflow: ellipsis; /* 末尾显示 ... */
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
  color: var(--color-text-muted);
}

.arrow div {
  display: inline-block;
}

.scroll-box {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  overflow: auto;
}
</style>
