import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { menuItems } from './menu'
import { SidebarMenu } from './SidebarMenu'

export type AppNavState = {
  active: string
  onSelect: (id: string) => void
}

function currentPage() {
  return new URLSearchParams(window.location.search).get('page') === 'payments' ? 'payments' : 'home'
}

export function useAppNav(appRoot: string): AppNavState {
  const navigate = useNavigate()
  const [active, setActive] = useState(currentPage)
  useEffect(() => {
    const restore = () => {
      setActive(currentPage())
      void navigate(appRoot, { replace: true })
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [appRoot, navigate])

  return {
    active,
    onSelect(id) {
      const url = new URL(window.location.href)
      if (id === 'payments') url.searchParams.set('page', 'payments')
      else url.searchParams.delete('page')
      if (url.href !== window.location.href) window.history.pushState(null, '', url)
      setActive(id)
    },
  }
}

export function AppNav({ active, onSelect }: AppNavState) {
  return (
    <SidebarMenu
      items={menuItems}
      active={active}
      onSelect={onSelect}
    />
  )
}
