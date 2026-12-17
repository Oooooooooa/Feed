import type { CellOperationProps } from '../kit/CellOperation'
import { sExpenseAccountName, sMainAccountName } from './accounts'

const ruble = { suffix: '1145', name: 'Основной рублевый' }
const dollar = { suffix: '4211', name: 'Долларовый' }
const expenseAccount = { suffix: '4211', name: sExpenseAccountName }
const digitalRuble = { suffix: '9735', name: 'Цифровой рубль' }
const reserveAccount = { suffix: '2086', name: 'Резервный счет' }
const transfer = 'Переводы · Оплата по договору дог. №К2Л25 от 28 ноября Сумма 5000-00 Без налога (НДС) НДС не облагается'

function operation(
  variant: CellOperationProps['variant'], title: string, description: string,
  amount: string, amountSuffix = ',00 ₽', account = ruble,
): AccountOperation {
  return { variant, title, description, amount, amountSuffix, account: account.name, accountSuffix: account.suffix }
}

type AccountOperation = CellOperationProps & { accountSuffix: string }
export type OperationDay = { date: string; cells: AccountOperation[] }

function buildOperationDays(rubleOnly: boolean): OperationDay[] {
  return [
    { date: '2026-11-06', cells: [
      rubleOnly
        ? operation('expense', 'ИП Иванов Иван Иванович', transfer, '−5 000', undefined, expenseAccount)
        : operation('expense', 'ИП Иванов Иван Иванович', transfer, '−20', ',00 €', dollar),
      operation('income', 'ООО «Маяк»', 'Оплата услуг по счёту № 184', '+40 000'),
      operation('card', 'Яндекс Go', 'Поездка на встречу с клиентом', '−1 280', ',50 ₽'),
      operation('expense', 'ООО «Север Логистика»', 'Доставка оборудования', '−23 400'),
      operation('income', 'АО «Ритм»', 'Предоплата по договору № 32', '+120 000'),
    ] },
    { date: '2026-11-05', cells: [
      operation('income', 'ООО «Контур Плюс»', 'Оплата услуг за ноябрь', '+87 500', ',25 ₽'),
      operation('expense', 'ИП Петрова Анна Сергеевна', 'Аренда офиса за ноябрь', '−64 000'),
      operation('card', 'Ozon', 'Канцелярия и расходные материалы', '−7 894', ',90 ₽', rubleOnly ? expenseAccount : ruble),
      operation('expense', 'ООО «Город Телеком»', 'Интернет и телефония', '−4 590'),
      operation('income', 'ООО «Вектор»', 'Частичная оплата по счёту № 203', '+36 780'),
    ] },
    { date: '2026-11-04', cells: [
      operation('expense', 'ООО «Бумага и Ко»', 'Оплата тиража и упаковки', '−18 250', ',75 ₽', rubleOnly ? digitalRuble : ruble),
      operation('card', 'Кофемания', 'Встреча с партнёрами', '−3 460'),
      operation('income', 'ИП Смирнов Павел Олегович', 'Оплата выполненных работ', '+52 000', undefined, rubleOnly ? digitalRuble : ruble),
      rubleOnly
        ? operation('card', 'Figma', 'Подписка на рабочее пространство', '−4 290', undefined, expenseAccount)
        : operation('card', 'Figma', 'Подписка на рабочее пространство', '−45', ',00 $', dollar),
      operation('expense', 'ООО «Техноснаб»', 'Комплектующие по счёту № 519', '−107 850'),
    ] },
    { date: '2026-11-03', cells: [
      operation('income', 'АО «Парус»', 'Оплата поставки по накладной № 71', '+244 910', ',60 ₽'),
      operation('card', 'АЗС «Газпромнефть»', 'Заправка служебного автомобиля', '−4 325', ',12 ₽'),
      operation('expense', 'ООО «Дата Сервис»', 'Хостинг и резервное копирование', '−9 680'),
      operation('income', 'ООО «Линия»', 'Возврат по акту сверки', '+15 340', ',50 ₽', rubleOnly ? reserveAccount : ruble),
      operation('expense', 'ИП Соколова Мария Игоревна', 'Подготовка иллюстраций', '−28 000', undefined, rubleOnly ? reserveAccount : ruble),
    ] },
  ].map(({ date, cells }) => ({
    date,
    cells: cells.map((cell) => rubleOnly && cell.accountSuffix === ruble.suffix ? { ...cell, account: sMainAccountName } : cell),
  }))
}

export const operationDays = buildOperationDays(false)
export const sOperationDays = buildOperationDays(true)

export function operationTotals(days: OperationDay[], defaultCurrency = '₽') {
  const totals = new Map<string, { expenses: number; income: number }>()
  for (const { cells } of days) {
    for (const { amount, amountSuffix, variant } of cells) {
      const currency = amountSuffix.trim().slice(-1)
      const value = Number((amount + amountSuffix).replace(/[^\d,]/g, '').replace(',', '.'))
      const total = totals.get(currency) ?? { expenses: 0, income: 0 }
      total[variant === 'income' ? 'income' : 'expenses'] += Math.round(value * 100)
      totals.set(currency, total)
    }
  }
  if (totals.size === 0) totals.set(defaultCurrency, { expenses: 0, income: 0 })
  return Array.from(totals)
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const periodFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: 'UTC' })

export const operationDateLabel = (date: string) => dateFormat.format(new Date(date))

export function operationPeriodLabel(days: OperationDay[]) {
  const firstDate = days[0]?.date
  if (!firstDate || days.some(({ date }) => date.slice(0, 7) !== firstDate.slice(0, 7))) return 'За всё время'
  const month = periodFormat.format(new Date(firstDate))
  return month.charAt(0).toLocaleUpperCase('ru-RU') + month.slice(1)
}
