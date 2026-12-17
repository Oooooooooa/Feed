import { useId, useRef, useState } from 'react'
import { asset } from '../paths'
import { CellOperation } from '../kit/CellOperation'
import { AccountNumber } from './AccountVisuals'
import { accountCurrency, accountCurrencyBalances, accountNumber, blockedRubles, formatAccountAmount, formatRubles, type Account } from './accounts'
import { operationDateLabel, operationPeriodLabel, operationTotals, type OperationDay } from './operations'
import { OverdraftPanel } from './OverdraftPanel'
import './account-details.css'
import './overdraft.css'

const art = (name: string) => asset(`account-details/${name}.svg`)
const sections = ['Счёт', 'Овердрафт', 'Карты', 'Аналитика', 'Настройки']
const sectionTitles = ['Счёт', 'Овердрафт', 'Бизнес-карты', 'Операции', 'Настройки счета']
const operationTabs = ['Операции', 'В работе', 'Черновики']
const directions = ['Все', 'Списания', 'Поступления']

function AccountOperations({ account, operations }: { account: Account; operations: OperationDay[] }) {
  const [tab, setTab] = useState(0)
  const [flow, setFlow] = useState(0)
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState('')
  const [transfers, setTransfers] = useState(false)
  const search = query.trim().toLocaleLowerCase('ru')
  const results = tab === 0 ? operations
    .filter(({ date }) => !period || date === period)
    .map(({ date, cells }) => ({
      date,
      cells: cells.filter((cell) => {
        const incoming = cell.variant === 'income'
        if ((flow === 1 && incoming) || (flow === 2 && !incoming) || (transfers && cell.variant === 'card')) return false
        const text = [cell.title, cell.description, cell.amount + cell.amountSuffix, account.name, accountNumber(account)].join(' ')
        return text.toLocaleLowerCase('ru').includes(search)
      }),
    }))
    .filter(({ cells }) => cells.length > 0) : []

  return (
    <section className="account-detail-operations" aria-label="Операции по счёту">
      <nav className="account-detail-operation-tabs" aria-label="Разделы операций">
        {operationTabs.map((label, index) => (
          <button key={label} type="button" aria-pressed={index === tab} onClick={() => setTab(index)}>
            {label}
          </button>
        ))}
      </nav>
      <label className="account-detail-search">
        <img src={art('search')} alt="" />
        <input type="search" placeholder="Контрагент, назначение, счёт или сумма" aria-label="Поиск операций"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div className="account-detail-filters">
        <div role="group" aria-label="Направление операции">
          {directions.map((label, index) => (
            <button key={label} type="button" aria-pressed={flow === index} onClick={() => setFlow(index)}>{label}</button>
          ))}
        </div>
        <select aria-label="Период" value={period} onChange={(event) => setPeriod(event.target.value)}>
          <option value="">За всё время</option>
          {operations.map(({ date }) => <option key={date} value={date}>{operationDateLabel(date)}</option>)}
        </select>
        <select aria-label="Категория" value={transfers ? 'transfers' : ''} onChange={(event) => setTransfers(event.target.value === 'transfers')}>
          <option value="">Категория</option><option value="transfers">Переводы</option>
        </select>
      </div>
      <div className="account-detail-analytics">
        <div><small>Операции</small><p>{period ? operationDateLabel(period) : operationPeriodLabel(operations)}</p></div>
        <div>
          <small>Списания и поступления</small>
          {operationTotals(results, accountCurrency(account)).map(([currency, { expenses, income }]) => (
            <p key={currency}>
              {expenses > 0 && '−'}{formatAccountAmount(expenses / 100, currency)}
              <span>{income > 0 && '+'}{formatAccountAmount(income / 100, currency)}</span>
            </p>
          ))}
        </div>
      </div>
      <div className="account-detail-feed">
        {results.map(({ cells, date }) => (
          <div className="account-detail-day" key={date}>
            <p>{operationDateLabel(date)}</p>
            {cells.map((cell) => <CellOperation key={cell.title} {...cell} account={account.name} />)}
          </div>
        ))}
        <p className="account-detail-feed-end">{results.length ? 'Это все операции' : 'Операции не найдены'}</p>
      </div>
    </section>
  )
}

