interface PaymentType {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly PaymentType[];
}

const paymentTypes: readonly PaymentType[] = [
  {id: 'counterparties', label: 'Контрагенты', children: [
    {id: 'counterparty-rub', label: 'В рублях'},
    {id: 'counterparty-foreign', label: 'В валюте'},
  ]},
  {id: 'budget', label: 'Бюджет', children: [
    {id: 'tax', label: 'Налоговая'},
    {id: 'insurance', label: 'Страховые взносы'},
    {id: 'other-budget', label: 'Другие платежи'},
  ]},
  {id: 'own-accounts', label: 'Переводы между своими счетами', children: [
    {id: 'own-tbusiness', label: 'В Т‑Бизнесе'},
    {id: 'own-other-bank', label: 'В другой банк'},
    {id: 'own-holding', label: 'В холдинге'},
  ]},
  {id: 'payouts', label: 'Выплаты'},
  {id: 'sbp', label: 'Переводы через СБП', children: [
    {id: 'sbp-person', label: 'Физлицу по номеру телефона'},
    {id: 'sbp-company', label: 'Юрлицу по ссылке или QR‑коду'},
  ]},
  {id: 'card', label: 'Переводы на карту', children: [
    {id: 'card-tbank', label: 'Физлицу в Т‑Банк'},
    {id: 'card-to-card', label: 'С карты на карту'},
  ]},
  {id: 'services', label: 'Оплата услуг'},
  {id: 'unspecified', label: 'Не указано'},
];

export const paymentTypeOptions = paymentTypes.flatMap(type => [
  {...type, nested: false, values: type.children?.map(child => child.id) ?? [type.id]},
  ...(type.children ?? []).map(child => ({...child, nested: true, values: [child.id]})),
]);

export function paymentTypeName(id: string): string {
  return paymentTypeOptions.find(option => option.id === id)?.label ?? '';
}

export function homePaymentType(category: string, currency: string): string {
  switch (category) {
    case 'Контрагенты': return currency === 'RUB' ? 'counterparty-rub' : 'counterparty-foreign';
    case 'Налоговая': return 'tax';
    case 'Бюджет': return 'other-budget';
    case 'Переводы между своими счетами в Т-Бизнесе': return 'own-tbusiness';
    case 'Выплаты': return 'payouts';
    case 'Оплата услуг': return 'services';
    default: return 'unspecified';
  }
}
