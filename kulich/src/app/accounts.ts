import { asset } from '../paths'

export type Overdraft = { limit: number; debt: number; daysUsed: number; rate: number }
export const overdraftAvailable = ({ limit, debt }: Overdraft) => Math.max(0, limit - debt)

export type AccountGroup = 'home' | 'other' | 'hidden'
export type Account = {
  name: string
  suffix: string
  amount: string
  icon: string
  group: AccountGroup
  cards?: number
  overdraft?: Overdraft
  badge?: string
  status?: 'blocked' | 'opening' | 'closed'
  extra?: [string, string]
}

export type BalanceMode = 'available' | 'statement'
export type BalanceView = {
  amount: string
  updated: string
  mode: BalanceMode
  selected: string[]
  onModeChange: (mode: BalanceMode) => void
  onSelectionChange: (selected: string[]) => void
}

export const formatAccountAmount = (amount: number, currency: string) => `${amount.toLocaleString('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})} ${currency}`
export const formatRubles = (amount: number) => formatAccountAmount(amount, '₽')
export const accountCurrency = (account: Account) => account.amount.endsWith('$') ? '$' : account.amount.endsWith('¥') ? '¥' : '₽'

const demoRubles = { '4211': 136002.24, '3819': 1135078.92, '7366': 1119320.50 } as Record<string, number>
export const blockedRubles = 780.45
export const balanceExplanation: Record<BalanceMode, string> = {
  available: 'Доступные собственные средства на выбранных счетах, с отдельными суммами по валютам. Овердрафт, кредитные средства, заблокированные суммы и накопления не входят.',
  statement: 'Остатки по выпискам выбранных счетов, включая заблокированные суммы. Валюты показаны отдельно. Овердрафт, кредитные средства и накопления не входят.',
}

export function accountBalance(accounts: Account[], selected: string[], mode: BalanceMode) {
  const kopecks = accounts.reduce((sum, account) => {
    if (!selected.includes(account.suffix) || account.status === 'closed' || account.status === 'opening') return sum
    const amount = Number(account.amount.replace(/[^\d,]/g, '').replace(',', '.'))
    const rubles = account.amount.endsWith('₽') ? amount : demoRubles[account.suffix] ?? amount
    const blocked = account.status === 'blocked' && mode === 'available' ? blockedRubles : 0
    return sum + Math.round((rubles - blocked) * 100)
  }, 0)
  return kopecks / 100
}
export function accountCurrencyBalances(accounts: Account[], selected: string[], mode: BalanceMode) {
  const totals = { '₽': 0, '$': 0, '¥': 0 }
  for (const account of accounts) {
    if (!selected.includes(account.suffix) || account.status === 'closed' || account.status === 'opening') continue
    const currency = accountCurrency(account)
    const amount = Number(account.amount.replace(/[^\d,-]/g, '').replace(',', '.'))
    const blocked = account.status === 'blocked' && mode === 'available' ? blockedRubles : 0
    totals[currency] += Math.round((amount - blocked) * 100)
  }
  return { '₽': totals['₽'] / 100, '$': totals['$'] / 100, '¥': totals['¥'] / 100 }
}

export const accountNumber = (account: Account) => `40702.810.4.1000206${account.suffix}`
export const accountImage = (file: string) => asset(`home-dashboard/${file}`)

export const initialAccounts: Account[] = [
  { name: 'Рублевый счет', suffix: '1145', amount: '10 789 289,01 ₽', icon: 'rub.png', group: 'home', cards: 3, badge: 'Еще 750 000 ₽', extra: ['750 000,00 ₽', 'Овердрафт'] },
  { name: 'Долларовый счет', suffix: '4211', amount: '1 749 $', icon: 'usd.png', group: 'home', cards: 2, extra: ['136 002,24 ₽', 'По курсу ЦБ'] },
  { name: 'Цифровой рубль', suffix: '9735', amount: '893 431 ₽', icon: 'digital.png', group: 'home', badge: 'Баланс на 20:09, 1 ноября', extra: ['Баланс на 20:09', '1 ноября'] },
  { name: 'Резервный счет', suffix: '2086', amount: '2 500 000 ₽', icon: 'avatar-rub.svg', group: 'home', status: 'blocked', extra: ['Заблокировано 780,45 ₽', 'Ограничение операций'] },
  { name: 'Счёт в йенах', suffix: '3819', amount: '2 101 998 ¥', icon: 'avatar-yen.svg', group: 'home', extra: ['1 135 078,92 ₽', 'По курсу ЦБ'] },
  { name: 'Сбербанк РФ', suffix: '4949', amount: '350 000 ₽', icon: 'sber.svg', group: 'other' },
  { name: 'Рублевый счет', suffix: '6736', amount: '0,00 ₽', icon: 'avatar-rub.svg', group: 'other', status: 'opening' },
  { name: 'Счёт в юанях', suffix: '7366', amount: '100 343,11 ¥', icon: 'avatar-yen.svg', group: 'other', extra: ['1 119 320,50 ₽', 'По курсу ЦБ'] },
  { name: 'Рублевый счет', suffix: '8245', amount: '0,00 ₽', icon: 'avatar-rub.svg', group: 'other', status: 'closed' },
  { name: 'Расчётный счет', suffix: '5728', amount: '650 000 ₽', icon: 'avatar-rub.svg', group: 'hidden', extra: ['Ещё 1 000 000,00 ₽', 'Подключить овердрафт'] },
]

export const sMainAccountName = 'Основной счет'
export const sExpenseAccountName = 'Рублёвый счёт для расходов'

const sAccountOverrides: Record<string, Partial<Account>> = {
  '1145': { name: sMainAccountName, amount: formatRubles(826450.37), badge: 'Еще 50 000 ₽', extra: ['50 000,00 ₽', 'Овердрафт'] },
  '4211': { name: sExpenseAccountName, amount: formatRubles(318740.62), icon: 'avatar-rub.svg', extra: undefined },
  '9735': { amount: formatRubles(52780.15) },
  '2086': { amount: formatRubles(246300) },
}

const baseSAccounts = initialAccounts.flatMap((account) => {
  const overrides = sAccountOverrides[account.suffix]
  return overrides ? [{ ...account, ...overrides }] : []
})

const sOverdraft: Overdraft = { limit: 50000, debt: 15000, daysUsed: 20, rate: 19 }

export const initialSAccounts: Account[] = [
  ...baseSAccounts.filter(({ suffix }) => suffix !== '9735').map((account): Account =>
    account.suffix === '1145' ? {
      ...account,
      overdraft: sOverdraft,
      extra: [formatRubles(overdraftAvailable(sOverdraft)), 'Овердрафт'],
    } : account,
  ),
  { name: 'Рублёвый счёт', suffix: '6736', amount: formatRubles(0), icon: 'avatar-rub.svg', group: 'home', cards: 1 },
  ...baseSAccounts.filter(({ suffix }) => suffix === '9735'),
  { name: 'Рублёвый счёт', suffix: '6737', amount: formatRubles(0), icon: 'avatar-rub.svg', group: 'other', cards: 5 },
]