export function AccountDetails({ account, operations, onRename }: {
  account: Account
  operations: OperationDay[]
  onRename: (account: Account) => void
}) {
  const [section, setSection] = useState(0)
  const [panel, setPanel] = useState<'rename' | 'details' | 'topup'>('details')
  const dialog = useRef<HTMLDialogElement>(null)
  const tabs = useRef<HTMLElement>(null)
  const panelId = useId()
  const dialogId = useId()
  const pending = account.status === 'opening'
  const number = pending ? 'В процессе открытия' : accountNumber(account)
  const currency = accountCurrency(account)
  const available = accountCurrencyBalances([account], [account.suffix], 'available')[currency]
  const accountDays = pending ? [] : operations
    .map(({ date, cells }) => ({ date, cells: cells.filter(({ accountSuffix }) => accountSuffix === account.suffix) }))
    .filter(({ cells }) => cells.length > 0)
  const totals = operationTotals(accountDays, currency)
  const period = operationPeriodLabel(accountDays)

  function show(action: typeof panel) {
    setPanel(action)
    dialog.current?.showModal()
  }

  return (
    <section className="account-detail-new">
      <header className="account-detail-new__header">
        <div>
          <div className="account-detail-new__title">
            <h1>{account.name}</h1>
            <button type="button" aria-label="Переименовать счёт" onClick={() => show('rename')}><img src={art('edit-exact')} alt="" /></button>
          </div>
          <p className="account-detail-new__number">{number}</p>
        </div>
        <nav ref={tabs} role="tablist" aria-label="Разделы счёта">
          {sections.map((label, index) => (
            <button key={label} type="button" role="tab" id={`${panelId}-tab-${index}`} aria-controls={panelId}
              aria-selected={section === index} tabIndex={section === index ? 0 : -1} onClick={() => setSection(index)}
              onKeyDown={(event) => {
                const next = { ArrowLeft: (index + sections.length - 1) % sections.length, ArrowRight: (index + 1) % sections.length, Home: 0, End: sections.length - 1 }[event.key]
                if (next === undefined) return
                event.preventDefault()
                setSection(next)
                tabs.current?.querySelectorAll('button')[next]?.focus()
              }}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-tab-${section}`}>
        <div hidden={section !== 0}>
          <section className="account-detail-infopanel" aria-label="Баланс и операции по счёту">
            <div className="account-detail-available">
              <span className="account-detail-marker" aria-hidden="true">{currency === '₽' ? <img src={art('rub-exact')} alt="" /> : currency}</span>
              <div>
                <small>Доступно</small>
                <p className="account-detail-available__amount">{formatAccountAmount(available, currency)}</p>
                {account.status === 'blocked' && <small className="account-detail-blocked-amount">Заблокировано {formatRubles(blockedRubles)}</small>}
              </div>
              <img className="account-detail-help" src={art('help')} alt="Информация о балансе" title="Демонстрационный баланс счёта" />
            </div>
            <div className="account-detail-stats">
              <div>
                <small>Списано · {period}</small>
                {totals.map(([unit, { expenses }]) => <strong key={unit}>{formatAccountAmount(expenses / 100, unit)}</strong>)}
              </div>
              <div>
                <small>Поступило · {period}</small>
                {totals.map(([unit, { income }]) => <strong key={unit}>{formatAccountAmount(income / 100, unit)}</strong>)}
              </div>
            </div>
            <div className="account-detail-panel-actions">
              <button type="button" disabled>Создать <span>⌄</span></button>
              <button type="button" onClick={() => show('topup')}>Пополнить <span>⌄</span></button>
              <button type="button" onClick={() => show('details')}>Реквизиты</button>
            </div>
            <div className="account-detail-panel-cards">
              {account.cards && <div>
                <span className="account-detail-plastic">
                  <img src={art('card-background')} alt="" /><img src={art('card-logo')} alt="" />
                  <img src={art('mastercard')} alt="" />
                </span>
                <small>Карт: {account.cards}</small>
              </div>}
              <button type="button" aria-label="Добавить карту" onClick={() => setSection(2)}><img src={art('card-add')} alt="" /></button>
            </div>
          </section>
          <AccountOperations account={account} operations={accountDays} />
        </div>
        {section === 1 && account.overdraft && <OverdraftPanel overdraft={account.overdraft} />}
        {section !== 0 && !(section === 1 && account.overdraft) && <section className="account-detail-tab-panel">
          <h2>{sectionTitles[section]}</h2>
          {section === 1 && <p>{account.extra?.[1] === 'Овердрафт' ? `Доступный овердрафт · ${account.extra[0]}` : 'Овердрафт не подключён'}</p>}
          {section === 2 && <p>{account.cards ? `К счёту привязано карт: ${account.cards}` : 'К счёту пока не привязаны карты'}</p>}
          {section === 3 && <AccountOperations account={account} operations={accountDays} />}
          {section === 4 && <button type="button" onClick={() => show('rename')}>Переименовать счёт</button>}
        </section>}
      </div>
      <dialog ref={dialog} className="accounts-directory-dialog" aria-labelledby={dialogId}>
        <form method="dialog" onSubmit={(event) => {
          if ((event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') !== 'save') return
          const name = String(new FormData(event.currentTarget).get('name')).trim()
          if (name) onRename({ ...account, name })
        }}>
          <h2 id={dialogId}>{panel === 'rename' ? 'Переименовать счёт' : panel === 'topup' ? 'Пополнить счёт' : 'Реквизиты'}</h2>
          {panel === 'rename' ? <input key={account.name} name="name" aria-label="Название счёта" defaultValue={account.name} required maxLength={100} />
            : pending ? <p>{number}</p> : <AccountNumber account={account} showFeedback />}
          <footer>
            <button value="cancel" formNoValidate>Закрыть</button>
            {panel === 'rename' && <button value="save">Сохранить</button>}
          </footer>
        </form>
      </dialog>
    </section>
  )
}
