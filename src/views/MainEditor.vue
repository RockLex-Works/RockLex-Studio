<template>
  <div class="root" @click="clickMenu(false);">
    <!-- 顶部标题栏 -->
    <header data-tauri-drag-region @click="clickMenu($event);">
      <TopMenuBar
        @create-tab="createTab"
        @open-tab="openTab"
        @open-file="openFile"
        @save-file="saveFile"
      />
      <WindowBtn/>
    </header>

    <SplitPanel
      class="pane"
      orientation="horizontal"
      primary="start"
      size-unit="px"
      :size="200"
      :min-size="200"
      :collapse-threshold="100"
      collapsible
      divider-hit-area="6px"
    >
      <template #start>
        <div class="sidebar">
          <div class="file-explorer">
            <div><h4>资源管理器</h4></div>
            <div v-if="!projectRootTree.length"><button class="open-project-btn" @click="openProjectFolder">打开项目文件夹</button></div>
            <div v-if="projectRootTree.length" class="file-tree-wrap">
              <FileTree
                :nodeList="projectRootTree"
                :selected-path="makeFilePath(codeEditorRef?.activePathInfo)"
                @select="handleTreeFileClick"
                @mouse-right="rightClick"
                @open-dir="openProjectFolder"
                @add-dir="addProjectFolder"
                @open="handleTreeFileClick"
              />
            </div>
          </div>
        </div>
      </template>
      <template #divider>
        <div class="divider_height"></div>
      </template>
      <template #end>

        <SplitPanel
          class="pane"
          orientation="horizontal"
          primary="end"
          size-unit="px"
          :size="200"
          :min-size="200"
          :collapse-threshold="100"
          collapsible
          divider-hit-area="6px"
          style="height: 100%;"
        >
          <template #start>

            <SplitPanel
              class="pane"
              orientation="vertical"
              primary="end"
              size-unit="px"
              :size="100"
              :min-size="100"
              :collapse-threshold="50"
              collapsible
              divider-hit-area="6px"
              style="height: 100%;"
            >
              <template #start>
                <CodeEditor ref="codeEditorRef"/>
              </template>
              <template #divider>
                <div class="divider_width"></div>
              </template>
              <template #end>
                <div class="sidebar">
                  <h4>控制台</h4>
                  <div class="control-row">
                    <input v-model="input_text">
                    <button @click="dsb">{{ abc }}</button>
                    <span>{{ input_text }}</span>
                    <select v-model="language">
                      <option value="typescript">TypeScript</option>
                      <option value="javascript">JavaScript</option>
                      <option value="html">HTML</option>
                      <option value="css">CSS</option>
                      <option value="python">Python</option>
                      <option value="json">JSON</option>
                    </select>
                  </div>
                </div>
              </template>
            </SplitPanel>

          </template>
          <template #divider>
            <div class="divider_height"></div>
          </template>
          <template #end>
            <div class="sidebar">
              <h4>属性编辑器</h4>
              <!-- <monacoEditor ref="localMonacoRef" width="100%" height="100%" @editor-mounted="onEditorMounted" /> -->
            </div>
          </template>
        </SplitPanel>

      </template>
    </SplitPanel>

    <div class="status_bar">
      <label>状态栏</label>
    </div>

    <!-- <router-view /> -->
    <!-- 全局唯一右键菜单实例 -->
    <ContextMenu
      id="fuck"
      ref="menuRef"
      :visible="menuState.visible"
      :items="menuState.items"
      :x="menuState.x"
      :y="menuState.y"
      @close="hideContextMenu"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

import { SplitPanel } from '@directus/vue-split-panel'
import '@directus/vue-split-panel/index.css'

import CodeEditor from'@/components/sidebar/CodeEditor.vue'

import FileTree from '@/components/FileTree.vue'
import  { FileNodeObj } from '@/types/fileNode'
import type { PathInfo } from '@/types/fileNode'

import SvgIcons from '@/components/SvgIcons.vue'
import WindowBtn from '@/components/WindowBtn.vue'

import TopMenuBar from '@/components/TopMenuBar.vue'

import { useFileHub } from '@/utils/file_hub'


// 模板局部ref
// const localMonacoRef = ref<InstanceType<typeof monacoEditor> & MonacoEditorExposed | null>(null)

// function onEditorMounted(editor: monaco.editor.IStandaloneCodeEditor) {
//   // 把组件实例交给全局monacoRef
//   monacoRef.value = localMonacoRef.value
//   // 再执行原来mountedEditor回调（传入原生monaco编辑器）
//   mountedEditor(editor)
// }

// =============== menu 菜单 ===============

const codeEditorRef = ref<InstanceType<typeof CodeEditor> | null>(null)
// const activePathInfo = codeEditorRef.value?.activePathInfo


const menuContext = ref<{
  show: boolean
  id: string
  x: number
  y: number
}>({
  show: false,
  id: '',
  x: 0,
  y: 0,
})

function menuFiles(e: MouseEvent) {
  const el = e.target as HTMLElement;
  const rect = el.getBoundingClientRect();
  menuContext.value.id = el.id;
  menuContext.value.x = rect.left;
  menuContext.value.y = rect.bottom;
}

function clickMenu(e: MouseEvent | void | boolean) {
  if (typeof e === 'boolean') { // boolean
    menuContext.value.show = e;
  } else if (e === undefined) { // void → undefined
    menuContext.value.show = menuContext.value.show ? false : true;
  } else { // MouseEvent
    e.stopPropagation()
  }
}

// =======================================

const value = ref('let a = 234')
const language = ref('javascript')
const input_text = ref("");
const abc = ref("none");
async function dsb() {
  const platform = await window.systemInfo?.getPlatform();
  abc.value = platform ?? "undefined"
}


