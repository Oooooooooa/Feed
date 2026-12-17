import { useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { animateNotificationReflow } from './NotificationCard'
import './notification-panel.css'

type PanelCard = {
  id: string
  caption: string
  title: string
  icon: string
  fullSizeIcon?: boolean
  tone?: 'action' | 'positive' | 'negative'
  action?: string
}

export type NotificationPanelSection = {
  title: string
  cards: PanelCard[]
}

type NotificationPanelProps = {
  open: boolean
  onClose: () => void
  sections: NotificationPanelSection[]
}

export function NotificationPanel({ open, onClose, sections }: NotificationPanelProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const headingId = useId()
  const [deleted, setDeleted] = useState<string[]>([])
  const [signed, setSigned] = useState<string[]>([])

  useEffect(() => {
    const element = dialog.current!
    if (open && !element.open) {
      element.showModal()
      heading.current?.focus({ preventScroll: true })
    }
    if (!open && element.open) element.close()
  }, [open])

  async function remove(id: string, card: HTMLElement) {
    if (card.dataset.deleting) return
    card.dataset.deleting = 'true'
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 220
    const exit = card.animate([
      { opacity: 1, transform: 'translateY(0) scale(1)' },
      { opacity: 0, transform: 'translateY(-6px) scale(.98)', filter: 'blur(4px)' },
    ], { duration, easing: 'cubic-bezier(.2, 0, 0, 1)', fill: 'forwards' })
    try {
      await exit.finished
    } catch {
      return
    }
    if (!card.isConnected) return
    const restoreFocus = card.contains(document.activeElement)
    const moving = Array.from(list.current?.querySelectorAll('h3, article') ?? [])
    animateNotificationReflow(moving.filter((item) => item !== card), () => {
      flushSync(() => setDeleted((current) => [...current, id]))
    })
    if (restoreFocus) closeButton.current?.focus()
  }

  const visible = sections.map((section) => ({
    ...section,
    cards: section.cards.filter(({ id }) => !deleted.includes(id)),
  })).filter(({ cards }) => cards.length > 0)

  return (
    <dialog ref={dialog} className="notification-panel" aria-labelledby={headingId}
      onClose={onClose} onClick={(event) => {
        if (event.target !== event.currentTarget) return
        const rect = event.currentTarget.getBoundingClientRect()
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) onClose()
      }}>
      <header className="notification-panel-header">
        <h2 ref={heading} id={headingId} tabIndex={-1}>Уведомления</h2>
        <button ref={closeButton} className="notification-panel-close" type="button" aria-label="Закрыть"
          onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="m4.7 4.7 10.6 10.6m0-10.6L4.7 15.3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <div className="notification-panel-scroll" ref={list}>
        {visible.length === 0 && <p className="notification-panel-empty">Пока нет уведомлений</p>}
        {visible.map(({ title, cards }) => (
          <section className="notification-panel-section" key={title}>
            <h3>{title}</h3>
            {cards.map((card) => (
              <article className="notification-panel-card" key={card.id}>
                <div>
                  <p className="notification-panel-caption">{card.caption}</p>
                  <p className="notification-panel-title">{card.title}</p>
                  {card.action && (
                    <button className="notification-panel-card-action" type="button"
                      disabled={signed.includes(card.id)} onClick={() => setSigned((current) => [...current, card.id])}>
                      {signed.includes(card.id) ? 'Подписано' : card.action}
                    </button>
                  )}
                </div>
                <img src={card.icon} className={card.fullSizeIcon ? 'is-full-size' : card.tone} alt="" />
                {!card.action && (
                  <button className="notification-panel-delete" type="button"
                    aria-label={`Удалить уведомление: ${card.caption}. ${card.title}`}
                    onClick={(event) => {
                      const article = event.currentTarget.closest('article')
                      if (article) void remove(card.id, article)
                    }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                      <path fill="currentColor" d="M8.022 9.437 12 13.415 13.415 12 9.436 8.023 13.459 4 12.044 2.586 8.022 6.608 3.999 2.586 2.585 4 6.608 8.023 2.587 12.043 4.001 13.457 8.022 9.437Z" />
                    </svg>
                    <span>Удалить</span>
                  </button>
                )}
              </article>
            ))}
          </section>
        ))}
      </div>
      <div className="notification-panel-bottom-fade" aria-hidden="true" />
    </dialog>
  )
}
