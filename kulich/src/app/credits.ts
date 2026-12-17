export type CreditOffer = {
  title: string
  titleBreak?: number
  description: string
  amount?: string
  art: string
  x: number
  y: number
  width: number
  height: number
  crop?: 'factoring' | 'guarantee' | 'insurance'
}

export type ActiveCredit = {
  name: string
  principal: number
  outstanding: number
  payment: number
  date: string
  overdue?: boolean
}

export const activeCredits: ActiveCredit[] = [
  { name: 'Оборотный кредит', principal: 1500000, outstanding: 306000, payment: 215500, date: '2026-11-26' },
  { name: 'Кредит на длительный срок', principal: 3500000, outstanding: 2760000.04, payment: 95400, date: '2026-11-19' },
  { name: 'Инвестиционный кредит', principal: 2000000, outstanding: 1200000, payment: 80350, date: '2026-11-24' },
  { name: 'Кредитная линия', principal: 1000000, outstanding: 780000, payment: 58300, date: '2026-11-15' },
]

const sCreditDates: Record<string, string> = {
  'Инвестиционный кредит': '2026-12-02',
  'Кредитная линия': '2026-12-05',
  'Кредит на длительный срок': '2026-12-09',
  'Оборотный кредит': '2026-12-16',
}

export const sActiveCredits = activeCredits.map((credit) => ({
  ...credit,
  date: sCreditDates[credit.name],
  payment: credit.name === 'Инвестиционный кредит' ? 101580 : credit.payment,
}))

export const preapprovedLimit = 2000000

export const creditApplications = [
  { title: 'К подписанию', name: 'Оборотный кредит', icon: 'sign.svg', text: 'Заявка на оборотный кредит готова к подписанию. Подписание в прототипе не подключено.' },
  { title: 'В обработке', name: 'Кредитная линия под госконтракт', icon: 'processing.svg', text: 'Заявка на кредитную линию под госконтракт находится в обработке.' },
]

export const creditOfferGroups: { title: string; items: CreditOffer[] }[] = [
  { title: 'Одобрили для вас', items: [
    { title: 'Кредитная линия на госконтракт', titleBreak: 'Кредитная линия'.length, description: 'До 5 лет · Без залога', amount: '10 000 000 ₽', art: 'approved-contract.png', x: 24, y: 164, width: 277, height: 212 },
    { title: 'Возобновляемая кредитная линия', titleBreak: 'Возобновляемая'.length, description: 'До 5 лет · Без залога', amount: '5 000 000 ₽', art: 'approved-line.png', x: 24, y: 176, width: 276, height: 212 },
  ] },
  { title: 'Пополнение оборотов', items: [
    { title: 'Кредитная карта', description: 'Платите, только когда берете деньги', art: 'credit-card.png', x: 0, y: 149, width: 325, height: 345 },
    { title: 'Факторинг', description: 'Получите деньги за поставленные товары или услуги до оплаты от клиентов', art: 'factoring.png', x: 0, y: 162, width: 324, height: 237, crop: 'factoring' },
  ] },
  { title: 'Инвестиции', items: [
    { title: 'Кредит на длительный срок', description: 'Для крупных трат: строительства, открытия новых точек или закупки оборудования', art: 'long-term.png', x: 16, y: 160, width: 330, height: 242 },
    { title: 'Лизинг', description: 'Авто, спецтехники, оборудования и недвижимости', art: 'leasing.png', x: 26.5, y: 172, width: 276, height: 212 },
  ] },
  { title: 'Целевые продукты', items: [
    { title: 'Кредитная линия на госконтракт', description: 'По 44-ФЗ и 223-ФЗ', art: 'government.png', x: 16, y: 151, width: 292, height: 225 },
    { title: 'Кредитная линия под строительство', description: 'Финансируем поэтапно — деньги на счет по мере готовности работ', art: 'construction.png', x: 23, y: 170, width: 279, height: 214 },
  ] },
  { title: 'Гарантии', items: [
    { title: 'Банковские гарантии', description: 'Выдадим за 24 часа — даже при срочных тендерах', art: 'guarantee.png', x: 1, y: 152, width: 323, height: 238, crop: 'guarantee' },
    { title: 'Страхование', description: 'Подберем программу под ваш вид деятельности', art: 'insurance.png', x: -12, y: 157, width: 349, height: 245, crop: 'insurance' },
  ] },
]
