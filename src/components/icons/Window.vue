<template>
    <svg class="file-icon" :style="{ width: width, height: height }">
        <use :href="`#window.${type}`" />
    </svg>
</template>

<script lang="ts" setup>
const props = defineProps<{
    type: string
    width: string
    height: string
}>()

</script>

<style scoped>
/* .file-icon {
} */
</style>
