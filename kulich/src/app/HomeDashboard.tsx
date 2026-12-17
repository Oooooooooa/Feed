import { useRef, useLayoutEffect } from 'react'
import { useColumnScroll } from './useColumnScroll'
import { Button, CardLarge } from '../kit/components'
import { asset, type AppSegment } from '../paths'
import { formatRubles, type Account, type BalanceView } from './accounts'
import { depositDateLabel, depositMaturityLabel, featuredDepositId, nextDeposit, savingsTotal, type SavingsProduct } from './savings'
import { preapprovedLimit, type ActiveCredit } from './credits'
import type { FinancingRequest } from './FinancingApplication'
import { HomeAccountsCard } from './HomeAccountsCard'
import { HomeCreditWidget } from './HomeCreditWidget'
import './home-dashboard.css'

const creditNotices: Record<string, { label: string; tone: 'warning' | 'negative' }> = {
  'Оборотный кредит': { label: 'Подтвердите обороты', tone: 'warning' },
  'Кредитная линия': { label: 'Платеж через 3 дня', tone: 'warning' },
}
export function HomeDashboard({
  segment, accounts, accountHref, balance, credits, creditSubmissionCount, savings, showAccountantBanner,
  onDismissAccountantBanner, onOpenAccounts, onOpenSavings, onOpenCredits, onApply, onUpdateAccount,
}: {
  segment: AppSegment
  accounts: Account[]
  accountHref: (suffix: string) => string
  balance: Pick<BalanceView, 'amount' | 'updated'>
  credits: ActiveCredit[]
  creditSubmissionCount: number
  savings: SavingsProduct[]
  showAccountantBanner: boolean
  onDismissAccountantBanner: () => void
  onOpenAccounts: () => void
  onOpenSavings: (deposit?: string) => void
  onOpenCredits: () => void
  onApply: (request: FinancingRequest) => void
  onUpdateAccount: (account: Account) => void
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const isSSegment = segment !== 'ml'
  const featuredDeposit = isSSegment ? savings.find(({ id }) => id === featuredDepositId) : undefined
  const deposit = featuredDeposit ?? nextDeposit(savings)
  const maturity = deposit?.term?.maturity
  const creditAccounts = credits.filter(({ name }) => name !== 'Кредит на длительный срок')
  const showCreditWidget = segment === 's02'
  const applyForPreapprovedCredit = () => onApply({ product: 'Кредит на развитие бизнеса', limit: preapprovedLimit })

  useColumnScroll(stageRef)
  return (
    <div ref={stageRef} className="app-home-dashboard workspace-stack">
      <div className="app-dashboard-column">
        {!showCreditWidget && <CardLarge className="app-dashboard-approved">
          <button type="button" className="app-dashboard-approved-row scenario-button" onClick={applyForPreapprovedCredit}>
            <span className="app-dashboard-approved-avatar">
              <img src={asset('home-dashboard/preapproved-coin.png')} width={56} height={56} alt="" />
            </span>
            <span className="app-dashboard-approved-copy">
              <strong>Одобрили {preapprovedLimit.toLocaleString('ru-RU')} ₽</strong>
              <span>На развитие вашего дела</span>
            </span>
          </button>
        </CardLarge>}
        <HomeAccountsCard accounts={accounts} accountHref={accountHref} balance={balance} linkInHeader={isSSegment}
          onOpen={onOpenAccounts} onUpdate={onUpdateAccount} />
        {showCreditWidget ? (
          <HomeCreditWidget paymentCount={credits.length} submittedCount={creditSubmissionCount}
            onOpen={onOpenCredits} onApply={applyForPreapprovedCredit} />
        ) : <CardLarge className="app-dashboard-credits">
          <header className="app-accounts-header">
            <h2>Кредиты</h2>
            {isSSegment && <Button appearance="flat" size="m" className="app-accounts-header-link"
              aria-label="Все кредиты" onClick={onOpenCredits}>Все</Button>}
          </header>
          <ul className="app-accounts-list">
            {creditAccounts.map(({ name, outstanding, payment, date, overdue }) => {
              const notice = overdue || name === 'Инвестиционный кредит'
                ? { label: `${overdue ? 'Оплатите задолженность' : 'Ближайший платёж'} ${payment.toLocaleString('ru-RU')} ₽`,
                  tone: 'negative' }
                : isSSegment && name === 'Кредитная линия'
                  ? { label: `Платёж ${depositDateLabel(date, { day: 'numeric', month: 'long' })}`, tone: 'warning' }
                  : creditNotices[name]
              return (
                <li className="app-account-row" key={name}>
                  <span className="app-account-avatar app-credit-avatar">
                    <img src={asset('home-dashboard/finance-cash.svg')} width={24} height={24} alt="" />
                  </span>
                  <div className="app-account-copy">
                    <strong>−{formatRubles(outstanding)}</strong>
                    <span>{name}</span>
                    {notice && <span className="app-account-tag app-credit-notice" data-tone={notice.tone}>{notice.label}</span>}
                  </div>
                </li>
              )
            })}
          </ul>
          {!isSSegment && <footer className="app-dashboard-card-footer">
            <Button appearance="secondary" size="m" onClick={onOpenCredits}>Все кредиты</Button>
          </footer>}
        </CardLarge>}
        {showAccountantBanner && <aside className="app-accountant-banner" aria-labelledby="app-accountant-banner-title">
          <div className="app-accountant-banner-copy">
            <h2 id="app-accountant-banner-title">{isSSegment ? '10 000 ₽ за друга' : <>Персональный<br />счетовод</>}</h2>
            <p>{isSSegment ? 'Посоветуйте Т-Банк Бизнес' : 'Посчитает деньги'}</p>
          </div>
          <img className="app-accountant-banner-image" src={asset('home-dashboard/personal-accountant.png')} width={192} height={145} alt="" />
          <button type="button" aria-label="Скрыть баннер" onClick={onDismissAccountantBanner}>
            <img src={asset('home-dashboard/personal-accountant-close.svg')} width={24} height={24} alt="" />
          </button>
        </aside>}
        <CardLarge className="app-dashboard-savings">
          <header className="app-savings-heading">
            <h2>
              <button className="app-savings-open" type="button" onClick={() => onOpenSavings()}>
                <span>Накопления и инвестиции</span>
              </button>
            </h2>
            <p>{savingsTotal(savings)}</p>
            <span>{isSSegment ? 'Без учета валюты' : 'В накоплениях и инвестициях'}</span>
          </header>
          {deposit && maturity && <button type="button" className="app-savings-callout scenario-button" onClick={() => onOpenSavings(deposit.id)}>
            <span className="app-savings-date" aria-label={depositMaturityLabel(maturity, isSSegment)}>
              <strong>{depositDateLabel(maturity, { day: 'numeric' })}</strong>
              <span>{depositDateLabel(maturity, { month: 'short' }).replace('.', '')}</span>
            </span>
            <span className="app-savings-details">
              <span className="app-savings-title">
                <strong>{formatRubles(deposit.amount + deposit.profit)}</strong>
                <span>+{formatRubles(deposit.profit)} · {deposit.term?.rate}%</span>
              </span>
              <span>Закрытие депозита</span>
            </span>
          </button>}
        </CardLarge>
      </div>
      <div className="app-dashboard-column">
        <FeedSlot />
      </div>
    </div>
  )
}

// Keep a single Angular component tree and move it between the two Kulich workspaces.
export function FeedSlot({ payments = false }: { payments?: boolean }) {
  const slot = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const widget = document.getElementById('feed-widget')!
    const parking = widget.parentElement!
    widget.dataset.contentScrolled = 'false'
    widget.dataset.currentPage = payments ? 'payments' : 'home'
    slot.current!.append(widget)
    return () => {
      parking.append(widget)
      widget.dataset.currentPage = 'home'
    }
  }, [payments])
  return <div ref={slot} className={payments ? 'workspace-stack' : undefined} />
}
