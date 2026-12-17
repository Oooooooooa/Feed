import { useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { flushSync } from 'react-dom'
import { NotificationCard, animateNotificationReflow } from './NotificationCard'
import { NotificationPanel } from './NotificationPanel'
import { deliveryNotice, documentsError, dolyami, sidebarNotificationSections } from './sidebarNotifications'
import bellOutline from './notification-icons/bell-outline.svg'
import bellFilled from './notification-icons/bell-filled.svg'

type CompactCardProps = Pick<ComponentProps<typeof NotificationCard>, 'bell' | 'foldRequested' | 'onFold' | 'onDismiss'>

function DocumentsErrorNotification(props: CompactCardProps) {
  return (
    <NotificationCard
      caption={documentsError.caption}
      title={documentsError.title}
      protected="alert"
      accessory={<span className={`notification-avatar ${props.bell ? 'negative' : 'negative-strong'}`}><img className="svg-icon" src={documentsError.icon} alt="" /></span>}
      {...props}
    />
  )
}

export function SidebarRightCompactNotification() {
  const bell = useRef<HTMLButtonElement>(null)
  const [showCard, setShowCard] = useState(false)
  const [folded, setFolded] = useState(false)

  function toggle() {
    if (showCard) {
      setFolded(true)
    } else {
      setFolded(false)
      setShowCard(true)
    }
  }

  return (
    <div className="kit-sidebar-right-notification-entry">
      <button ref={bell} type="button" className="kit-sidebar-right-action kit-sidebar-right-bell"
        aria-label="Уведомления" aria-expanded={showCard && !folded} onClick={toggle}>
        <img src={bellOutline} alt="" />
        <img src={bellFilled} alt="" />
        {!showCard && <span className="kit-sidebar-right-badge" />}
      </button>
      {showCard && (
        <div className="kit-sidebar-right-notification-popover">
          <DocumentsErrorNotification bell={bell} foldRequested={folded}
            onFold={() => setFolded(true)} onDismiss={() => setShowCard(false)} />
        </div>
      )}
    </div>
  )
}

export function SidebarRightEvents() {
  const events = useRef<HTMLDivElement>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [showProgress, setShowProgress] = useState(true)
  const [showDelivery, setShowDelivery] = useState(true)

  const hiddenCount = Number(!showProgress) + Number(!showDelivery)

  function dismiss(hide: () => void) {
    const block = events.current
    if (!block) return

    const moving = Array.from(block.children)
    if (block.nextElementSibling) moving.push(block.nextElementSibling)
    animateNotificationReflow(moving, () => flushSync(hide))
  }

  return (
    <div className="kit-sidebar-right-events" ref={events}>
      <DocumentsErrorNotification />
      {showProgress && (
        <NotificationCard
          caption={dolyami.caption}
          title={dolyami.title}
          accessory={<img className="notification-progress" src={dolyami.icon} alt="" />}
          onDismiss={() => dismiss(() => setShowProgress(false))}
        />
      )}
      {showDelivery && (
        <NotificationCard
          caption={deliveryNotice.caption}
          title={deliveryNotice.title}
          accessory={<span className="notification-avatar neutral"><img className="svg-icon" src={deliveryNotice.icon} alt="" /></span>}
          onDismiss={() => dismiss(() => setShowDelivery(false))}
        />
      )}
      <button className="kit-sidebar-right-all-notifications" type="button" aria-haspopup="dialog"
        onClick={() => setPanelOpen(true)}>
        <span className="kit-sidebar-right-all-notifications-label">Все уведомления</span>
        {hiddenCount > 0 && <span className="kit-sidebar-right-notification-count">{hiddenCount}</span>}
      </button>
      <NotificationPanel open={panelOpen} onClose={() => setPanelOpen(false)} sections={sidebarNotificationSections} />
    </div>
  )
}
