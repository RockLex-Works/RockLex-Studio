const iconModules = import.meta.glob<string>(
  [
    "@/assets/icons/file_types/*.svg",
    "@/assets/icons/window/*.svg",
    "@/assets/icons/other/*.svg"
  ],
  {
    eager: true,
    query: "?raw",
    import: "default"
  }
)

export function useIconSprite() {
  const symbols = Object.entries(iconModules).map(([spec, rawSvg]) => {
    const fileName = spec.split("/").pop()!
    const baseName = fileName.replace(".svg", "")

    let id: string
    // 专门给 file_types 文件夹：直接 icon-xxx
    if (spec.includes("/file_types/")) {
      id = `file_types.${baseName}`
    } else if (spec.includes("/window/")) {
      id = `window.${baseName}`
    } else if (spec.includes("/other/")) {
      id = `other.${baseName}`
    } else {
      // 其余文件夹，带上目录区分，防止重名覆盖
      // 例如 sidebar-close → icon-sidebar-close
      const dirMatch = spec.match(/icons\/([^/]+)\//)
      const dir = dirMatch?.[1] ?? "other"
      id = `icon.${dir}.${baseName}`
    }

    const symbol = rawSvg
        .trim()
        .replace(/<\?xml[^>]*\?>/, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<svg\s+([^>]*?)>/, (_, attrs) => `<symbol id="${id}" ${attrs}>`)
        .replace(/<\/svg>/, '</symbol>')
    return symbol
  })

  return {
    spriteHtml: `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden;">${symbols.join("")}</svg>`
  }
}