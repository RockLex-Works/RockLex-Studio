<!-- App.vue -->
<template>
  <div v-html="spriteHtml"></div>
  <MainEditor />
</template>
<script setup lang="ts">
import MainEditor from '@/views/MainEditor.vue'
import { useIconSprite } from "@/utils/useIconSprite"
const { spriteHtml } = useIconSprite()
</script>