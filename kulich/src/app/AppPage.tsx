import { useEffect, useRef, useState } from 'react'
import { useLocation, useMatch, useNavigate } from 'react-router-dom'
import { appPath, type AppSegment } from '../paths'
import { IconSvg } from '../icons/inline'
import { AllServices } from '../kit/AllServices'
import { lkCompanySheet, type CompanySheetState } from '../kit/CompanySheet'
import { Badge, Button, Header, SearchBackdrop, SearchButton, SearchInput, Segmented, SidebarLeft, SidebarRight, SidebarRightChat, SidebarRightToolbar, headerButtonSize } from '../kit/components'
import { accountBalance, accountCurrencyBalances, formatRubles, initialAccounts, initialSAccounts, type BalanceMode, type BalanceView } from './accounts'
import { depositDate, depositIncome, depositRate, featuredDepositId, initialSavings, initialSSavings, type SavingsProduct } from './savings'
import { FinancingApplication, type FinancingRequest, type FinancingSubmission } from './FinancingApplication'
import { AccountsDirectory } from './AccountsDirectory'
import { AccountDetails } from './AccountDetails'
import { SavingsPage } from './SavingsPage'
import { CreditsPage } from './CreditsPage'
import { activeCredits, sActiveCredits } from './credits'
import { HomeDashboard } from './HomeDashboard'
import { operationDays, sOperationDays } from './operations'
import { AppNav, useAppNav } from './AppNav'
import { MENU_BOOTSTRAP_DELAY_MS, getMenuItem } from './menu'
import { PaymentsWorkspace } from './PaymentsWorkspace'
import './app.css'
import './scenarios.css'

const CONTENT_COLUMN_WIDTH = 1168
const LEFT_SIDEBAR_MIN = 256
const RIGHT_SIDEBAR_MIN = 284
const MINIMIZED_SIDEBAR = 88
const COLLAPSE_LEFT = `(max-width: ${LEFT_SIDEBAR_MIN + CONTENT_COLUMN_WIDTH + MINIMIZED_SIDEBAR - 1}px)`
const COLLAPSE_RIGHT = `(max-width: ${CONTENT_COLUMN_WIDTH + RIGHT_SIDEBAR_MIN * 2 - 1}px)`
const COMPACT_RIGHT = '(max-width: 1063px), (min-width: 1280px) and (max-width: 1344px)'
const CONTENT_BLOCKS = 12
const sCompanyTitle = 'ИП Лукьянюк Н.'
const sCompanySheet: CompanySheetState = {
  ...lkCompanySheet,
  account: { ...lkCompanySheet.account, title: sCompanyTitle, subtitle: 'Николай Лукьянюк' },
  business: {
    ...lkCompanySheet.business,
    rows: lkCompanySheet.business.rows
      .filter(({ title }) => title !== 'ООО «Пошла тепленькая»')
      .map((row) => row.selected ? { ...row, title: sCompanyTitle } : row),
  },
}
const pageHeaderIds = new Set([
  'home',
  'payments',
  'statements',
  'tariffs',
  'invoice',
  'favorite-2',
  'favorite-3',
  'favorite-4',
])
const FAVORITE_TOOLBAR_DELAY_MS = 1500
const accountingSegments = [
  { value: 'home', label: 'Главная' },
  { value: 'tax-calendar', label: 'Налоговый календарь' },
  { value: 'edo', label: 'ЭДО' },
  { value: 'operations', label: 'Операции' },
  { value: 'settings', label: 'Настройки' },
  { value: 'tariffs', label: 'Тарифы', badge: <Badge size="m">Новое</Badge> },
]

