import {createPortal} from 'react-dom'
import {SearchButton} from '../kit/components'
import {FeedSlot} from './HomeDashboard'
import './payments-workspace.css'

export function PaymentsWorkspace() {
  // Angular owns the navigation inside the widget. Keep its mount point intact.
  const widget = document.getElementById('feed-widget')!
  const toolbar = widget.querySelector<HTMLElement>('.kulich-payments-topbar')!

  function search() {
    widget.querySelector<HTMLButtonElement>('.payments-navigation-segmented button')?.click()
    requestAnimationFrame(() => {
      widget.closest('.kulich-payments')?.scrollTo(0, 0)
      widget.querySelector<HTMLInputElement>('.home-operation-search input')?.focus({preventScroll: true})
    })
  }

  return (
    <main className="kulich-payments" aria-label="Платежи"
      onScroll={event => {
        const scrolled = String(event.currentTarget.scrollTop > 0)
        if (widget.dataset.contentScrolled !== scrolled) widget.dataset.contentScrolled = scrolled
      }}>
      {createPortal(
        <SearchButton label="Открыть поиск" className="kulich-payments-search" onClick={search} />,
        toolbar,
      )}
      <FeedSlot payments />
    </main>
  )
}
