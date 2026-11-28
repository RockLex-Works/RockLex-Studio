

const default_icon: { path: string, color: string } = {
  path: '../images/project.svg',
  color: '#FFFFFF'
}
const icon_data: Record<string, { path: string, color: string }> = {
  'json': { path: '../images/json.svg', color: '#FFF700' },
  'js': { path: '../images/javascript.svg', color: '#FFF700' },
  'ts': { path: '../images/typescript.svg', color: '#4682B4' }
}

export function getfileIconStyle(ext: string, size: string = '16px') {
  const icon = icon_data[ext]
  if (icon) {
    const jsonSvg = new URL(icon.path, import.meta.url).href
    return {
      width: size,
      height: size,
      background: icon.color,
      mask: `url(${jsonSvg}) no-repeat center`,
      WebkitMask: `url(${jsonSvg}) no-repeat center`,
    }
  }
  const jsonSvg = new URL(default_icon.path, import.meta.url).href
  return {
    width: size,
    height: size,
    background: default_icon.color,
    mask: `url(${jsonSvg}) no-repeat center`,
    WebkitMask: `url(${jsonSvg}) no-repeat center`,
  }
}