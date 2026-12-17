import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../kit/components'
import { asset } from '../paths'
import { formatRubles } from './accounts'
import { closedS01Deposits, depositDate, depositMaturityLabel, depositIncome, depositRate, featuredDepositId, s01DepositIncomeToDate, savingsTotal, type SavingsProduct } from './savings'
import { DepositDetails } from './DepositDetails'
import './savings-page.css'

const accountNumber = 'Счет № 40702.810.4.10002061145'
const filters = {
  sort: [['profit', 'По прибыли'], ['amount', 'По сумме'], ['name', 'По названию']],
  conditions: [['all', 'Условия'], ['withdraw', 'С выводом'], ['replenish', 'С пополнением']],
  status: [['open', 'Открытые'], ['closed', 'Закрытые'], ['all', 'Все статусы']],
  type: [['all', 'Все'], ['savings', 'Накопительные счета'], ['deposit', 'Депозиты'], ['overnight', 'Овернайт']],
}
const directorySort = [['newest', 'Сначала новые'], ['profit', 'По прибыли'], ['amount', 'По сумме'], ['name', 'По названию']]
const directoryCurrencies = [['all', 'Валюта'], ['rub', 'Рубли']]
const choices = [
  ['invest', 'Накопительный инвестсчет', 'До востребования, с выводом и пополнением'],
  ['overnight', 'Овернайт', 'Размещение свободных средств на ночь'],
  ['deposit', 'Рублевый депозит', 'Размещение средств на выбранный срок'],
] as const
const money = formatRubles
const wholeRubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
})
const svg = (name: string) => asset(`savings/${name}.svg`)

function SavingsIcon({ name }: { name: string }) {
  return name === 'invest'
    ? <span className="savings-invest-icon" style={{ maskImage: `url(${svg('invest-mask')})` }} aria-hidden="true" />
    : <img src={svg(name)} alt="" />
}

function SavingsSummaryCard({ amount, label, profit, icon, href, onDetails }: {
  amount: number
  label: string
  profit: number
  icon: 'deposit' | 'overnight'
  href?: string
  onDetails?: () => void
}) {
  const content = <>
    <span className="savings-product__avatar"><SavingsIcon name={icon} /></span>
    <span className="savings-product__copy">
      <strong>{wholeRubles.format(amount)}</strong>
      <span className="savings-summary-label">{label}</span>
    </span>
    <span className="savings-profit">+{wholeRubles.format(profit)}</span>
  </>

  return (
    <article className="savings-product savings-summary">
      {href
        ? <Link className="savings-product__row savings-summary-link" to={href}>{content}</Link>
        : <div className="savings-product__row">{content}</div>}
      <details className="savings-product-actions">
        <summary className="savings-more" aria-label={`Действия · ${label}`}><SavingsIcon name="more" /></summary>
        <div className="savings-product-menu">
          {href ? <Link to={href}>Открыть список депозитов</Link> : (
            <button type="button" onClick={(event) => {
              event.currentTarget.closest('details')!.open = false
              onDetails?.()
            }}>Условия продукта</button>
          )}
        </div>
      </details>
    </article>
  )
}

