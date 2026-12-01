<template>
    <div class="main-content">
        <div style="height: 40px;">
        <TabBar
            :tabs="tabs"
            v-model:activePath="activePathInfo"
            @close="handleCloseTab"
            @closeOthers="handleCloseOthers"
            @closeAll="handleCloseAll"
            @create="createTab"
            @open="openTab"
        />
        </div>
        <div class="editor">
        <monacoEditor ref="monacoRef" width="100%" height="100%" @editor-mounted="mountedEditor" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';


import monacoEditor from '@/components/monacoEditor.vue'
import type { MonacoEditorExposed } from '@/components/monacoEditor.vue'
import * as monaco from 'monaco-editor'

import TabBar from'@/components/TabBar.vue'
import { TabItem } from '@/types/TabItem'
import type { TabPath } from '@/types/TabItem'

import { useFileHub } from '@/utils/file_hub'

import  { FileNodeObj } from '@/types/fileNode'
import type { PathInfo } from '@/types/fileNode'



const {
    fileContentCache,
    activePathInfo,
    tabs,
    monacoRef,
    mountedEditor,
    handleCloseTab,
    handleCloseOthers,
    handleCloseAll,
    createTab,
    openTab,
    openFile,
    saveFile
} = useFileHub()

// 拼接唯一key
function makeFilePath(path: PathInfo): string {
  return `${path.dir}/${path.name}.${path.ext}`
}

// 点击文件树的文件，打开Tab
async function handleTreeFileClick(node: FileNodeObj | null) {
  if (!node) return
  const fileRes = await window.fileAPI?.openByPath(node.getFullPath())
  if (!fileRes) return
  if (!(fileRes.filePath && fileRes.content !== undefined)) return

  const newTab = new FileNodeObj({
    path: node.props.path,
    dirty: false,
    preview: false
  })
  const fp = makeFilePath(fileRes.filePath)
  fileContentCache.set(fp, {
    originContent: fileRes.content,
    content: fileRes.content,
    preview: false
  })
  openTab(newTab)
}
defineExpose({
  handleTreeFileClick,
  activePathInfo,
  createTab,
  openTab,
  openFile,
  saveFile
})

</script>

<style>
.main-content {
  width:100%;
  height:100%;
  display:flex;
  flex-direction:column;
  padding:0px;
  min-height:0;
  background:var(--color-bg-editor);
}
.editor {
  flex:1;
  min-height:0;
}
</style>
