<template>
  <div class="tree-node" @contextmenu.stop.prevent="rightClick($event, node)">
    <div 
      class="node-row"
      @click="handleClickNode(node)"
    >
      <!-- <span class="arrow" v-if="node.props.isDir">
        {{ props.expandedSet.has(node.getFullPath()) ? '▼' : '▶' }}
      </span> -->
      <!-- <span v-else>&nbsp;&nbsp;</span> -->

      <span class="arrow">
        <div v-if="node.props.isDir" >
          <OtherIcon type="down" width="11.5px" height="11.5px" v-if="expandedSet.has(node.getFullPath())"/>
          <OtherIcon type="right" width="11.5px" height="11.5px" v-if="!expandedSet.has(node.getFullPath())"/>
        </div>
        <div v-else>
          <!-- <div :style="getfileIconStyle(node.props.path.ext, '11.5px')"></div> -->
           <FileTypesIcon :ext="node.props.path.ext"/>
        </div>
      </span>

      <span class="icon">
        <!-- {{ node.props.isDir ? '📁' : '📄' }} -->
        <!-- {{ node.props.isDir ? '' : '📄' }} -->
      </span>
      <span class="name">{{ node.getFileName() }}</span>
    </div>

    <!-- 选中高亮 -->
    <div 
      v-if="node.getFullPath() === selectedPath" 
      class="active-bg"
    ></div>

    <!-- 递归调用自己 -->
    <div v-if="node.props.isDir && props.expandedSet.has(node.getFullPath())" class="children">
      <FileNode
        v-for="child in node.props.children"
        :key="child.getFullPath()"
        :node="child"
        :selected-path="selectedPath"
        :expanded-set="expandedSet"
        @select="handleTreeSelect"
        @mouse-right="rightClick"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { FileNodeObj } from '@/types/fileNode.ts'


import FileTypesIcon from '@/components/icons/FileTypes.vue'
import OtherIcon from '@/components/icons/Other.vue'

const props = defineProps<{
  node: FileNodeObj
  selectedPath: string
  expandedSet: Set<string>
}>()

const emit = defineEmits(['select','mouse-right'])

// const expandedSet = ref<Set<string>>(new Set())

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
    if (props.expandedSet.has(node.getFullPath())) {
      props.expandedSet.delete(node.getFullPath())
    } else {
      props.expandedSet.add(node.getFullPath())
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

function rightClick(e: MouseEvent, node: FileNodeObj | null) {
  emit('mouse-right', e, node)
}
</script>

<style scoped>
.tree-node {
  position: relative;
  padding-left: 5px;
}
.node-row {
  display: flex;
  gap: 3px;
  cursor: pointer;
  /* padding: 3px 0; */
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
  background: rgb(from var(--color-focus) r g b / var(--alpha-colorful));
  z-index:1;
  border-radius: 4px;
}
.name {
  white-space: nowrap; /* 禁止换行，全部挤一行 */
  overflow: hidden;    /* 超出容器直接隐藏 */
  text-overflow: ellipsis; /* 末尾显示 ... */
}

.arrow div {
  display: flex;
  align-items: center;
  height: 100%;
}
</style>
