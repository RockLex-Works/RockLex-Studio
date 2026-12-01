import { ref, computed, watch, onMounted, onUnmounted } from 'vue';


import monacoEditor from '@/components/monacoEditor.vue'
import type { MonacoEditorExposed } from '@/components/monacoEditor.vue'
import * as monaco from 'monaco-editor'

import FileTree from '@/components/FileTree.vue'
import  { FileNodeObj } from '@/types/fileNode'
import type { PathInfo } from '@/types/fileNode'


export function useFileHub() {
    const monacoRef = ref<InstanceType<typeof monacoEditor> & MonacoEditorExposed | null>(null)

    const fileContentCache = new Map<string, FileCacheItem>()
    const activePathInfo = ref<PathInfo>({ dir: 'D:/vue_code_test', name: 'main',  ext: 'js'})
    const tabs = ref<FileNodeObj[]>([

    new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'main',  ext: 'js'}, dirty: false, preview: false }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'command',  ext: 'js'}, dirty: true, preview: false }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'player.animation_controllers',  ext: 'json'}, dirty: false, preview: false }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'manifest',  ext: 'json'}, dirty: false, preview: true }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'player.geo',  ext: 'json'}, dirty: false, preview: true }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'player.animation',  ext: 'json'}, dirty: false, preview: true }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'new_item',  ext: 'json'}, dirty: true, preview: false }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'zh_CN',  ext: 'lang'}, dirty: true, preview: false }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'player.entity',  ext: 'json'}, dirty: false, preview: false }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'player',  ext: 'json'}, dirty: true, preview: false }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'en_US',  ext: 'lang'}, dirty: false, preview: true }),
    //   new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'test',  ext: 'ts'}, dirty: false, preview: false }),
    ])

    // export { mountedEditor, saveFile, openFile, openTab }
    // export { handleCloseTab, handleCloseOthers, handleCloseAll, createTab }

    // ========= 文件内存缓存 =========
    interface FileCacheItem {
    originContent: string
    content: string
    preview: boolean
    }

    // 后缀映射monaco语言
    function extToLang(ext: string): string {
    const map: Record<string, string> = {
        ts: 'typescript',
        js: 'javascript',
        json: 'json',
        html: 'html',
        css: 'css',
        py: 'python'
    }
    return map[ext] ?? 'plaintext'
    }

    // 拼接唯一key
    function makeFilePath(path: PathInfo): string {
    return `${path.dir}/${path.name}.${path.ext}`
    }

    // 模拟初始化测试文件缓存（你真实项目这里替换为读取磁盘）
    function initMockCache() {
    for (const t of tabs.value) {
        const fp = makeFilePath(t.props.path);
        var text: string = '';
        if (t.props.path.ext == 'js') {
        text = `// ${fp}\n`+
        `const test = 2;\n`+
        `console.log(\`结果x2 = \${dsb(10) * 2}\`);\n`+
        `function dsb(fuck) {\n`+
        `    var num = fuck;\n`+
        `    for (var i = 0; i < 15; i++) {\n`+
        `        num--;\n`+
        `        console.log(num);\n`+
        `    }\n`+
        `    return num;\n`+
        `}\n`
        ;
        } else if (t.props.path.ext == 'ts') {
        text = `// ${fp}\n`+
        `const test: number = 2;\n`+
        `console.log(\`结果x2 = \${dsb(10) * 2}\`);\n`+
        `function dsb(fuck: number): number {\n`+
        `    var num: number = fuck;\n`+
        `    for (var i: number = 0; i < 15; i++) {\n`+
        `        num--;\n`+
        `        console.log(num);\n`+
        `    }\n`+
        `    return num;\n`+
        `}\n`
        ;
        } else if (t.props.path.ext == 'json') {
        text = `{\n`+
        `    "path": "${fp}",\n`+
        `    "string": "fuck",\n`+
        `    "bool": "true",\n`+
        `    "number": 114514,\n`+
        `    "list": [\n`+
        `        1,\n`+
        `        26,\n`+
        `        30\n`+
        `    ],\n`+
        `    "dict": {\n`+
        `        "bool": [ false, true ],\n`+
        `        "test": [\n`+
        `            { "lang": "zh_CN" },\n`+
        `            { "lang": "en_US" },\n`+
        `            "SB"\n`+
        `        ]\n`+
        `    }\n`+
        `}\n`
        ;
        } else if (t.props.path.ext == 'lang') {
        text = `lang\n`+
        `path = ${fp}\n`+
        `text = 这是 Rocklex Studio 的开发测试文本\n`+
        `pack.name = Microsoft VS code\n`
        ;
        }

        fileContentCache.set(fp, {
        originContent: text,
        content: text,
        preview: t.props.preview
        })
    }
    }


    const mountedEditor = (editor: monaco.editor.IStandaloneCodeEditor) => {
        // editor = ins; // 保存编辑器实例
        initMockCache(); // 初始化mock缓存
        // 如果默认有激活tab，直接加载
        if (activePathInfo.value) {
            loadTabToEditor();
        }

    // 监听编辑器文本变更
        editor.onDidChangeModelContent(() => {
            if (!activePathInfo.value || !editor) return;
            const fp = makeFilePath(activePathInfo.value);
            const cacheItem = fileContentCache.get(fp);
            if (!cacheItem) return;

            const newText = editor.getValue();
            cacheItem.content = newText;
            // 判断是否修改，更新tab的dirty
            const targetTab = tabs.value.find(t => t.props.path === activePathInfo.value);
            if (targetTab) {
                targetTab.props.dirty = cacheItem.originContent !== cacheItem.content;
            }
        })
    }

    /**
     * 从缓存读取内容，加载到monaco编辑器（切换标签调用）
     */
    function loadTabToEditor() {
    const fp = makeFilePath(activePathInfo.value)
    const cache = fileContentCache.get(fp)
    if (!cache || !monacoRef.value) return
    const lang = extToLang(activePathInfo.value.ext)
    monacoRef.value.loadFile(fp, cache.content, lang)
    }




    // 👉 watch 放在定义之后！监听激活tab切换，加载到编辑器
    watch(activePathInfo, () => {
        const path = activePathInfo.value
        const fp = makeFilePath(path)
        const cache = fileContentCache.get(fp)
      
        if (path.dir && path.name && cache && monacoRef.value) {
          const lang = extToLang(path.ext)
          monacoRef.value.loadFile(fp, cache.content, lang)
        } else {
          monacoRef.value?.clear()
        }
    })
    // watch(activePathInfo, () => {
    //     const fp = makeFilePath(activePathInfo.value)
    //     const cache = fileContentCache.get(fp)
    //     if (!cache || !monacoRef.value) return
    //     const lang = extToLang(activePathInfo.value.ext)
    //     monacoRef.value.loadFile(fp, cache.content, lang)
    // })


    // 关闭单个tab
    function handleCloseTab(path: PathInfo) {
        const idx = tabs.value.findIndex(t => t.props.path === path)
        if (idx === -1) return
        const fp = makeFilePath(path)
        // 销毁monaco model
        monacoRef.value?.disposeFileModel(fp)
        // 删除业务缓存
        fileContentCache.delete(fp)

        // tabs.value.splice(idx, 1)
        // if (activePathInfo.value === path) {
        //     activePathInfo.value = tabs.value[tabs.value.length <= idx ? 0 : idx]?.props.path || { dir: '', name: '',  ext: ''}
        // }

        // ✅ 在删除之前，先算好关闭之后要激活哪一个
        let nextActiveIndex: number
        if (tabs.value.length === 1) {
            // 只剩这一个，关完就空
            nextActiveIndex = -1
        } else if (idx === tabs.value.length - 1) {
            // 关掉最后一个 → 激活前一个
            nextActiveIndex = idx - 1
        } else {
            // 关掉中间的 → 激活当前位置（也就是原来下一个，删掉后自动顶上来）
            nextActiveIndex = idx
        }

        // ✅ 再删除
        tabs.value.splice(idx, 1)

        // ✅ 设置激活
        if (nextActiveIndex >= 0) {
            activePathInfo.value = tabs.value[nextActiveIndex]?.props.path || { dir: '', name: '',  ext: ''}
        } else {
            activePathInfo.value = { dir: '', name: '', ext: '' }
        }
    }

    // 关闭其他标签
    function handleCloseOthers(path: PathInfo) {
        tabs.value.forEach(t=>{
            if(t.props.path !== path){
            const fp = makeFilePath(t.props.path)
            monacoRef.value?.disposeFileModel(fp)
            fileContentCache.delete(fp)
            }
        })
        tabs.value = tabs.value.filter(t => t.props.path === path)
        activePathInfo.value = path
    }

    // 全部关闭
    function handleCloseAll() {
        tabs.value.forEach(t=>{
            const fp = makeFilePath(t.props.path)
            monacoRef.value?.disposeFileModel(fp)
            fileContentCache.delete(fp)
        })
        tabs.value = []
        activePathInfo.value = { dir: '', name: '',  ext: ''}
    }

    const new_file = new FileNodeObj({ path: { dir: 'D:/vue_code_test', name: 'Untitled',  ext: ''}, dirty: true, preview: false });
    // 新建一个tab
    function createTab(file: FileNodeObj) {
    const idx = tabs.value.findIndex(t => t.props.path === activePathInfo.value)
    let new_file= file.clone();
    var num = 0;
    while (true) {
        const exist = tabs.value.some(item => item.getFullPath() == new_file.getFullPath() )
        if (exist) {
            new_file.rename(`${file.props.path.name}-${++num}`);
        } else {
            tabs.value.splice(idx + 1, 0, new_file)
            const fp = makeFilePath(new_file.props.path)
            // 新建文件写入缓存
            fileContentCache.set(fp, {
                originContent: '',
                content: '',
                preview: new_file.props.preview
            })
            activePathInfo.value = new_file.props.path;
            return
        }
    }
    }

    // 打开一个tab
    function openTab(file: FileNodeObj) {
        const exist = tabs.value.some(item => item.getFullPath() == file.getFullPath() )
        if (exist) {
            activePathInfo.value = file.props.path;
            return
        }
        tabs.value.push(file)
        const fp = makeFilePath(file.props.path)
        if(!fileContentCache.has(fp)){
            fileContentCache.set(fp, {
            originContent: '',
            content: '',
            preview: file.props.preview
            })
        }
        activePathInfo.value = file.props.path
    }


    async function openFile() {
        const result = await window.fileAPI?.open()
        if (!result) return

        const newTab = new FileNodeObj({ path: { dir: result.filePath.dir, name: result.filePath.name,  ext: result.filePath.ext}, dirty: false, preview: false });
        
        const fp = makeFilePath(result.filePath)
        fileContentCache.set(fp, {
            originContent: result.content,
            content: result.content,
            preview: false
        })
        openTab(newTab)
    }

    async function saveFile() {
        const filePath = activePathInfo.value
        const fp = makeFilePath(filePath)
        const cache = fileContentCache.get(fp)
        if (!cache) return

        const result = await window.fileAPI?.save(cache.content, makeFilePath(filePath))
        if (!result) return
        console.log("fuck")
        console.log(result.filePath)
        console.log(cache.content)

        // 更新缓存
        cache.originContent = cache.content
        cache.preview = false

        // 更新tab状态
        const tab = tabs.value.find(t => t.getFullPath() === fp)
        if (tab) {
            tab.props.dirty = false
            tab.props.preview = false
        }
    }

    return {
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
    }
}
