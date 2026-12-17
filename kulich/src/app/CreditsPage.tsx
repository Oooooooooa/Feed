import { Fragment, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { asset } from '../paths'
import { formatRubles } from './accounts'
import { depositDateLabel } from './savings'
import type { FinancingRequest, FinancingSubmission } from './FinancingApplication'
import { useColumnScroll } from './useColumnScroll'
import { creditApplications, creditOfferGroups, type ActiveCredit, type CreditOffer } from './credits'
import './credits-page.css'

const faqs = [
  ['Как улучшить условия', 'Условия зависят от оборотов компании и истории погашения. Обсудить индивидуальное предложение можно с менеджером.'],
  ['Как улучшить условия по кредиту', 'Доступные условия можно посмотреть в предложении банка. Изменения оформляются после согласования с менеджером.'],
  ['Как работает кредитный лимит', 'Доступный кредитный лимит отображается на странице кредита. Использованная сумма и погашения учитываются отдельно.'],
]
const details = [
  ['Документы', 'Здесь можно посмотреть документы по кредиту. В прототипе документы не загружены.'],
  ['Залоги', 'Сведения об обеспечении содержатся в документах по кредиту.'],
  ['Дополнительная информация', 'Подробные условия доступны в документах по кредиту и у вашего менеджера.'],
]

type Panel = { title: string; content: ReactNode }

function CreditImage({ name, className, lazy }: { name: string; className?: string; lazy?: boolean }) {
  return <img className={className} src={asset(`credits/${name}`)} alt="" loading={lazy ? 'lazy' : undefined} />
}

function CreditAvatar({ name, blue }: { name: string; blue?: boolean }) {
  return <span className={blue ? 'credits-avatar credits-avatar--blue' : 'credits-avatar'}><CreditImage name={name} /></span>
}

function CreditCard({ title, className, action, children }: {
  title: string
  className: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <article className={`credits-card ${className}`}>
      <header className="credits-card__header"><h2>{title}</h2>{action}</header>
      {children}
    </article>
  )
}

function CreditCopy({ title, subtitle }: { title: string; subtitle: string }) {
  return <span className="credits-row__copy"><strong>{title}</strong><small>{subtitle}</small></span>
}

function OfferTile({ offer, onClick }: { offer: CreditOffer; onClick: () => void }) {
  const { title, titleBreak, description, amount, art, x, y, width, height, crop } = offer
  const pictureStyle = {
    '--picture-x': `${x / 324 * 100}%`,
    '--picture-y': `${y}px`,
    '--picture-width': `${width / 324 * 100}%`,
    '--picture-ratio': `${width} / ${height}`,
  } as CSSProperties
  return (
    <button type="button" className="credits-offer" onClick={onClick}>
      <span className="credits-offer__copy">
        <strong>{titleBreak ? <>
          {title.slice(0, titleBreak)}<br />{title.slice(titleBreak).trimStart()}
        </> : title}</strong>
        <span>{description}</span>
        {amount && <b>{amount}</b>}
      </span>
      <span className={`credits-offer__picture${crop ? ` credits-offer__picture--${crop}` : ''}`} style={pictureStyle}>
        <CreditImage name={art} lazy />
      </span>
    </button>
  )
}

export function CreditsPage({ credits, onApply, submissions }: {
  credits: ActiveCredit[]
  onApply: (request: FinancingRequest) => void
  submissions: FinancingSubmission[]
}) {
  const stage = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [panel, setPanel] = useState<Panel>()
  const headingId = useId()
  useColumnScroll(stage, ':scope > .credits-left')
  const payments = [...credits].sort((a, b) => a.date.localeCompare(b.date))
  const paymentDateLabel = (date: string) => depositDateLabel(date, { day: 'numeric', month: 'long' })

  function show(title: string, content: ReactNode) {
    setPanel({ title, content })
    dialog.current?.showModal()
  }

  function showInfo(title: string, text: string) {
    show(title, <p>{text}</p>)
  }

  function showPayment(amount: number) {
    show('Внести платёж', (
      <form method="dialog">
        <label>Сумма платежа<input type="number" min="1" step="0.01" defaultValue={amount} required /></label>
        <p>В прототипе платёж не отправляется.</p>
        <button type="submit" className="savings-primary">Готово</button>
      </form>
    ))
  }

  return (
    <section className="credits-page" aria-label="Все кредиты">
      <div ref={stage} className="credits-columns">
        <div className="credits-left">
          <CreditCard title="Ближайшие платежи" className="credits-payments" action={
            <button type="button" className="credits-link" aria-label="Все ближайшие платежи"
              onClick={() => show('Ближайшие платежи', <dl className="scenario-facts">
                {payments.map(({ name, payment, date, overdue }) => (
                  <Fragment key={name}><dt>{name} · {paymentDateLabel(date)}{overdue && ' · просрочен'}</dt><dd>{formatRubles(payment)}</dd></Fragment>
                ))}
              </dl>)}>
              Все
            </button>
          }>
            <div className="credits-rows">
              {payments.slice(0, 3).map(({ name, payment, date, overdue }) => (
                <div key={name} className="credits-row">
                  <span className="credits-date" aria-label={paymentDateLabel(date)}>
                    <strong>{depositDateLabel(date, { day: 'numeric' })}</strong>
                    <small>{depositDateLabel(date, { month: 'short' }).replace('.', '')}</small>
                  </span>
                  <CreditCopy title={formatRubles(payment)} subtitle={overdue ? `${name} · просрочен` : name} />
                  <button type="button" className="credits-pay" onClick={() => showPayment(payment)}>Внести</button>
                </div>
              ))}
            </div>
          </CreditCard>

          <CreditCard title="Заявки" className="credits-applications">
            {submissions.map(({ id, product, amount, term, vehicle }) => (
              <button key={id} type="button" className="credits-disclosure" onClick={() => showInfo(product,
                `В обработке · ${formatRubles(amount)} · ${term} мес.${vehicle ? ` · ${vehicle}` : ''}`)}>
                <CreditAvatar name="processing.svg" />
                <CreditCopy title="В обработке" subtitle={product} />
              </button>
            ))}
            {creditApplications.map(({ title, name, icon, text }) => (
              <button key={title} type="button" className="credits-disclosure" onClick={() => showInfo(title, text)}>
                <CreditAvatar name={icon} />
                <CreditCopy title={title} subtitle={name} />
              </button>
            ))}
          </CreditCard>

          <CreditCard title="Ответы на вопросы" className="credits-faq">
            {faqs.map(([title, text]) => (
              <button key={title} type="button" className="credits-disclosure" onClick={() => showInfo(title, text)}>
                <CreditAvatar name="question.svg" />
                <span>{title}</span>
                <CreditImage name="chevron.svg" className="credits-chevron" />
              </button>
            ))}
          </CreditCard>

          <CreditCard title="Детали" className="credits-details">
            {details.map(([title, text]) => (
              <button key={title} type="button" className="credits-disclosure" onClick={() => showInfo(title, text)}>
                <span>{title}</span>
                <CreditImage name="chevron.svg" className="credits-chevron" />
              </button>
            ))}
          </CreditCard>
        </div>

        <div className="credits-right">
          <CreditCard title="Ваши кредиты" className="credits-active" action={
            <button type="button" className="credits-link" onClick={() => onApply({ product: 'Кредит для бизнеса' })}>Взять кредит</button>
          }>
            {credits.map(({ name, principal, outstanding, payment, date, overdue }) => (
              <button key={name} type="button" className="credits-disclosure" onClick={() => show(name, <dl className="scenario-facts">
                <dt>Сумма кредита</dt><dd>{formatRubles(principal)}</dd>
                <dt>Осталось выплатить</dt><dd>{formatRubles(outstanding)}</dd>
                <dt>{overdue ? 'Просроченный платёж' : 'Ближайший платёж'}</dt><dd>{formatRubles(payment)}</dd>
                <dt>Дата платежа</dt><dd>{paymentDateLabel(date)}</dd>
              </dl>)}>
                <span className="credits-row">
                  <CreditAvatar name="cash.svg" blue />
                  <CreditCopy title={`−${formatRubles(outstanding)}`} subtitle={name} />
                </span>
              </button>
            ))}
          </CreditCard>

          {creditOfferGroups.map((group, index) => (
            <Fragment key={group.title}>
              {index === 1 && <h2 className="credits-available">Еще доступно</h2>}
              <section className="credits-offers">
                <h2>{group.title}</h2>
                <div className="credits-offer-grid">
                  {group.items.map((offer) => (
                    <OfferTile key={offer.art} offer={offer} onClick={() => show(offer.title, <>
                      <p>{offer.description}{offer.amount && <>. Одобренный лимит: {offer.amount}</>}.</p>
                      {(/кредит/i.test(offer.title) || offer.title === 'Лизинг') && <button type="button" className="savings-primary" onClick={() => {
                        dialog.current?.close()
                        onApply({ product: offer.title, limit: offer.amount ? Number(offer.amount.replace(/[^\d]/g, '')) : undefined })
                      }}>{offer.title === 'Лизинг' ? 'Оформить лизинг' : 'Подать заявку'}</button>}
                    </>)} />
                  ))}
                </div>
              </section>
            </Fragment>
          ))}
        </div>
      </div>
      <dialog ref={dialog} className="savings-dialog credits-dialog" aria-labelledby={headingId} onClose={() => setPanel(undefined)}>
        <button type="button" className="savings-dialog__close" aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button>
        <h2 id={headingId}>{panel?.title}</h2>
        <div className="credits-dialog__body">{panel?.content}</div>
      </dialog>
    </section>
  )
}
