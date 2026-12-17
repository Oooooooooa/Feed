import type { NotificationPanelSection } from './NotificationPanel'
import docsError from './notification-icons/avatar-docs-error.svg'
import progress from './notification-icons/progress-dolyami.svg'
import delivery from './notification-icons/avatar-delivery.svg'

const documentsError = {
  id: 'documents-error',
  caption: 'Обновление документов',
  title: 'Загрузите их заново — нашли ошибки',
  icon: docsError,
  tone: 'negative',
} as const

const dolyami = {
  id: 'dolyami',
  caption: 'Долями',
  title: 'Подключаем',
  icon: progress,
  fullSizeIcon: true,
}

const deliveryNotice = {
  id: 'delivery',
  caption: 'Доставка',
  title: 'Завтра, 11:00 — 11:30',
  icon: delivery,
}

export { documentsError, dolyami, deliveryNotice }

export const sidebarNotificationSections: NotificationPanelSection[] = [
  { title: 'События', cards: [documentsError, dolyami, deliveryNotice] },
]