function SavingsFilter({ label, icon, options, value, onChange }: {
  label: string
  icon: string
  options: string[][]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="savings-filter">
      <span>{options.find(([id]) => id === value)?.[1]}</span>
      <SavingsIcon name={icon} />
      <select value={value} aria-label={label} onChange={(event) => onChange(event.target.value)}>
        {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  )
}

type Panel =
  | { type: 'choose' | 'open' | 'opened' | 'renewed' }
  | { type: 'info'; title: string; text: string }
  | { type: 'rename' | 'renew' | 'topUp'; product: SavingsProduct }
  | { type: 'deposit'; product: SavingsProduct; closed?: boolean }

export function SavingsPage({ products, onUpdate, onOpenDeposit, available, canOpenInvestmentAccount, showFutureYears, initialDeposit, depositsHref, isDepositDirectory, onDirectoryBack, detailId, onTopUpDeposit }: {
  products: SavingsProduct[]
  onUpdate: (product: SavingsProduct) => void
  onOpenDeposit: (amount: number, days: number) => void
  available: number
  canOpenInvestmentAccount: boolean
  showFutureYears: boolean
  initialDeposit?: string
  depositsHref?: string
  isDepositDirectory?: boolean
  onDirectoryBack?: () => void
  detailId?: string
  onTopUpDeposit: (product: SavingsProduct, amount: number) => void
}) {
  const isSummary = Boolean(depositsHref) && !isDepositDirectory
  const pageTitle = isDepositDirectory ? 'Депозиты' : 'Накопления и инвестиции'
  const totalLabel = isSummary ? 'Всего накоплений' : 'Ваши накопления'
  const incomeLabel = isSummary ? 'Доход за все время' : 'Вы заработали'
  const [sort, setSort] = useState(isDepositDirectory ? 'newest' : 'profit')
  const [currency, setCurrency] = useState('all')
  const [conditions, setConditions] = useState('all')
  const [status, setStatus] = useState('open')
  const [type, setType] = useState('all')
  const [view, setView] = useState('cards')
  const [rating, setRating] = useState('')
  const [panel, setPanel] = useState<Panel>(() => {
    const product = products.find(({ id }) => id === initialDeposit)
    return product ? { type: 'deposit', product } : { type: 'choose' }
  })
  const [name, setName] = useState('')
  const [days, setDays] = useState(90)
  const [amount, setAmount] = useState(100000)
  const initialProduct = useRef(products.find(({ id }) => id === initialDeposit))
  useEffect(() => {
    if (initialProduct.current) dialog.current?.showModal()
  }, [])
  const dialog = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const maturityLabel = (date: string) => depositMaturityLabel(date, showFutureYears)

  function show(next: Panel) {
    setPanel(next)
    if (next.type === 'topUp') setAmount(Math.min(10000, available))
    if (next.type === 'rename') setName(next.product.name)
    if (next.type === 'open' || next.type === 'renew') setDays(90)
    if (next.type === 'open') setAmount(Math.min(100000, available))
    if (!dialog.current?.open) dialog.current?.showModal()
  }

  const deposits = products.filter(({ type }) => type === 'deposit')
  const isClosedDirectory = isDepositDirectory && status === 'closed'
  const visibleProducts = isDepositDirectory ? (isClosedDirectory ? closedS01Deposits : deposits) : products
  const visible = visibleProducts.filter((product) =>
    (isDepositDirectory || status !== 'closed') && (type === 'all' || product.type === type) &&
    (currency === 'all' || product.type === 'deposit') &&
    (conditions === 'all' || (conditions === 'withdraw' ? product.withdraw : product.replenish)),
  ).sort((a, b) => {
    if (sort === 'newest') return 0
    if (sort === 'amount') return b.amount - a.amount
    if (sort === 'name') return a.name.localeCompare(b.name, 'ru')
    return b.profit - a.profit
  })

  const detail = detailId === featuredDepositId ? deposits.find(({ id }) => id === detailId) : undefined
  const title = panel.type === 'info' ? panel.title : panel.type === 'rename' ? 'Переименовать продукт'
    : panel.type === 'deposit' ? panel.product.name : {
      choose: isSummary ? 'Открыть продукт' : 'Выбрать продукт', open: 'Открыть рублевый депозит', renew: 'Продлить депозит', topUp: 'Пополнить депозит',
      opened: 'Депозит открыт', renewed: 'Депозит продлён',
    }[panel.type]
  const earned = products.filter(({ type }) => type !== 'deposit').reduce((total, product) => total + product.profit, 0)
  const overnight = products.find(({ type }) => type === 'overnight')
  const depositAmount = deposits.reduce((total, product) => total + product.amount, 0)
  const availableChoices = choices.filter(([id]) => id !== 'invest' || canOpenInvestmentAccount)
  const termOptions = [30, 90, 180].map((term) => <option key={term} value={term}>{term} дней</option>)

  const toolbar = !isSummary && (
    <div className="savings-toolbar">
      <div className="savings-filters">
        <SavingsFilter label="Сортировка" icon="sort" options={filters.sort} value={sort} onChange={setSort} />
        <SavingsFilter label="Условия" icon="chevron" options={filters.conditions} value={conditions} onChange={setConditions} />
        <SavingsFilter label="Статус" icon="chevron" options={filters.status} value={status} onChange={setStatus} />
        <SavingsFilter label="Тип продукта" icon="chevron" options={filters.type} value={type} onChange={setType} />
      </div>
      <div className="savings-views" role="group" aria-label="Вид списка">
        {[['cards', 'Карточки'], ['list', 'Список']].map(([id, label]) => (
          <button key={id} type="button" aria-label={label} aria-pressed={view === id}
            onClick={() => setView(id)}><SavingsIcon name={`${id}-view`} /></button>
        ))}
      </div>
    </div>
  )
  const productList = <>
    <div className="savings-products">
      {isSummary && <>
        <SavingsSummaryCard amount={depositAmount} label={`Депозиты • ${deposits.length} открытых`}
          profit={s01DepositIncomeToDate} icon="deposit" href={depositsHref} />
        {overnight && <SavingsSummaryCard amount={overnight.amount} label={overnight.name}
          profit={overnight.profit} icon="overnight"
          onDetails={() => show({ type: 'info', title: overnight.name, text: overnight.tags.join(' · ') })} />}
      </>}
      {!isSummary && visible.map((product) => (
        <article key={product.id} className={`savings-product${product.compact ? ' savings-product--compact-type' : ''}`}>
          <div className="savings-product__row">
            <span className="savings-product__avatar"><SavingsIcon name={isDepositDirectory ? 'directory-deposit' : product.icon} /></span>
            <div className="savings-product__copy">
              <strong>{isDepositDirectory ? wholeRubles.format(product.amount) : money(product.amount)}</strong>
              {isDepositDirectory && product.id === featuredDepositId ? (
                <Link className="savings-product-title deposit-detail-link" to={`${depositsHref}/${product.id}`}>
                  {product.name} • Ставка {product.term?.rate.toLocaleString('ru-RU')}%
                </Link>
              ) : product.term ? <button type="button" className="savings-product-title" onClick={() => show({ type: 'deposit', product, closed: isClosedDirectory })}>
                {product.name}{isDepositDirectory && ` • Ставка ${product.term.rate.toLocaleString('ru-RU')}%`}
              </button> : <p>{product.name}</p>}
            </div>
            {!isDepositDirectory && product.profit > 0 && <span className="savings-profit">+{money(product.profit)}</span>}
            <details className="savings-product-actions">
              <summary className="savings-more" aria-label="Действия с продуктом"><SavingsIcon name="more" /></summary>
              <div className="savings-product-menu">
                {!isClosedDirectory && <button type="button" onClick={(event) => {
                  event.currentTarget.closest('details')!.open = false
                  show({ type: 'rename', product })
                }}>Переименовать</button>}
                <button type="button" onClick={(event) => {
                  event.currentTarget.closest('details')!.open = false
                  show({ type: 'info', title: 'Реквизиты', text: product.depositAccount ? `Счет № ${product.depositAccount}` : accountNumber })
                }}>Реквизиты</button>
                <button type="button" onClick={(event) => {
                  event.currentTarget.closest('details')!.open = false
                  if (product.term) show({ type: 'deposit', product, closed: isClosedDirectory })
                  else show({ type: 'info', title: product.name, text: product.tags.join(' · ') || product.name })
                }}>Условия продукта</button>
                {!isClosedDirectory && product.term && product.amount > 0 && <button type="button" onClick={(event) => {
                  event.currentTarget.closest('details')!.open = false
                  show({ type: 'renew', product })
                }}>Продлить депозит</button>}
              </div>
            </details>
          </div>
          {(product.tags.length > 0 || product.term) && <div className="savings-tags">
            {product.term && <span>{isClosedDirectory ? 'Закрыт' : 'До'} {isDepositDirectory ? depositMaturityLabel(product.term.maturity, false) : maturityLabel(product.term.maturity)}</span>}
            {product.term?.renewed && <span>Продлён</span>}
            {product.tags.map((tag) => <span key={tag}>{tag}</span>)}
            {isDepositDirectory && product.depositAccount && <span>Счет № {product.depositAccount}</span>}
          </div>}
        </article>
      ))}
    </div>
    {!isSummary && visible.length === 0 && <p className="savings-empty">Нет продуктов с такими условиями</p>}
  </>

  return (
    <section className={`savings-page${isDepositDirectory ? ' deposit-directory' : ''}`} data-view={view} aria-label={pageTitle}>
      {detail && depositsHref ? (
        <DepositDetails product={detail} backHref={depositsHref}
          onRename={() => show({ type: 'rename', product: detail })}
          onTopUp={() => show({ type: 'topUp', product: detail })}
          onRequisites={() => show({ type: 'info', title: 'Реквизиты', text: `Счет № ${detail.depositAccount}` })}
          onRenew={() => show({ type: 'renew', product: detail })} />
      ) : <>
      {isDepositDirectory ? (
        <header className="deposit-directory__header">
          <button type="button" className="deposit-directory__back" onClick={onDirectoryBack}>
            <SavingsIcon name="directory-back" />Назад
          </button>
          <div className="deposit-directory__heading">
            <h1>{pageTitle}</h1>
            <div className="deposit-directory__actions">
              <div className="deposit-directory__statuses" role="group" aria-label="Статус депозитов">
                <button type="button" aria-pressed={status === 'open'} onClick={() => setStatus('open')}>
                  Открытые <span>{deposits.length}</span>
                </button>
                <button type="button" aria-pressed={status === 'closed'} onClick={() => setStatus('closed')}>
                  Закрытые <span>{closedS01Deposits.length}</span>
                </button>
              </div>
              <Button appearance="primary" size="xs" onClick={() => show({ type: 'open' })}>Открыть новый</Button>
            </div>
          </div>
        </header>
      ) : <header className="savings-page__header">
        <h1>{pageTitle}</h1>
        <button type="button" className="savings-primary" onClick={() => show({ type: 'choose' })}>
          {isSummary ? 'Открыть продукт' : 'Выбрать продукт'}
        </button>
      </header>}
      {!isDepositDirectory && <div className={`savings-stats${isSummary ? ' savings-stats--summary' : ''}`}>
        <div className="savings-stat">
          <div><strong>{savingsTotal(products)}</strong><p>{totalLabel}</p></div>
          <button type="button" className="savings-hint" aria-label="О сумме накоплений"
            onClick={() => show({ type: 'info', title: totalLabel, text: 'Собственные средства в накопительных продуктах, депозитах и овернайтах. Деньги на расчётных счетах и будущий доход по депозитам в сумму не входят. Возможность вывода зависит от условий продукта.' })}><SavingsIcon name="help" /></button>
        </div>
        <div className="savings-stat">
          <div><strong className="savings-positive">+{isSummary ? wholeRubles.format(s01DepositIncomeToDate + earned) : money(earned)}</strong><p>{incomeLabel}</p></div>
          <button type="button" className="savings-hint" aria-label="О заработанном доходе"
            title="Доход по накоплениям за всё время"><SavingsIcon name="help" /></button>
        </div>
        {!isSummary && <div className="savings-rating">
          <strong>Как вам <br />раздел?</strong>
          {[['bad', 'Не нравится'], ['neutral', 'Нейтрально'], ['good', 'Нравится']].map(([id, label]) => (
            <button key={id} type="button" aria-label={label} aria-pressed={rating === id}
              onClick={() => setRating(id)}><SavingsIcon name={`rating-${id}`} /></button>
          ))}
        </div>}
      </div>}
      {isDepositDirectory ? (
        <div className="deposit-directory__body">
          <div className="deposit-directory__list">
            <div className="savings-filters">
              <SavingsFilter label="Сортировка" icon="sort" options={directorySort} value={sort} onChange={setSort} />
              <SavingsFilter label="Валюта" icon="chevron" options={directoryCurrencies} value={currency} onChange={setCurrency} />
              <SavingsFilter label="Условия" icon="chevron" options={filters.conditions} value={conditions} onChange={setConditions} />
            </div>
            {productList}
          </div>
          <aside className="deposit-directory__summary" aria-label="Сводка по депозитам">
            <div><h2>На депозитах</h2><p>{money(depositAmount)}</p></div>
            <div><h2>Вы заработали</h2><p className="savings-positive">+{wholeRubles.format(s01DepositIncomeToDate)}</p></div>
          </aside>
        </div>
      ) : <>{toolbar}{productList}</>}
      {!isSummary && !isDepositDirectory && <p className="savings-feedback" role="status">{rating && 'Спасибо за оценку!'}</p>}
      </>}
      <dialog className="savings-dialog" ref={dialog} aria-labelledby={headingId}>
        <button type="button" className="savings-dialog__close" aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button>
        <h2 id={headingId}>{title}</h2>
        {panel.type === 'choose' && <div className="savings-product-choice">
          {availableChoices.map(([icon, title, text]) => (
            <button key={icon} type="button" onClick={() => show(icon === 'deposit' ? { type: 'open' } : { type: 'info', title, text })}>
              <span className="savings-product__avatar"><SavingsIcon name={icon} /></span>
              <span><strong>{title}</strong><small>{text}</small></span>
            </button>
          ))}
        </div>}
        {panel.type === 'info' && <p>{panel.text}</p>}
        {panel.type === 'rename' && <form method="dialog" onSubmit={() => {
          const updated = name.trim()
          if (updated) onUpdate({ ...panel.product, name: updated })
        }}>
          <label>Название продукта<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} /></label>
          <button className="savings-primary" type="submit" disabled={!name.trim()}>Сохранить</button>
        </form>}
        {panel.type === 'deposit' && panel.product.term && <>
          <dl className="scenario-facts">
            <dt>Сумма депозита</dt><dd>{money(panel.product.amount)}</dd>
            <dt>Ставка годовых</dt><dd>{panel.product.term.rate.toLocaleString('ru-RU')}%</dd>
            <dt>{panel.closed ? 'Дата закрытия' : 'Дата возврата'}</dt><dd>{maturityLabel(panel.product.term.maturity)}</dd>
            <dt>Доход до налога</dt><dd>{money(panel.product.profit)}</dd>
            <dt>{panel.closed ? 'Вернулось на счёт с доходом до налога' : 'Вернётся на счёт с доходом до налога'}</dt><dd>{money(panel.product.amount + panel.product.profit)}</dd>
          </dl>
          {!panel.closed && <p>Депозит закроется автоматически. Деньги поступят на расчётный счёт · {panel.product.term.account ?? '1145'}.</p>}
          <p>{panel.product.withdraw ? 'Условия продукта допускают досрочный вывод.' : 'Досрочный вывод недоступен.'}</p>
          {!panel.closed && panel.product.amount > 0 && <button className="savings-primary" type="button"
            onClick={() => show({ type: 'renew', product: panel.product })}>Продлить депозит</button>}
        </>}
        {panel.type === 'topUp' && <form method="dialog" onSubmit={() => {
          onTopUpDeposit(panel.product, amount)
        }}>
          <label>Сумма пополнения<input type="number" min={1} max={available} step="0.01" value={amount}
            onChange={(event) => setAmount(Number(event.target.value))} required /></label>
          <p>Счёт списания · 1145. Доступно {money(available)}.</p>
          <button type="submit" className="savings-primary" disabled={amount < 1 || amount > available}>Пополнить</button>
        </form>}
        {panel.type === 'open' && <form onSubmit={(event) => {
          event.preventDefault()
          if (amount < 1000 || amount > available) return
          onOpenDeposit(amount, days)
          setType('deposit')
          setConditions('all')
          setStatus('open')
          show({ type: 'opened' })
        }}>
          <label>Сумма депозита<input type="number" min={1000} max={available} step="0.01" value={amount}
            onChange={(event) => setAmount(Number(event.target.value))} required /></label>
          <label>Срок<select value={days} onChange={(event) => setDays(Number(event.target.value))}>{termOptions}</select></label>
          <p>Счёт списания · 1145. Доступно {money(available)}.</p>
          <p>Ставка {depositRate}% годовых. Доход до налога {money(depositIncome(amount, days, depositRate))}.</p>
          <button type="submit" className="savings-primary" disabled={amount < 1000 || amount > available}>Открыть депозит</button>
        </form>}
        {panel.type === 'renew' && panel.product.term && <form onSubmit={(event) => {
          event.preventDefault()
          const { product } = panel
          const term = product.term!
          onUpdate({ ...product, profit: product.profit + depositIncome(product.amount, days, term.rate),
            term: { ...term, maturity: depositDate(days, term.maturity), renewed: true } })
          show({ type: 'renewed' })
        }}>
          <label>На какой срок продлить<select value={days} onChange={(event) => setDays(Number(event.target.value))}>{termOptions}</select></label>
          <p>Новая дата возврата {maturityLabel(depositDate(days, panel.product.term.maturity))}</p>
          <button type="submit" className="savings-primary">Подтвердить продление</button>
        </form>}
        {panel.type === 'opened' && <p role="status">Демонстрационный депозит появился в списке накоплений.</p>}
        {panel.type === 'renewed' && <p role="status">Новый срок и сумма возврата уже обновлены в карточке.</p>}
      </dialog>
    </section>
  )
}
