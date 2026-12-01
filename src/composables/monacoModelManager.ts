import * as monaco from 'monaco-editor'
import type { editor } from 'monaco-editor'

type FileUriStr = string

interface ModelEntry {
  model: editor.ITextModel
  refCount: number
}

/**
 * VSCode风格全局Model管理器
 * 同一个文件Uri全局唯一model，引用计数，计数为0自动dispose
 */
export const monacoModelManager = {
  store: new Map<FileUriStr, ModelEntry>(),

  getUri(filePath: string): monaco.Uri {
    return monaco.Uri.parse(`file://${filePath}`)
  },

  acquire(filePath: string, content: string, lang: string): editor.ITextModel {
    const uri = this.getUri(filePath)
    const uriStr = uri.toString()
    const entry = this.store.get(uriStr)

    if (entry) {
      // 已有model，引用+1，直接返回
      entry.refCount += 1
      return entry.model
    }
    // 不存在，新建
    const model = monaco.editor.createModel(content, lang, uri)
    this.store.set(uriStr, {
      model,
      refCount: 1
    })
    return model
  },

  release(filePath: string) {
    const uri = this.getUri(filePath)
    const uriStr = uri.toString()
    const entry = this.store.get(uriStr)
    if (!entry) return

    entry.refCount -= 1
    if (entry.refCount <= 0) {
      entry.model.dispose()
      this.store.delete(uriStr)
    }
  },

  // 仅查询，不增加引用
  peek(filePath: string): editor.ITextModel | undefined {
    const uri = this.getUri(filePath)
    const uriStr = uri.toString()
    return this.store.get(uriStr)?.model
  }
}
