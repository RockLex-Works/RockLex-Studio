<template>
    <svg class="file-icon" :style="{ color: getIcon(ext).color, width: getSize(size), height: getSize(size) }">
        <use :href="`#file_types.${getIcon(ext).file_name}`" />
    </svg>
</template>

<script lang="ts" setup>
const props = defineProps<{
    ext?: string
    size?: number
}>()

const default_icon: { file_name: string, color: string } = {
    file_name: 'project',
    color: '#FFFFFF'
}
const icon_data: Record<string, { file_name: string, color: string }> = {
    'json': { file_name: 'json', color: '#FFF700' },
    'js': { file_name: 'javascript', color: '#FFF700' },
    'ts': { file_name: 'typescript', color: '#4682B4' }
}

function getIcon(ext: string | undefined) {
    if (!ext || !icon_data[ext]) return default_icon;
    return icon_data[ext];
}

function getSize(size: number | undefined) {
    return size ? size.toString() + 'px' : '16px';
}

</script>

<style scoped>
/* .file-icon {
} */
</style>
