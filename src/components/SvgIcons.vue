<template>
    <div class="svg-icon" v-if="src" :style="getfileIconStyle(src, color, width, height)"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
    src?: string
    width?: string
    height?: string
    color?: string
}>()

type CssStyle = {
    width?: string
    height?: string
    background?: string
    margin?: string
    mask: string
    WebkitMask: string
}

function getfileIconStyle(path: string, color: string | undefined, width: string | undefined, height: string | undefined) {
    const jsonSvg = new URL(path.replace("@", ".."), import.meta.url).href;
    var css: CssStyle = {
    background: 'currentColor',
    margin: 'auto',
    mask: `url(${jsonSvg}) no-repeat center`,
    WebkitMask: `url(${jsonSvg}) no-repeat center`,
  };
  if (width) {
    css.width = width;
  }
  if (height) {
    css.height = height;
  }
  if (color) {
    css.background = color;
  }
  return css;
}
</script>

<style>

</style>

