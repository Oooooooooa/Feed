import { useId, useState } from 'react'
import { Button } from '../kit/components'
import { asset } from '../paths'
import { formatRubles, overdraftAvailable, type Overdraft } from './accounts'

const paymentCount = 5
const billingDays = 30
const dayMs = 86400000
const moscowDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow', dateStyle: 'short' })
const paymentDate = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
})

function paymentSchedule({ debt, rate, daysUsed }: Overdraft, now: Date) {
  const today = Date.parse(moscowDate.format(now) + 'T00:00:00Z')
  const firstDue = new Date(today + Math.max(1, billingDays - daysUsed) * dayMs)
  const principal = Math.round(debt * 100)
  const installments = Math.floor(principal / paymentCount)
  let outstanding = principal
  let previousDate = today - daysUsed * dayMs

  return Array.from({ length: paymentCount }, (_, index) => {
    const monthStart = new Date(Date.UTC(firstDue.getUTCFullYear(), firstDue.getUTCMonth() + index, 1))
    const lastDay = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0)).getUTCDate()
    const due = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth(), Math.min(firstDue.getUTCDate(), lastDay)))
    const days = (due.getTime() - previousDate) / dayMs
    const interest = Math.round(outstanding * rate / 100 * days / 365)
    const repayment = index === paymentCount - 1 ? outstanding : installments
    outstanding -= repayment
    previousDate = due.getTime()
    return [paymentDate.format(due), (repayment + interest) / 100] as const
  })
}

const icon = (name: string) => asset(`overdraft/${name}.svg`)
const wholeRubles = (amount: number) => amount.toLocaleString('ru-RU', { maximumFractionDigits: 0 })

export function OverdraftPanel({ overdraft }: { overdraft: Overdraft }) {
  const [expanded, setExpanded] = useState(true)
  const schedule = useId()
  const payments = paymentSchedule(overdraft, new Date())

  function downloadSchedule() {
    const rows = ['Дата;Сумма', ...payments.map(([date, amount]) => `${date};${formatRubles(amount)}`)]
    const url = URL.createObjectURL(new Blob(['\ufeff', rows.join('\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'overdraft-payments.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <section className="overdraft-panel" aria-label="Овердрафт">
      <div className="overdraft-summary">
        <div className="overdraft-limit">
          <span className="overdraft-avatar overdraft-avatar--limit"><img src={icon('limit')} alt="" /></span>
          <div>
            <p>Доступный лимит</p>
            <div className="overdraft-limit__value">
              <strong>{wholeRubles(overdraftAvailable(overdraft))} <span>из {wholeRubles(overdraft.limit)} ₽</span></strong>
              <span className="overdraft-badge">Используется</span>
            </div>
          </div>
        </div>
        <div className="overdraft-debt">
          <p>Задолженность</p>
          <strong>{formatRubles(overdraft.debt)} <img src={icon('help')} alt="" title="Использованная часть лимита" /></strong>
        </div>
        <Button appearance="secondary" size="m" className="overdraft-statement" disabled>
          К выписке <img src={icon('chevron-down')} alt="" />
        </Button>
        <div className="overdraft-duration">
          <div className="overdraft-duration__track">
            <progress aria-label="Дней в овердрафте" value={overdraft.daysUsed} max={billingDays} />
            <span aria-hidden="true" />
          </div>
          <strong>{overdraft.daysUsed} дней в овердрафте</strong>
        </div>
      </div>

      <div className="overdraft-body">
        <section className="overdraft-schedule" aria-label="График платежей">
          <header>
            <div>
              <h2><button type="button" aria-expanded={expanded} aria-controls={schedule} onClick={() => setExpanded(!expanded)}>
                График платежей <img src={icon('chevron-right')} alt="" />
              </button></h2>
              <p>Осталось {payments.length} платежей</p>
            </div>
            <button type="button" className="overdraft-download" onClick={downloadSchedule}>
              <img src={icon('download')} alt="" />Скачать
            </button>
          </header>
          <ul id={schedule} hidden={!expanded}>
            {payments.map(([date, amount], index) => (
              <li key={date}>
                <span className={`overdraft-avatar${index === 0 ? ' overdraft-avatar--accent' : ''}`}>
                  <img src={icon(index === 0 ? 'payment-next' : 'payment')} alt="" />
                </span>
                <span>{date}</span>
                <span>{formatRubles(amount)}</span>
              </li>
            ))}
          </ul>
        </section>
        <aside className="overdraft-sidebar">
          <section className="overdraft-terms">
            <h2>Условия</h2>
            <div className="overdraft-aside-row">
              <span className="overdraft-avatar overdraft-avatar--accent"><img src={icon('rate')} width={18} height={18} alt="" /></span>
              <div><p>Годовая процентная ставка</p><span>{overdraft.rate}%</span></div>
            </div>
          </section>
        </aside>
      </div>
    </section>
  )
}
