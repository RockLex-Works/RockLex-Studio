
export type PathInfo = { dir: string; name: string; ext: string }
type RawFileNodeProps = {
  isDir?: boolean
  children?: FileNodeObj[] | null
  path: PathInfo
  dirty?: boolean
  preview?: boolean
}

// 实例保存的props：所有字段一定存在，没有可选
export type FileNodeProps = {
  isDir: boolean
  children: FileNodeObj[] | null
  path: PathInfo
  dirty: boolean
  preview: boolean
}

export class FileNodeObj {
  public props: FileNodeProps

  constructor(
    rawProps: RawFileNodeProps
  ) {
    // 补默认值
    const initProps: Required<FileNodeProps> = {
      isDir: false,
      children: null,
      dirty: false,
      preview: false,
      ...rawProps,
    }
    // ===== 闭包私有，不属于实例 this！=====
    let _isNormalizing = false

    function normalizePath(p: typeof rawProps.path) {
      _isNormalizing = true
      p.dir = p.dir.trim().replace(/\\/g, '/').replace(/^[/]+|[/]+$/g, '')
      // p.dir = p.dir.replace(/\\/g, '/').replace(/^[/]+|[/]+$/g, '')
      p.name = p.name.trim().replace(/\\/g, '/').replace(/^[/]+|[/]+$/g, '')
      p.ext = p.ext.trim().replace(/\\/g, '/').replace(/^[/]+|[/]+$/g, '')
      _isNormalizing = false
    }

    const watchedPath = new Proxy(rawProps.path, {
      set(target, prop, newValue) {
        const ok = Reflect.set(target, prop, newValue)
        if (!_isNormalizing) {
          normalizePath(target)
        }
        return ok
      },
    })

    this.props = {
      ...initProps,
      path: watchedPath,
    }

    normalizePath(this.props.path)
  }

  getFullPath(): string {
    var dir = `${this.props.path.dir}/`
    if (this.props.path.dir == '@') {
      dir = ''
    }
    if (this.props.path.ext == '') {
      return `${dir}${this.props.path.name}`
    }
    return `${dir}${this.props.path.name}.${this.props.path.ext}`
  }

  getFileName(): string {
    if (this.props.path.ext == '') {
      return `${this.props.path.name}`
    }
    return `${this.props.path.name}.${this.props.path.ext}`
  }
  rename(new_name: string): void {
    this.props.path.name = new_name;
  }

  changeExt(new_ext: string): void {
    this.props.path.ext = new_ext;
  }

  changedir(new_dir: string): void {
    this.props.path.dir = new_dir;
  }

  clone(): FileNodeObj {
    return new FileNodeObj({
      isDir: this.props.isDir,
      children: this.props.children,
      path: { dir: this.props.path.dir, name: this.props.path.name, ext: this.props.path.ext },
      dirty: this.props.dirty,
      preview: this.props.preview
    });
  }
}

