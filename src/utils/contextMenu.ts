import { reactive } from 'vue'
// contextMenu.ts
export type ContextMenuItem = 
  | {
      type: 'item'
      label: string
      icon?: string
      disabled?: boolean
      onClick?: () => void
    }
  | {
      type: 'divider'
    }

interface MenuState {
  visible: boolean
  items: ContextMenuItem[]
  x: number
  y: number
}

export const menuState = reactive<MenuState>({
  visible: false,
  items: [],
  x: 0,
  y: 0
})

export function hideContextMenu() {
  menuState.visible = false
}

export function showContextMenu(option: { items: ContextMenuItem[], x: number, y: number }) {
  const { x, y, items } = option
  const menuWidth = 140
  const menuHeight = items.length * 32
  let posX = x
  let posY = y
  if (x + menuWidth > window.innerWidth) posX = x - menuWidth
  if (y + menuHeight > window.innerHeight) posY = y - menuHeight

  menuState.x = posX
  menuState.y = posY
  menuState.items = items
  menuState.visible = true
}
