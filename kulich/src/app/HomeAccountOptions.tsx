import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { AccountNumber } from './AccountVisuals'
import { accountImage, type Account } from './accounts'

const actions = [
  { id: 'rename', label: 'Переименовать', icon: 'menu-pencil-exact.svg' },
  { id: 'details', label: 'Реквизиты', icon: 'menu-doc-exact.svg' },
  { id: 'hide', label: 'Скрыть', icon: 'menu-hide-exact.svg' },
  { id: 'access', label: 'Настроить доступ к счету', icon: 'menu-lock-exact.svg' },
] as const
type Action = typeof actions[number]

export function HomeAccountOptions({ account, onUpdate }: {
  account: Account
  onUpdate: (account: Account) => void
}) {
  const id = useId()
  const menu = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [action, setAction] = useState<Action>()
  const [name, setName] = useState('')

  function openMenu(button: HTMLButtonElement) {
    const popover = menu.current
    if (!popover) return
    if (popover.matches(':popover-open')) {
      popover.hidePopover()
      return
    }
    const rect = button.getBoundingClientRect()
    popover.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 260))}px`
    popover.showPopover()
    const height = popover.offsetHeight
    const top = rect.bottom + height + 12 > window.innerHeight ? rect.top - height - 4 : rect.bottom + 4
    popover.style.top = `${Math.max(8, top)}px`
  }

  function choose(next: Action) {
    menu.current?.hidePopover()
    if (next.id === 'hide') {
      onUpdate({ ...account, group: 'hidden' })
      return
    }
    setAction(next)
    setName(account.name)
    dialog.current?.showModal()
  }

  function handleMenuKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const step = event.key === 'ArrowDown' ? 1 : -1
    buttons[(index + buttons.length + step) % buttons.length]?.focus()
  }

  return (
    <>
      <button className="app-account-kebab" type="button" aria-label={`Опции: ${account.name}`}
        aria-haspopup="menu" aria-controls={id}
        onClick={(event) => openMenu(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown') return
          event.preventDefault()
          if (!menu.current?.matches(':popover-open')) openMenu(event.currentTarget)
          menu.current?.querySelector('button')?.focus()
        }}>
        <img src={accountImage('menu-more-horizontal.svg')} alt="" />
      </button>
      <div ref={menu} id={id} className="app-account-menu" popover="auto" role="menu" onKeyDown={handleMenuKeys}
        onToggle={(event) => {
          event.currentTarget.previousElementSibling?.setAttribute('aria-expanded',
            String(event.currentTarget.matches(':popover-open')))
        }}>
        {actions.map((item) => <button type="button" role="menuitem" key={item.id} onClick={() => choose(item)}>
          <img src={accountImage(item.icon)} alt="" /><span>{item.label}</span>
        </button>)}
      </div>
      <dialog ref={dialog} className="accounts-directory-dialog" aria-labelledby={`${id}-title`}>
        {action && <form method="dialog" onSubmit={(event) => {
          if ((event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'save' && name.trim()) {
            onUpdate({ ...account, name: name.trim() })
          }
        }}>
          <h2 id={`${id}-title`}>{action.label}</h2>
          {action.id === 'rename' && <input aria-label="Название счета" value={name} onChange={(event) => setName(event.target.value)} />}
          {action.id === 'details' && <><p>{account.name}</p><AccountNumber account={account} showFeedback /></>}
          {action.id === 'access' && <p>Настройка доступа доступна в банковском приложении.</p>}
          <footer>
            <button value="cancel">Закрыть</button>
            {action.id === 'rename' && <button value="save" disabled={!name.trim()}>Сохранить</button>}
          </footer>
        </form>}
      </dialog>
    </>
  )
}