// ========= 文件内存缓存 =========

// 拼接唯一key
function makeFilePath(path: PathInfo | undefined): string {
  if (!path) {
    return ''
  }
  return `${path.dir}/${path.name}.${path.ext}`
}

// ========== 文件管理 ==========

const createTab = (file: FileNodeObj) => codeEditorRef.value?.createTab(file)
const openTab = (file: FileNodeObj) => codeEditorRef.value?.openTab(file)
const openFile = () => codeEditorRef.value?.openFile()
const saveFile = () => codeEditorRef.value?.saveFile()

// ========== 文件树状态 ==========
const projectRootTree = ref<FileNodeObj[]>([])

// 打开项目根文件夹
async function openProjectFolder() {
  const res = await window.fileAPI?.openDir()
  if (!res) return
  projectRootTree.value = [
    new FileNodeObj({
      path: { dir: res.filePath.dir, name: res.filePath.name, ext: ""},
      isDir: true,
      children: null
    })
  ]
}

async function addProjectFolder() {
  const res = await window.fileAPI?.openDir()
  if (!res) return
  projectRootTree.value.push(
    new FileNodeObj({
      path: { dir: res.filePath.dir, name: res.filePath.name, ext: ""},
      isDir: true,
      children: null
    })
  )
}

// 点击文件树的文件，打开Tab
const handleTreeFileClick = (node: FileNodeObj | null) => codeEditorRef.value?.handleTreeFileClick(node)

function rightClick(node: FileNodeObj) {
  console.log(node.getFullPath())
}


import ContextMenu from '@/components/ContextMenu.vue'
import { menuState, hideContextMenu } from '@/utils/contextMenu'

const menuRef = ref<InstanceType<typeof ContextMenu>>()

// 全局点击关闭菜单
function handleDocumentClick(e: MouseEvent) {
  const el = menuRef.value?.rootRef
  // 点击菜单内不关闭
  if (el && el.contains(e.target as Node)) {
    return
  }
  hideContextMenu()
}

// 全局右键：先关闭旧菜单
function handleDocumentContextMenu() {
  hideContextMenu()
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('contextmenu', handleDocumentContextMenu)
})
onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('contextmenu', handleDocumentContextMenu)
})

</script>

<style scoped>
* {
  margin:0;
  /* padding:0; */
  box-sizing: border-box;
}
.root {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-editor);
  overflow: hidden;
}
header {
  height: 35px;
  background: var(--color-bg-title-bar);
  color: var(--color-text-white);
  display: flex;
  align-items: center;
  flex-shrink: 0;
  justify-content: space-between;
  border-bottom: 2px solid var(--color-line);
  user-select: none;
  -webkit-app-region: drag;
}

.status_bar {
  height: 20px;
  background: var(--color-bg-status-bar);
  color: var(--color-text-base);
  padding: 0 20px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  justify-content: space-between;
  border-top: 2px solid var(--color-line);
}



.menu_list {
  /* gap: 5px; */
  display: flex;
  flex-direction: row; 
  flex-wrap: nowrap;
  justify-content: flex-start;
  align-items: center;
}

.menu_click {
  -webkit-app-region: no-drag;
}
.menu_button {
  border-radius: 5px;
  padding: 0 10px;
  font-size:13px;
  color: var(--color-text-base);
}

.menu_button:hover {
  background: rgb(from var(--alpha-color) r g b / var(--alpha-hover));
  color: var(--color-text-base);
}





.pane {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.sidebar {
  width: 100%;
  height: 100%;
  background: var(--color-bg-sidebar);
  color: var(--color-text-base);
  /* padding:8px; */
}

.control-row {
  flex-shrink:0;
  margin-bottom:8px;
  color:var(--color-text-base);
}
</style>
<!-- 全局覆盖分割线样式，去掉默认白色 -->
<style>

.divider_height {
  height: 100%;
  background-color: var(--color-line);
  box-shadow: 0 0 0 1px var(--color-line);
}
.divider_height:hover {
  box-shadow: 0 0 0 2px var(--color-focus);
  transition: box-shadow 0.2s ease 0.5s;
}
.divider_height:not(:hover) {
  transition: box-shadow 0.2s ease;
}
.divider_height:active {
  box-shadow: 0 0 0 2px var(--color-focus);
  transition: none 0.2s ease 0.5s;
}

.divider_width {
  width: 100%;
  background-color: var(--color-line);
  box-shadow: 0 0 0 1px var(--color-line);
}
.divider_width:hover {
  box-shadow: 0 0 0 2px var(--color-focus);
  transition: box-shadow 0.2s ease 0.5s;
}
.divider_width:not(:hover) {
  transition: box-shadow 0.2s ease;
}
.divider_width:active {
  box-shadow: 0 0 0 2px var(--color-focus);
  transition: none 0.2s ease 0.5s;
}

.file-explorer {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.file-explorer > div:not(.file-tree-wrap){
  margin: 8px;
  box-sizing:content-box;
}

.open-project-btn {
  width:100%;
  height: 30px;
  padding:4px 8px;
  margin-bottom:8px;
  background: var(--color-action-btn-bg);
  color:var(--color-text-base);
  border:1px solid var(--color-border);
  border-radius:4px;
  cursor:pointer;
}
.open-project-btn:hover {
  background:hsl(from var(--color-action-btn-bg) h s calc(l + 128 * var(--alpha-hover)));
}
.file-tree-wrap {
  flex: 1;
  overflow: auto;
  min-height:0
}

</style>

<style>
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-button{
  display:none;
}

</style>
