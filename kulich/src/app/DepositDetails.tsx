import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { asset } from '../paths'
import { Button } from '../kit/components'
import { formatRubles } from './accounts'
import { depositDateLabel, depositTermDays, featuredDepositMaturity, featuredDepositOpenedAt, type SavingsProduct } from './savings'

const shortDate = (date: string) => depositDateLabel(date, { day: 'numeric', month: 'long' })
const icon = (name: string) => asset(`savings/${name}.svg`)

export function DepositDetails({ product, backHref, onRename, onTopUp, onRequisites, onRenew }: {
  product: SavingsProduct
  backHref: string
  onRename: () => void
  onTopUp: () => void
  onRequisites: () => void
  onRenew: () => void
}) {
  const [settings, setSettings] = useState(false)
  const openDate = featuredDepositOpenedAt
  const rate = product.term?.rate.toLocaleString('ru-RU')
  const maturity = product.term?.maturity ?? featuredDepositMaturity
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Moscow' })
  const duration = depositTermDays(openDate, maturity)
  const elapsed = Math.min(duration, Math.max(0, depositTermDays(openDate, today)))
  const remaining = duration - elapsed
  const daysLabel = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(remaining)
  const operations = [
    ...(product.topUps ?? []).map((amount, index) => ({ id: index + 1, amount, isOpening: false })),
    { id: 0, amount: 500000, isOpening: true },
  ]
  const [rubles, fraction] = formatRubles(product.amount).split(',')
  const [incomeRubles, incomeFraction] = formatRubles(product.profit).split(',')

  return (
    <>
      <header className="deposit-detail__header">
        <Link className="deposit-detail__back" to={backHref}><img src={icon('detail-back')} alt="" />Назад</Link>
        <div className="deposit-detail__heading">
          <div>
            <h1>{product.name}</h1>
            <button type="button" aria-label="Переименовать депозит" onClick={onRename}>
              <img src={icon('detail-edit')} alt="" />
            </button>
          </div>
          <div className="deposit-detail__tabs" role="group" aria-label="Раздел депозита">
            <button type="button" aria-pressed={!settings} onClick={() => setSettings(false)}>Обзор</button>
            <button type="button" aria-pressed={settings} onClick={() => setSettings(true)}>Настройки</button>
          </div>
        </div>
      </header>
      {settings ? (
        <div className="deposit-detail__settings">
          <h2>Настройки</h2>
          <Button appearance="secondary" size="m" onClick={onRename}>Переименовать депозит</Button>
          <Button appearance="secondary" size="m" onClick={onRequisites}>Реквизиты</Button>
        </div>
      ) : <>
        <div className="deposit-detail__balance">
          <div className="deposit-detail__balance-value">
            <span className="deposit-detail__avatar"><img src={icon('detail-safe')} alt="" /></span>
            <div><p>Баланс</p><strong>{rubles}<span>,{fraction}</span></strong></div>
          </div>
          <div className="deposit-detail__progress">
            <div><strong>Осталось {daysLabel} из {duration}</strong><small>С {shortDate(openDate)} по {shortDate(maturity)}</small></div>
            <progress aria-label={`Дней прошло из ${duration}`} max={duration} value={elapsed} />
          </div>
          <div className="deposit-detail__actions">
            <Button size="m" onClick={onTopUp}>Пополнить</Button>
            <details className="savings-product-actions">
              <summary>Еще <img src={icon('chevron')} alt="" /></summary>
              <div className="savings-product-menu">
                <button type="button" onClick={onRequisites}>Реквизиты</button>
                <button type="button" onClick={onRenew}>Продлить депозит</button>
              </div>
            </details>
          </div>
          <div className="deposit-detail__metrics">
            <div><p>Ставка</p><strong>{rate}% годовых</strong></div>
            <div><p>Доход</p><strong>{incomeRubles}<span>,{incomeFraction}</span></strong></div>
          </div>
        </div>
        <section className="deposit-detail__operations" aria-labelledby="deposit-operations">
          <h2 id="deposit-operations">Операции</h2>
          {operations.map(({ id, amount, isOpening }, index) => (
            <Fragment key={id}>
              {isOpening ? <p>{shortDate(openDate)}</p> : index === 0 && <p>Сегодня</p>}
              <article className="deposit-detail__operation">
              <span className="deposit-detail__avatar"><img src={icon('detail-coin')} alt="" /></span>
              <div>
                <h3>Общество с ограниченной ответственностью “Трояна”</h3>
                <p>{isOpening ? 'Перечисление денежных средств на депозитный счет по договору № 7019173165. НДС не облагается' : 'Пополнение депозитного счета'}</p>
              </div>
              <div><p className="savings-positive">{formatRubles(amount)}</p><p>{isOpening ? shortDate(openDate) : 'Сегодня'}</p></div>
              </article>
            </Fragment>
          ))}
        </section>
      </>}
    </>
  )
}
