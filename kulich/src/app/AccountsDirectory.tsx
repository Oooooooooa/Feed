import { useId, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { Link } from 'react-router-dom'
import { BalanceSettings } from './BalanceSettings'
import { AccountAvatar, AccountNumber, AccountThumbnail } from './AccountVisuals'
import { accountImage, accountNumber, balanceExplanation, type BalanceMode, type BalanceView, type Account, type AccountGroup } from './accounts'
import { useAccountDrag } from './useAccountDrag'
import { useCompactToolbar } from './useCompactToolbar'
import './accounts-directory.css'

const groups: { key: AccountGroup; label: string }[] = [
  { key: 'home', label: 'Счета на главной' },
  { key: 'other', label: 'Остальные счета' },
  { key: 'hidden', label: 'Скрытые' },
]
const sortOptions = [
  ['manual', 'Ручная сортировка'],
  ['date', 'По дате открытия'],
  ['amount', 'По сумме'],
]
const balanceOptions = [
  ['available', 'Доступный баланс'],
  ['statement', 'Баланс по выписке'],
]
type Action = 'rename' | 'details' | 'access' | 'open'

function Filter({ label, value, onChange, options, icon }: {
  label: string
  value: string
  onChange: (value: string) => void
  options: string[][]
  icon?: string
}) {
  return (
    <div className="accounts-directory-filter">
      {icon && <img src={accountImage(icon)} alt="" />}
      <span className="accounts-directory-filter-label">
        {options.map(([key, text]) => <span key={key} style={{ visibility: key === value ? 'visible' : 'hidden' }}>{text}</span>)}
      </span>
      <img src={accountImage('filter-chevron.svg')} alt="" />
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </div>
  )
}

export function AccountsDirectory({ accounts, accountHref, setAccounts, balance, hideBlockedAmount, hiddenExpanded, onHiddenExpandedChange, onCompactChange }: {
  accounts: Account[]
  accountHref: (suffix: string) => string
  setAccounts: Dispatch<SetStateAction<Account[]>>
  balance: BalanceView
  hideBlockedAmount: boolean
  hiddenExpanded: boolean
  onHiddenExpandedChange: (expanded: boolean) => void
  onCompactChange: (visible: boolean) => void
}) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('manual')
  const [opened, setOpened] = useState('')
  const [action, setAction] = useState<{ type: Action; account?: Account }>()
  const [name, setName] = useState('')
  const overviewAmount = useRef<HTMLDivElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const dialogTitle = useId()
  const hiddenRowsId = useId()
  const search = query.trim().toLocaleLowerCase('ru')
  const numberValue = (account: Account) => Number(account.amount.replace(/[^\d,.-]/g, '').replace(',', '.'))
  const matching = accounts.filter((account) => {
    const card = account.cards ? '4572' : ''
    return `${account.name} ${accountNumber(account)} ${account.suffix} ${account.amount} ${card}`.toLocaleLowerCase('ru').includes(search)
  })
  const visible = sort === 'amount' ? [...matching].sort((a, b) => numberValue(b) - numberValue(a)) : matching

  useCompactToolbar(overviewAmount, onCompactChange)

  function move(suffix: string, group: AccountGroup, before?: string) {
    if (suffix === before) return
    setAccounts((current) => {
      const item = current.find((account) => account.suffix === suffix)
      if (!item) return current
      const remaining = current.filter((account) => account.suffix !== suffix)
      const target = remaining.findIndex((account) => account.suffix === before)
      remaining.splice(target === -1 ? remaining.length : target, 0, { ...item, group })
      return remaining
    })
  }

  const startDrag = useAccountDrag((suffix, target) => {
    setSort('manual')
    move(suffix, target.group, target.before)
  })

  function openAction(type: Action, account?: Account) {
    setAction({ type, account })
    setName(account?.name ?? '')
    modal.current?.showModal()
  }

  function download() {
    const rows = ['Счёт;Номер;Сумма', ...accounts.map((account) =>
      `"${account.name.replaceAll('"', '""')}";${accountNumber(account)};${account.amount}`,
    )]
    const url = URL.createObjectURL(new Blob(['\ufeff', rows.join('\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'accounts.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function iconButton(label: string, icon: string, onClick: () => void) {
    return <button type="button" aria-label={label} title={label} onClick={onClick}><img src={accountImage(icon)} alt="" /></button>
  }

  function row(account: Account, siblings: Account[]) {
    const { group, status, suffix } = account
    return (
      <article className="accounts-directory-row" key={suffix} data-status={status} data-account-id={suffix}>
        <AccountAvatar account={account} />
        <div className="accounts-directory-main">
          <strong>{account.amount}</strong>
          <small><Link className="app-account-detail-link" to={accountHref(suffix)} state={{ from: 'accounts' }}>{account.name}</Link></small>
        </div>
        <div className="accounts-directory-number">
          {status === 'opening' ? <><span>В процессе открытия</span><small>Пришлём уведомление в чат и СМС</small></> : (
            <><AccountNumber account={account} /><small>{status === 'closed' ? 'Закрыт' : 'Открыт'} 24 октября 2026</small></>
          )}
        </div>
        <div className="accounts-directory-extra">
          {account.extra && !(hideBlockedAmount && status === 'blocked') && <><span className={status === 'blocked' ? 'is-negative' : undefined}>{account.extra[0]}</span><small>{account.extra[1]}</small></>}
        </div>
        <div className="accounts-directory-cards">{account.cards && <AccountThumbnail count={account.cards} />}</div>
        <div className="accounts-directory-actions">
          {iconButton('Переименовать', 'menu-pencil-exact.svg', () => openAction('rename', account))}
          {iconButton('Реквизиты', 'menu-doc-exact.svg', () => openAction('details', account))}
          {iconButton(group === 'hidden' ? 'Показать счёт' : 'Скрыть', group === 'hidden' ? 'eye-exact.svg' : 'menu-hide-exact.svg',
            () => move(suffix, group === 'hidden' ? 'other' : 'hidden'))}
          {iconButton('Настроить доступ', 'menu-lock-exact.svg', () => openAction('access', account))}
        </div>
        {group !== 'hidden' && <button type="button" className="accounts-directory-drag"
          aria-label={`Переместить: ${account.name}`}
          onPointerDown={(event) => startDrag(event, suffix)}
          onKeyDown={(event) => {
            const index = siblings.indexOf(account)
            switch (event.key) {
              case 'ArrowLeft':
              case 'ArrowRight':
                event.preventDefault()
                move(suffix, group === 'home' ? 'other' : 'home')
                break
              case 'ArrowUp':
                event.preventDefault()
                if (index > 0) move(suffix, group, siblings[index - 1].suffix)
                break
              case 'ArrowDown':
                event.preventDefault()
                if (index < siblings.length - 1) move(suffix, group, siblings[index + 2]?.suffix)
                break
            }
          }}><img src={accountImage('drag.svg')} alt="" /></button>}
      </article>
    )
  }

  function groupSection(group: typeof groups[number]) {
    const entries = visible.filter((account) => account.group === group.key)
    return (
      <section className="accounts-directory-group" key={group.key}>
        <header>
          <h2>{group.label}</h2>
          {group.key === 'hidden' && <button type="button" aria-expanded={hiddenExpanded} aria-controls={hiddenRowsId}
            onClick={() => onHiddenExpandedChange(!hiddenExpanded)}>{hiddenExpanded ? 'Скрыть' : 'Показать'}</button>}
        </header>
        <div id={group.key === 'hidden' ? hiddenRowsId : undefined} className="accounts-directory-rows" data-drop-group={group.key !== 'hidden' ? group.key : undefined} hidden={group.key === 'hidden' && !hiddenExpanded}>
          {entries.length ? entries.map((account) => row(account, entries)) :
            <p className="accounts-directory-empty">{search ? 'Счета не найдены' : group.key === 'hidden' ? 'Нет скрытых счетов' : 'Перетащите сюда счёт'}</p>}
        </div>
      </section>
    )
  }

  return (
    <section className="accounts-directory" aria-label="Все счета">
      <div className="accounts-overview">
        <h1>На счетах</h1>
        <div ref={overviewAmount} className="accounts-overview-amount">
          <strong title={balanceExplanation[balance.mode]}>{balance.amount}</strong>
          <BalanceSettings accounts={accounts.filter(({ group }) => group !== 'hidden')} mode={balance.mode} selected={balance.selected} onChange={balance.onSelectionChange} />
        </div>
        <p>Баланс актуален на {balance.updated}</p>
        {opened && <p role="status">{opened}</p>}
        <div className="accounts-overview-actions">
          <button type="button" onClick={download}><img src={accountImage('download.svg')} alt="" />Скачать все счета</button>
          <button type="button" className="accounts-overview-open" onClick={() => openAction('open')}>Открыть счёт</button>
        </div>
      </div>
      <div className="accounts-directory-filters">
        <label><img src={accountImage('filter-search.svg')} alt="" />
          <input type="search" aria-label="Найти счёт" placeholder="Название, номер счета, номер карты"
            value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <Filter label="Порядок счетов" options={sortOptions} value={sort} onChange={setSort} icon="manual-sort.svg" />
        <Filter label="Баланс счетов" options={balanceOptions} value={balance.mode} onChange={(mode) => balance.onModeChange(mode as BalanceMode)} />
      </div>
      <div className="accounts-directory-list">{groups.slice(0, 2).map(groupSection)}</div>
      <div className="accounts-directory-hidden">{groupSection(groups[2])}</div>
      <dialog ref={modal} className="accounts-directory-dialog" aria-labelledby={dialogTitle}>
        {action && <form method="dialog" onSubmit={(event) => {
          const value = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
          if (value === 'open') {
            setAccounts((current) => {
              const next = Math.max(...current.map(({ suffix }) => Number(suffix))) + 1
              return [...current, { name: 'Рублевый счет', suffix: String(next).padStart(4, '0'), amount: '0,00 ₽',
                icon: 'avatar-rub.svg', group: 'other', status: 'opening' }]
            })
            setOpened('Заявка на открытие счёта создана. Новый счёт в процессе открытия.')
          }
          if (value === 'save' && name.trim()) {
            setAccounts((current) => current.map((account) =>
              account.suffix === action.account?.suffix ? { ...account, name: name.trim() } : account))
          }
        }}>
          <h2 id={dialogTitle}>{{
            rename: 'Переименовать счёт', details: 'Реквизиты', access: 'Доступ к счёту',
            open: 'Открыть счёт',
          }[action.type]}</h2>
          {action.type === 'rename' && <input aria-label="Название счета" value={name} onChange={(event) => setName(event.target.value)} />}
          {action.type === 'details' && action.account && <><p>{action.account.name}</p><AccountNumber account={action.account} showFeedback /></>}
          {action.type === 'access' && <p>Настройка доступа доступна в банковском приложении.</p>}
          {action.type === 'open' && <p>Расчётный счёт в рублях для вашей компании. После подтверждения он появится в списке со статусом «В процессе открытия».</p>}
          <footer>
            <button value="cancel">Закрыть</button>
            {action.type === 'open' && <button value="open">Открыть расчётный счёт</button>}
            {action.type === 'rename' && <button value="save" disabled={!name.trim()}>Сохранить</button>}
          </footer>
        </form>}
      </dialog>
    </section>
  )
}
