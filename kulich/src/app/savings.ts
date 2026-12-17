import { formatRubles } from './accounts'

export type SavingsProduct = {
  id: string
  amount: number
  name: string
  icon: 'invest' | 'overnight' | 'deposit' | 'exchange'
  type: 'savings' | 'deposit' | 'overnight'
  profit: number
  tags: string[]
  withdraw?: boolean
  replenish?: boolean
  compact?: boolean
  depositAccount?: string
  topUps?: number[]
  term?: { maturity: string; rate: number; renewed?: boolean; account?: string }
}

export const depositRate = 10
const dayInMilliseconds = 86_400_000
export const depositTermDays = (openedAt: string, maturity: string) =>
  (Date.parse(maturity) - Date.parse(openedAt)) / dayInMilliseconds
export const depositDate = (days: number, from = new Date().toISOString()) =>
  new Date(Date.parse(from) + days * dayInMilliseconds).toISOString().slice(0, 10)
export const depositDateLabel = (date: string, options: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) =>
  new Date(date).toLocaleDateString('ru-RU', { ...options, timeZone: 'UTC' })
export const depositMaturityLabel = (date: string, showFutureYears: boolean) => depositDateLabel(date, {
  day: 'numeric',
  month: 'long',
  year: showFutureYears && Number(date.slice(0, 4)) > new Date().getFullYear() ? 'numeric' : undefined,
})
export const depositIncome = (amount: number, days: number, rate: number) =>
  Math.round(amount * rate * days / 365) / 100
export const savingsTotal = (products: SavingsProduct[]) =>
  formatRubles(products.reduce((total, product) => total + product.amount, 0))

export const initialSavings: SavingsProduct[] = [
  { id: 'invest', amount: 22000000, name: 'Накопительный инвестсчет', icon: 'invest', type: 'savings', profit: 280000, tags: ['% на счет', 'До востребования', 'С выводом, пополнением'], withdraw: true, replenish: true },
  { id: 'overnight', amount: 0, name: 'Овернайт', icon: 'overnight', type: 'overnight', profit: 280000, tags: ['Пополнение до 21:00, возврат в 04:00 мск'], replenish: true },
  { id: 'deposit', amount: 500000, name: 'Рублевый депозит', icon: 'deposit', type: 'deposit', profit: depositIncome(500000, 306, depositRate), tags: ['Без досрочного вывода и пополнения'], term: { maturity: '2026-11-17', rate: depositRate } },
  { id: 'deposit-17', amount: 8000000, name: 'Рублевый депозит • Ставка 17,2%', icon: 'deposit', type: 'deposit', profit: depositIncome(8000000, 90, 17.2), tags: ['Без досрочного вывода и пополнения'], compact: true, term: { maturity: '2026-11-25', rate: 17.2 } },
  { id: 'exchange', amount: 1000000, name: 'Биржевой овернайт • Ставка 11,3%', icon: 'exchange', type: 'overnight', profit: 0, tags: [] },
  { id: 'deposit-9', amount: 0, name: 'Рублевый депозит • Ставка 9,8%', icon: 'deposit', type: 'deposit', profit: 0, tags: ['С пополнением и выводом'], withdraw: true, replenish: true, compact: true, term: { maturity: '2026-11-30', rate: 9.8 } },
]

export const featuredDepositId = 's01-deposit-1'
export const featuredDepositOpenedAt = '2026-11-03'
export const featuredDepositMaturity = '2026-12-03'
export const s01DepositIncomeToDate = 1120000

export const initialSSavings: SavingsProduct[] = [
  ...[
    { amount: 500000, rate: depositRate, maturity: featuredDepositMaturity, profit: depositIncome(500000, depositTermDays(featuredDepositOpenedAt, featuredDepositMaturity), depositRate), replenish: true, withdraw: false, condition: 'С пополнением' },
    { amount: 3000000, rate: 11.67, maturity: '2026-12-30', profit: depositIncome(3000000, 365, 11.67), replenish: true, withdraw: true, condition: 'С пополнением и выводом' },
    { amount: 7000000, rate: 10.8, maturity: '2027-01-16', profit: depositIncome(7000000, 180, 10.8), replenish: false, withdraw: false, condition: 'Без пополнения и вывода' },
  ].map(({ amount, rate, maturity, profit, replenish, withdraw, condition }, index): SavingsProduct => ({
    id: `s01-deposit-${index + 1}`,
    amount,
    name: 'Рублевый депозит',
    icon: 'deposit',
    type: 'deposit',
    profit,
    tags: [condition],
    replenish,
    withdraw,
    depositAccount: `4210 3810 0975 0000 000${index + 1}`,
    term: { maturity, rate, account: '1145' },
  })),
  { id: 'overnight', amount: 1000000, name: 'Овернайт', icon: 'overnight', type: 'overnight', profit: 472852,
    tags: ['Пополнение до 21:00, возврат в 04:00 мск'], replenish: true },
]

export const closedS01Deposits = Array.from({ length: 29 }, (_, index): SavingsProduct => {
  const amount = 500000 + (index % 5) * 250000
  const maturity = depositDate(-7 * index, '2026-11-09')
  return {
    id: `s01-closed-deposit-${index + 1}`,
    amount,
    name: 'Рублевый депозит',
    icon: 'deposit',
    type: 'deposit',
    profit: depositIncome(amount, 90, depositRate),
    tags: ['Без пополнения и вывода'],
    depositAccount: `4210 3810 0975 0000 ${String(index + 4).padStart(4, '0')}`,
    term: { maturity, rate: depositRate, account: '1145' },
  }
})

export function nextDeposit(products: SavingsProduct[]) {
  return products.filter((product) => product.term && product.amount > 0)
    .sort((a, b) => a.term!.maturity.localeCompare(b.term!.maturity))[0]
}