const accountingViews: Record<string, { title: string; subtitle?: string }> = {
  home: { title: 'Бухгалтерия', subtitle: 'УСН «Доходы» 6%' },
  'tax-calendar': { title: 'Налоговый календарь', subtitle: 'Ближайшие платежи и отчёты' },
  edo: { title: 'ЭДО', subtitle: 'Входящие и исходящие документы' },
  operations: { title: 'Операции', subtitle: 'Движение по счетам' },
  settings: { title: 'Настройки', subtitle: 'Параметры учёта' },
  tariffs: { title: 'Тарифы', subtitle: 'Подписка на бухгалтерию' },
}
const favoriteSearchSegments = Array.from({ length: 10 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Пункт меню ${index + 1}`,
}))

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches,
  )

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function AppLoader() {
  return <IconSvg name="loader" className="app-loader" />
}

function ContentCards({ tall = true }: { tall?: boolean }) {
  return (
    <>
      {Array.from({ length: CONTENT_BLOCKS }, (_, index) => (
        <div key={index} className={`app-main-block${tall ? ' is-tall' : ''}`} />
      ))}
    </>
  )
}

function AccountingContent({ segment }: { segment: string }) {
  const view = accountingViews[segment] ?? accountingViews.home

  return (
    <>
      <Header
        size="h3"
        title={view.title}
        subtitle={view.subtitle}
        accessories={
          <Button appearance="primary" size={headerButtonSize('h3')}>
            Действие
          </Button>
        }
      />
      <ContentCards />
    </>
  )
}

export function AppPage({ segment, documentTitle }: { segment: AppSegment; documentTitle: string }) {
  const appRoot = appPath(segment)
  const isSSegment = segment !== 'ml'
  const companySheet = isSSegment ? sCompanySheet : lkCompanySheet
  const segmentAccounts = isSSegment ? initialSAccounts : initialAccounts
  const operations = isSSegment ? sOperationDays : operationDays
  const credits = isSSegment ? sActiveCredits : activeCredits

  const collapseLeft = useMediaQuery(COLLAPSE_LEFT)
  const collapseRight = useMediaQuery(COLLAPSE_RIGHT)
  const compactRight = useMediaQuery(COMPACT_RIGHT)
  const nav = useAppNav(appRoot)
  const [accounts, setAccounts] = useState(segmentAccounts)
  const [hiddenAccountsExpanded, setHiddenAccountsExpanded] = useState(isSSegment)
  const [savings, setSavings] = useState(isSSegment ? initialSSavings : initialSavings)
  const [accountantBannerDismissed, setAccountantBannerDismissed] = useState(false)
  const [balanceMode, setBalanceMode] = useState<BalanceMode>('available')
  const [balanceSelection, setBalanceSelection] = useState(() => segmentAccounts
    .filter(({ status }) => status !== 'closed' && status !== 'opening').map(({ suffix }) => suffix))
  const [balanceUpdated, setBalanceUpdated] = useState(() => new Date())
  const [selectedDeposit, setSelectedDeposit] = useState<string>()
  const [financingRequest, setFinancingRequest] = useState<FinancingRequest>()
  const [financingSubmissions, setFinancingSubmissions] = useState<FinancingSubmission[]>([])
  const balanceAccounts = accounts.filter(({ group }) => group !== 'hidden')
  const balance: BalanceView = {
    amount: formatRubles(accountCurrencyBalances(balanceAccounts, balanceSelection, balanceMode)['₽']),
    updated: balanceUpdated.toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }),
    mode: balanceMode,
    selected: balanceSelection,
    onModeChange: setBalanceMode,
    onSelectionChange: setBalanceSelection,
  }
  const homeBalance = {
    amount: balance.amount,
    updated: balanceUpdated.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
  }
  const depositFunding = accountBalance(accounts, ['1145'], 'available')

  function openDeposit(amount: number, days: number) {
    if (amount < 1000 || amount > depositFunding) return
    const product: SavingsProduct = {
      id: crypto.randomUUID(), amount, name: 'Рублевый депозит', icon: 'deposit', type: 'deposit',
      profit: depositIncome(amount, days, depositRate), tags: ['Без досрочного вывода и пополнения'],
      depositAccount: isSSegment
        ? `4210 3810 0975 0000 ${String(savings.filter(({ type }) => type === 'deposit').length + 30).padStart(4, '0')}`
        : undefined,
      term: { maturity: depositDate(days), rate: depositRate, account: '1145' },
    }
    setSavings((current) => [product, ...current])
    debitDepositFunding(amount)
  }

  function debitDepositFunding(amount: number) {
    setAccounts((current) => current.map((account) => account.suffix === '1145'
      ? { ...account, amount: formatRubles(accountBalance(current, ['1145'], 'available') - amount) } : account))
    setBalanceUpdated(new Date())
  }
  function topUpDeposit(product: SavingsProduct, amount: number) {
    if (!product.replenish || amount <= 0 || amount > depositFunding) return
    const topUps = [amount, ...product.topUps ?? []]
    setSavings((current) => current.map((existing) => existing.id === product.id
      ? { ...existing, amount: existing.amount + amount, topUps } : existing))
    debitDepositFunding(amount)
  }
  const [showCompactAccounts, setShowCompactAccounts] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const isServicesPage = Boolean(useMatch(appRoot + '/all-services'))
  const depositsHref = appRoot + '/deposits'
  const depositMatch = useMatch(depositsHref + '/:depositId')
  const depositDirectoryMatch = useMatch(depositsHref)
  const isDepositDirectory = Boolean(depositDirectoryMatch || depositMatch) && isSSegment
  const isCreditsPage = Boolean(useMatch(appRoot + '/credits'))
  const accountMatch = useMatch(appRoot + '/accounts/:suffix')
  const accountSuffix = accountMatch?.params.suffix
  const selectedAccount = accountSuffix ? accounts.find(({ suffix }) => suffix === accountSuffix) : undefined
  const accountHref = (suffix: string) => appRoot + '/accounts/' + suffix
  const currentSection = isServicesPage ? 'all' : isCreditsPage ? 'credits' : accountSuffix ? `account/${accountSuffix}` : isDepositDirectory ? 'deposits' : nav.active
  const payments = currentSection === 'payments'
  const routeKey = payments ? 'home' : currentSection
  const onSelect = (id: string) => {
    if (id === 'leasing') {
      setFinancingRequest({ product: 'Лизинг' })
      return
    }
    if (payments && (id === 'all' || id === 'credits')) nav.onSelect('home')
    if (id === 'all') {
      if (!isServicesPage) void navigate(`${appRoot}/all-services`)
      return
    }
    if (id === 'credits') {
      if (!isCreditsPage) void navigate(`${appRoot}/credits`, { state: { fromServices: isServicesPage } })
      return
    }
    nav.onSelect(id)
    if (isServicesPage || isCreditsPage || isDepositDirectory || accountSuffix) void navigate(appRoot)
  }
  const item = getMenuItem(routeKey)
  const isOverviewToolbar = routeKey === 'accounts' || isCreditsPage
  const isHomeDetail = routeKey === 'accounts' || routeKey === 'deposits' || isCreditsPage || Boolean(accountSuffix)
  const showRightToolbarInSearch = compactRight && isHomeDetail && !accountSuffix
  const [loadedRoute, setLoadedRoute] = useState(routeKey)
  const title = item?.title ?? ''
  const collapsedSearch = routeKey !== 'home'
  const hasSearchSegments = item?.group === 'favorite' && item.id !== 'favorite-4'
  const [accountingSegment, setAccountingSegment] = useState('home')
  const [readySearchRoute, setReadySearchRoute] = useState<string | null>(routeKey)
  const toolbarRouteRef = useRef(routeKey)
  if (toolbarRouteRef.current !== routeKey) {
    toolbarRouteRef.current = routeKey
    if (readySearchRoute !== null) setReadySearchRoute(null)
    if (accountingSegment !== 'home') setAccountingSegment('home')
  }
  const searchReady = readySearchRoute === routeKey
  const contentReady = loadedRoute === routeKey
  const showContentLoader = !contentReady
  const isWideLayout = Boolean(item?.wideContent)
  const minimizeLeft = collapseLeft || isWideLayout
  const minimizeRight = collapseRight || isWideLayout
  const rightToolbar = compactRight ? <SidebarRightToolbar companySheet={companySheet} dismissSignal={routeKey} /> : null
  useEffect(() => {
    document.title = payments ? 'Платежи · T-Бизнес' : documentTitle
  }, [documentTitle, payments])

  useEffect(() => {
    if (loadedRoute === routeKey) return
    const timeoutId = window.setTimeout(() => setLoadedRoute(routeKey), MENU_BOOTSTRAP_DELAY_MS)
    return () => window.clearTimeout(timeoutId)
  }, [routeKey, loadedRoute])

  useEffect(() => {
    if (readySearchRoute === routeKey) return
    const timeoutId = window.setTimeout(() => setReadySearchRoute(routeKey), FAVORITE_TOOLBAR_DELAY_MS)
    return () => window.clearTimeout(timeoutId)
  }, [readySearchRoute, routeKey])

  return (
    <div
      className={`app-frame${isWideLayout ? ' is-wide-content' : ''}${compactRight ? ' is-right-compact' : ''}`}
      data-page={currentSection}
      data-segment={segment}
      aria-busy={showContentLoader || undefined}
    >
      <SidebarLeft previewOnNav={payments} minimize={payments || minimizeLeft} onHome={payments ? () => onSelect('home') : undefined}>
        <AppNav active={isHomeDetail ? 'home' : currentSection} onSelect={onSelect} />
      </SidebarLeft>
      {payments ? <PaymentsWorkspace /> : (
      <main className="app-main">
        <div className={`app-main-search${collapsedSearch ? ' has-search-button' : ''}${isOverviewToolbar ? ' is-overview-toolbar' : ''}`} aria-busy={!searchReady}>
          {!searchReady ? (
            <div className="kit-skeleton app-wide-search-skeleton" role="status" aria-label="Загрузка" />
          ) : (
            <>
              {((isHomeDetail && !isDepositDirectory) || isServicesPage) && (
                <SearchButton icon="chevron-left" label="Назад" className="app-accounts-back"
                  onClick={() => {
                    if (isServicesPage) void navigate(appRoot)
                    else if (isCreditsPage && location.state?.fromServices) onSelect('all')
                    else onSelect(accountSuffix && location.state?.from !== 'home' ? 'accounts' : 'home')
                  }} />
              )}
              {isOverviewToolbar && <SearchBackdrop />}
              {isCreditsPage && (
                <h1 className="app-accounts-toolbar-summary app-product-toolbar-title">Кредиты</h1>
              )}
              {routeKey === 'accounts' && showCompactAccounts && (
                <div className="app-accounts-toolbar-summary">
                  <span>На счетах</span>
                  <strong>{balance.amount}</strong>
                </div>
              )}
              {collapsedSearch ? (
                <div className={`app-search-cluster${hasSearchSegments ? '' : ' is-button-only'}`}>
                  {!isOverviewToolbar && <SearchBackdrop />}
                  {hasSearchSegments && <>
                    <div className="app-search-balance" aria-hidden="true">
                      <SearchInput collapsed />
                    </div>
                    <Segmented
                      key={routeKey}
                      items={item?.id === 'favorite-1' ? accountingSegments : favoriteSearchSegments}
                      size="l"
                      value={item?.id === 'favorite-1' ? accountingSegment : undefined}
                      onChange={item?.id === 'favorite-1' ? setAccountingSegment : undefined}
                      collapseOverflow
                    />
                  </>}
                  {showRightToolbarInSearch && !isOverviewToolbar && rightToolbar}
                  <SearchInput collapsed />
                  {showRightToolbarInSearch && isOverviewToolbar && rightToolbar}
                </div>
              ) : (
                <SearchInput />
              )}
              {!showRightToolbarInSearch && rightToolbar}
            </>
          )}
        </div>
        <div className="app-main-body">
          <div className="app-main-motion">
            <div key={isHomeDetail || isServicesPage ? routeKey : 'main'} className="app-main-scroll" data-operations-scroll="">
              {isServicesPage && !showContentLoader ? (
                <section className="app-services-panel" aria-label="Все сервисы">
                  <AllServices onOpenCredits={() => onSelect('credits')} onOpenLeasing={() => onSelect('leasing')} />
                </section>
              ) : (
              <div className="app-main-container">
                {showContentLoader ? (
                  <div className="app-main-loader">
                    <AppLoader />
                  </div>
                ) : (
                  <div className="app-main-content" onClick={event => {
                    if (event.target instanceof Element && event.target.closest('.home-operations a[href="#payments"]')) {
                      event.preventDefault()
                      onSelect('payments')
                    }
                  }}>
                    {routeKey === 'accounts' ? (
                      <AccountsDirectory accounts={accounts} accountHref={accountHref} setAccounts={setAccounts} balance={balance} hideBlockedAmount={isSSegment}
                        hiddenExpanded={hiddenAccountsExpanded} onHiddenExpandedChange={setHiddenAccountsExpanded} onCompactChange={setShowCompactAccounts} />
                    ) : accountSuffix ? (
                      selectedAccount ? <AccountDetails key={selectedAccount.suffix} account={selectedAccount} operations={operations}
                        onRename={(updated) => setAccounts((current) => current.map((account) => account.suffix === updated.suffix ? updated : account))} />
                        : <h1 className="app-main-title">Счёт не найден</h1>
                    ) : routeKey === 'deposits' ? (
                      <SavingsPage key={isDepositDirectory ? `deposit-directory:${location.key}` : 'savings'} products={savings} available={depositFunding} canOpenInvestmentAccount={!isSSegment} showFutureYears={isSSegment} initialDeposit={isDepositDirectory ? location.state?.deposit : selectedDeposit} onOpenDeposit={openDeposit}
                        depositsHref={isSSegment ? depositsHref : undefined} isDepositDirectory={isDepositDirectory} detailId={depositMatch?.params.depositId} onTopUpDeposit={topUpDeposit} onDirectoryBack={() => onSelect('deposits')}
                        onUpdate={(updated) => setSavings((current) => current.map((product) => product.id === updated.id ? updated : product))} />
                    ) : isCreditsPage ? (
                      <CreditsPage credits={credits} onApply={setFinancingRequest} submissions={financingSubmissions} />
                    ) : item?.id === 'home' ? (
                      <HomeDashboard segment={segment} accounts={accounts} accountHref={accountHref} balance={homeBalance}
                        credits={credits} creditSubmissionCount={financingSubmissions.length}
                        showAccountantBanner={!accountantBannerDismissed} onDismissAccountantBanner={() => setAccountantBannerDismissed(true)}
                        savings={savings} onOpenAccounts={() => onSelect('accounts')}
                        onOpenSavings={(deposit) => {
                          if (isSSegment && deposit) {
                            if (deposit === featuredDepositId) void navigate(`${depositsHref}/${deposit}`)
                            else void navigate(depositsHref, { state: { deposit } })
                            return
                          }
                          setSelectedDeposit(deposit)
                          onSelect('deposits')
                        }}
                        onApply={setFinancingRequest}
                        onOpenCredits={() => onSelect('credits')}
                        onUpdateAccount={(updated) => setAccounts((current) =>
                          current.map((account) => account.suffix === updated.suffix ? updated : account),
                        )} />
                    ) : item?.id === 'favorite-1' ? (
                      <AccountingContent segment={accountingSegment} />
                    ) : (
                      <>
                        {pageHeaderIds.has(item?.id ?? '') ? (
                          <Header size="h3" title={title} />
                        ) : title ? (
                          <h1 className="app-main-title">{title}</h1>
                        ) : null}
                        <ContentCards tall={pageHeaderIds.has(item?.id ?? '')} />
                      </>
                    )}
                  </div>
                )}
              </div>
              )}
            </div>
          </div>
        </div>
        {compactRight ? <SidebarRightChat skeleton={false} /> : null}
      </main>
      )}
      {financingRequest && <FinancingApplication request={financingRequest} submitLabel={isSSegment ? 'Взять деньги' : undefined}
        onClose={() => setFinancingRequest(undefined)}
        onSubmit={(submission) => setFinancingSubmissions((current) => [submission, ...current])} />}
      {compactRight && !payments ? null : (
        <SidebarRight
          companySheet={companySheet}
          minimize={payments || minimizeRight}
          skeleton={false}
          dismissSignal={`${currentSection}:${minimizeRight}`}
        />
      )}
    </div>
  )
}
