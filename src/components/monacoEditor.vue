<template>
  <div ref="codeEditBox" class="codeEditBox"></div>
</template>

<script lang="ts">
import { defineComponent, onBeforeUnmount, onMounted, ref, watch, toRaw } from 'vue'
import { editorProps } from '@/composables/monacoEditorType'
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker'
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker'
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker'
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import * as monaco from 'monaco-editor'
import type { editor } from 'monaco-editor'
import { monacoModelManager } from '@/composables/monacoModelManager'

// ========== 全局一次性配置 ==========
// @ts-ignore
self.MonacoEnvironment = {
  getWorker(_: string, label: string) {
    if (label === 'json') return new jsonWorker()
    if (['css', 'scss', 'less'].includes(label)) return new cssWorker()
    if (['html', 'handlebars', 'razor'].includes(label)) return new htmlWorker()
    if (['typescript', 'javascript'].includes(label)) return new tsWorker()
    return new EditorWorker()
  },
}
monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
  noSemanticValidation: true,
  noSyntaxValidation: false,
})
monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
  target: monaco.languages.typescript.ScriptTarget.ES2020,
  allowNonTsExtensions: true,
})

export interface MonacoEditorExposed {
  loadFile: (fp: string, content: string, lang: string) => void
  disposeFileModel: (fp: string) => void
  getEditor: () => editor.IStandaloneCodeEditor | null
  clear: () => void
}

export default defineComponent({
  name: 'monacoEditor',
  props: editorProps,
  emits: ['update:modelValue', 'change', 'editor-mounted'],
  setup(props, { emit, expose }) {
    let editor: editor.IStandaloneCodeEditor | null = null
    const codeEditBox = ref<HTMLElement | null>(null)

    // 当前这个编辑器视图的缓存：
    // viewStateCache：路径 -> 视图状态（光标、滚动、折叠）【视图私有】
    const viewStateCache = new Map<string, editor.ICodeEditorViewState | null>()
    // uri字符串 → 业务filePath
    const uriToFilePath = new Map<string, string>()
    // trackFiles：记录本视图打开过哪些文件，卸载时统一release计数
    const trackFiles = new Set<string>()

    const init = () => {
      const dom = toRaw(codeEditBox.value)
      if (!dom) return
      editor = monaco.editor.create(dom, {
        ...props.options,
        model: null,
        language: props.language,
        theme: props.theme,
        automaticLayout: true,
      })
      editor.onDidChangeModelContent(() => {
        const value = editor!.getValue()
        emit('update:modelValue', value)
        emit('change', value)
      })
      emit('editor-mounted', editor)
    }

    /**
     * VSCode风格加载文件：共用model，各自保留视图状态
     */
    const loadFile = (filePath: string, content: string, lang: string) => {
      if (!editor) return
      const currentModel = editor.getModel()

      // 切换前保存当前文件视图状态
      if (currentModel) {
        const uriStr = currentModel.uri.toString()
        const currentFp = uriToFilePath.get(uriStr)
        if (currentFp) {
          viewStateCache.set(currentFp, editor.saveViewState())
        }
      }

      // 向全局管理器申请model（引用+1，存在复用）
      const model = monacoModelManager.acquire(filePath, content, lang)
      trackFiles.add(filePath)
      uriToFilePath.set(model.uri.toString(), filePath)

      editor.setModel(model)
      // 先把当前editor存到局部常量，闭包捕获
      const currentEditor = editor
      requestAnimationFrame(() => {
        if (!currentEditor) return
        const savedView = viewStateCache.get(filePath)
        if (savedView) {
          currentEditor.restoreViewState(savedView)
        }
        currentEditor.focus()
      })
    }

    /**
     * 关闭tab：释放本视图对这个文件的引用计数
     * 计数归零自动销毁model
     */
    const disposeFileModel = (filePath: string) => {
      monacoModelManager.release(filePath)
      trackFiles.delete(filePath)
      viewStateCache.delete(filePath)
    }

    const clear = () => {
      if (!editor) return
      editor.setModel(null)
    }

    expose({
      loadFile,
      disposeFileModel,
      getEditor: () => editor,
      clear
    })

    watch(
      () => props.modelValue,
      newValue => {
        if (!editor) return
        const activeModel = editor.getModel()
        if (!activeModel) {
          editor.setValue(newValue ?? '')
          return
        }
        const value = activeModel.getValue()
        if (newValue !== value) {
          activeModel.setValue(newValue)
        }
      }
    )
    watch(
      () => props.options,
      newValue => {
        editor?.updateOptions(newValue)
      },
      { deep: true }
    )
    watch(
      () => props.language,
      newValue => {
        const m = editor?.getModel()
        if (m) monaco.editor.setModelLanguage(m, newValue)
      }
    )

    onBeforeUnmount(() => {
      // 组件销毁：把本视图所有打开过的文件全部release引用
      for (const fp of trackFiles) {
        monacoModelManager.release(fp)
      }
      trackFiles.clear()
      viewStateCache.clear()
      editor?.dispose()
    })

    onMounted(() => {
      init()
    })

    return { codeEditBox }
  },
})
</script>

<style lang="scss" scoped>
.codeEditBox {
  width: v-bind(width);
  height: v-bind(height);
}
</style>
