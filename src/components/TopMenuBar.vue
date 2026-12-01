<template>
      <div class="menu_left" >
        <img alt="Vue logo" class="logo" src="@/assets/logo.svg"/>
        <div class="menu_list">
          <div class="menu_button menu_click" @click="clickMenu();" @mouseenter="menuFiles($event);" id="file">文件</div>
          <div class="menu_button menu_click" @click="clickMenu();" @mouseenter="menuFiles($event);" id="edit">编辑</div>
          <div class="menu_button menu_click" @click="clickMenu();" @mouseenter="menuFiles($event);" id="selection">选择</div>
          <div class="menu_button menu_click" @click="clickMenu();" @mouseenter="menuFiles($event);" id="view">查看</div>
        </div>

        <div class="menu_context menu_click" v-if="menuContext.show" :style="{ left: menuContext.x + 'px', top: menuContext.y + 'px' }">
          <div v-if="menuContext.id == 'file'">
            <div class="menu_item" @click="clickMenu(false);createTab(new_file);">新建文本文件<div>Ctrl+N</div></div>
            <div class="menu_item">新建文件…<div>Ctrl+Alt+Windows+N</div></div>
            <div class="menu_line"></div>
            <div class="menu_item" @click="clickMenu(false);openFile();">打开文件…<div>Ctrl+O</div></div>
            <div class="menu_line"></div>
            <div class="menu_item" @click="clickMenu(false);saveFile();">保存<div>Ctrl+S</div></div>
            <div class="menu_item" @click="clickMenu(false);saveFile();">另存为…<div>Ctrl+Shift+S</div></div>
          </div>
          <div v-if="menuContext.id == 'edit'">
            <div class="menu_item">撤销</div>
            <div class="menu_item">恢复</div>
          </div>
          <div v-if="menuContext.id == 'selection'">
            <div class="menu_item">全选</div>
            <div class="menu_item">扩大选取</div>
          </div>
          <div v-if="menuContext.id == 'view'">
            <div class="menu_item">外观</div>
            <div class="menu_item">编辑器布局</div>
          </div>
        </div>
      </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

import  { FileNodeObj } from '@/types/fileNode'
import type { PathInfo } from '@/types/fileNode'

const emit = defineEmits<{
  createTab: [file: FileNodeObj]
  openTab: [file: FileNodeObj]
  openFile: []
  saveFile: []
}>()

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

const new_file = new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'Untitled',  ext: ''}, dirty: true, preview: false });

function createTab(file: FileNodeObj) {
  emit('createTab', file)
}
function openTab(file: FileNodeObj) {
  emit('openTab', file)
}

async function openFile() {
  console.log("emit openFile")
  emit('openFile')
}

async function saveFile() {
  emit('saveFile')
}

</script>

<style>

.logo {
  height: 70%;
  object-fit: contain;
}

.menu_left {
  height: 80%;
  display: flex;
  flex-direction: row; 
  align-items: center;
  padding: 0 10px;
  gap: 8px;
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

.menu_context {
  position: fixed;
  z-index: 999;
  background: var(--color-bg-sidebar);
  border: 2px solid var(--color-border);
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

.menu_line {
  height: 1px;
  margin-top: 4px;
  margin-bottom: 4px;
  background-color: var(--color-border);
}

</style>
