<template>
    <div class="window-btns menu_click" v-if="systemPlatform == 'Windows'">
    <button class="window-btns-none" @click="minimize">
        <!-- &#xE921; -->
        <SvgIcons src="@/images/window/minimize.svg" width="10.5px" height="10.5px"/>
    </button>
    <button class="window-btns-none" @click="toggleMax">
        <div v-if="!winIsMax">
        <!-- &#xE922; -->
            <SvgIcons src="@/images/window/maximize.svg" width="10px" height="10px"/>
        </div>
        <div v-if="winIsMax">
        <!-- &#xE923; -->
        <SvgIcons src="@/images/window/restore.svg" width="10px" height="10px"/>
        </div>
    </button>
    <button class="window-btns-close" @click="close" id="close" style="">
        <!-- &#xE8BB; -->
        <SvgIcons src="@/images/window/close.svg" width="10px" height="10px"/>
    </button>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import SvgIcons from '@/components/SvgIcons.vue'

const systemPlatform = ref<string>("unknown");
const winIsMax = ref<boolean>(false);
let unbindState: (() => void) | undefined

onMounted(async () => {
  try {
    // 获取系统平台信息接口
    const p = await window.systemInfo?.getPlatform()
    if (p) systemPlatform.value = p;
    // 监听窗口事件接口
    unbindState = window.electronWindow?.onStateChange((state) => {
      console.log('窗口状态：', state.isMaximized)
      // 更新变量，切换图标
      winIsMax.value = state.isMaximized
    })
  } catch (err) {
  }
})

onUnmounted(() => {
  // 解绑，防止内存泄漏
  unbindState?.()
})


const minimize = async () => {
  await window.electronWindow?.minimize()
}
const toggleMax = async () => {
  await window.electronWindow?.toggleMaximize()
}
const close = async () => {
  await window.electronWindow?.close()
}

</script>

<style>

.window-btns {
  display: flex;
  height: 100%;
}
.window-btns button {
  width: 45px;
  height: 100%;
  border: none;
  background: transparent;
  color: var(--color-text-white);
  cursor: pointer;

  font-family: Segoe Fluent Icons;
  font-size: 10px;
}
.window-btns button:not(:hover) {
  transition: background 0.2s ease;
}
.window-btns button:hover {
  background: rgb(from var(--alpha-color) r g b / var(--alpha-hover));
  transition: background 0.2s ease 0.0s;
}
.window-btns button#close:hover {
  background: var(--window-close);
  transition: background 0.2s ease 0.0s;
}

</style>
