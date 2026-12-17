import { asset } from '../paths'
import { Button, CardLarge } from '../kit/components'
import { creditApplications, preapprovedLimit } from './credits'

const limitFormat = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 })
const plural = new Intl.PluralRules('ru-RU')

function countLabel(count: number, one: string, few: string, many: string) {
  const category = plural.select(count)
  return `${count} ${category === 'one' ? one : category === 'few' ? few : many}`
}

export function HomeCreditWidget({ paymentCount, submittedCount, onOpen, onApply }: {
  paymentCount: number
  submittedCount: number
  onOpen: () => void
  onApply: () => void
}) {
  const applicationCount = creditApplications.length + submittedCount

  return (
    <CardLarge className="app-dashboard-credit-widget">
      <header className="app-accounts-header">
        <h2>Кредиты и гарантии</h2>
        <Button appearance="flat" size="m" className="app-accounts-header-link" aria-label="Все кредиты" onClick={onOpen}>Все</Button>
      </header>
      <div className="app-credit-widget-limit">
        <strong>{limitFormat.format(preapprovedLimit)} ₽</strong>
        <span>Одобрили для ваших целей</span>
      </div>
      <div className="app-credit-widget-actions">
        <button type="button" onClick={onApply}>
          Взять деньги
          <span className="app-credit-widget-icon" aria-hidden="true">
            <span style={{ maskImage: `url(${asset('home-dashboard/credit-widget-plus.svg')})` }} />
          </span>
        </button>
        <button type="button" onClick={onOpen}>
          У вас {countLabel(paymentCount, 'платёж', 'платежа', 'платежей')} и {countLabel(applicationCount, 'заявка', 'заявки', 'заявок')}
          <span className="app-credit-widget-icon" aria-hidden="true">
            <span style={{ maskImage: `url(${asset('home-dashboard/credit-widget-arrow.svg')})` }} />
          </span>
        </button>
      </div>
    </CardLarge>
  )
}
