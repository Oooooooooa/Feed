import { Cell, useSidebarLeft } from '../kit/components'
import { SidebarBusinessSolutions } from './SidebarBusinessSolutions'
import type { MenuItem } from './menu'

type SidebarMenuProps = {
  items: MenuItem[]
  active: string
  onSelect: (id: string) => void
}

export function SidebarMenu({ items, active, onSelect }: SidebarMenuProps) {
  const sidebar = useSidebarLeft()
  const visibleItems = items.filter((item) => !item.hidden)
  const pinned = visibleItems.filter((item) => item.group === 'pinned')
  const favorites = visibleItems.filter((item) => item.group === 'favorite')

  const renderItem = (item: MenuItem) => (
    <span
      key={item.id}
      data-sidebar-menu-item={item.id}
      data-sidebar-menu-icon={item.icon}
      onPointerDown={(event) => {
        if (item.id === 'all') event.stopPropagation()
      }}
    >
      <Cell
        icon={item.icon}
        title={item.title}
        state={item.id === active ? 'selected' : 'normal'}
        chevron={item.chevron}
        onClick={() => {
          onSelect(item.id)
          sidebar?.collapseFlyout(item.id === 'all')
        }}
      />
    </span>
  )

  return (
    <>
      <div className="kit-nav-pinned">{pinned.map(renderItem)}</div>
      {favorites.length > 0 ? (
        <div className="kit-nav-favorites">{favorites.map(renderItem)}</div>
      ) : null}
      <SidebarBusinessSolutions onOpenLeasing={() => onSelect('leasing')} />
    </>
  )
}
