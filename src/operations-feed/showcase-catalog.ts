export type OperationStatus = 'pending' | 'error' | 'receipt';

export interface OperationAvatar {
  readonly icon?: string;
  readonly image?: string;
  readonly background?: string;
  readonly backgroundImage?: string;
  readonly paleBackground?: string;
  readonly iconColor?: string;
}

export interface OperationCellData {
  readonly title?: string;
  readonly counterpartyNameMissing?: boolean;
  readonly description?: string;
  readonly amount?: string;
  readonly account?: string;
  readonly avatar?: OperationAvatar;
  readonly amountTone?: 'positive' | 'negative';
  readonly status?: readonly OperationStatus[];
  readonly badge?: string;
  readonly skeleton?: boolean;
}

interface CatalogItem extends OperationCellData {
  readonly node: string;
  readonly label?: string;
  readonly note?: string;
  readonly noteLink?: string;
  readonly date?: string;
}

export interface CatalogGroup {
  readonly title: string;
  readonly items: readonly CatalogItem[];
}

const rubleFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function randomRubleAmount(key: string, original: string): string {
  const hash = Array.from(key).reduce((value, char) =>
    Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const minimum = 9_900;
  const maximum = 1_293_823_978;
  // Sample across orders of magnitude so the catalogue includes both short and long amounts.
  const position = hash / 0xffffffff;
  const kopecks = Math.floor(minimum * (maximum / minimum) ** position);
  const amount = (kopecks % 100 === 0 ? kopecks + 1 : kopecks) / 100;
  return `${original.startsWith('+') ? '+' : '−'}${rubleFormatter.format(amount)} ₽`;
}

function withRandomRubles(groups: readonly CatalogGroup[]): readonly CatalogGroup[] {
  return groups.map(group => ({
    ...group,
    items: group.items.map(item => item.amount
      ? {...item, amount: randomRubleAmount(item.node, item.amount)}
      : item),
  }));
}

export const figmaFile = 'https://www.figma.com/design/rmXQhNh8lyQNS1JuZ3d13j';

const ownAccountsPaleBackground = "var(--tui-brand-element-t-business-pale)";

const avatars = {
  budget: {icon: "variants/budget.svg", background: "var(--tui-chart-categorical-19)"},
  refund: {icon: "variants/refund.svg", background: "var(--tui-chart-categorical-25)"},
  yandexEda: {image: "variants/yandex-eda.jpg"},
  payroll: {icon: "variants/payroll.svg", background: "var(--tui-chart-categorical-17)"},
  selfEmployed: {icon: "variants/self-employed.svg", background: "var(--tui-chart-categorical-26)"},
  shareholder: {icon: "variants/shareholder.svg", background: "var(--tui-chart-categorical-10)"},
  businessPayout: {icon: "variants/briefcase.svg", background: "var(--tui-chart-categorical-21)"},
  bankIncome: {icon: "variants/bank-income.svg", background: "var(--tui-chart-categorical-12)"},
  other: {icon: "variants/other.svg", background: "var(--tui-background-neutral-1)"},
  onlineAcquiring: {icon: "variants/online-acquiring.svg", background: "var(--tui-chart-categorical-13)"},
  credit: {icon: "variants/credit.svg", background: "var(--tui-chart-categorical-24)"},
  outgoingCounterparty: {icon: "variants/briefcase.svg", background: "var(--tui-chart-categorical-02)"},
  incomingCounterparty: {icon: "variants/briefcase.svg", background: "var(--tui-chart-categorical-20)"},
  fastPayments: {icon: "variants/fast-payments.svg", background: "var(--tui-background-neutral-1)"},
  cardToCard: {icon: "variants/card-to-card.svg", background: "var(--tui-chart-categorical-18)", iconColor: "var(--tui-text-primary-on-dark)"},
  cash: {icon: "variants/cash.svg", background: "var(--tui-chart-categorical-21)"},
  tBank: {image: "variants/t-bank.png"},
  qiwi: {image: "variants/qiwi.png"},
  tax: {icon: "variants/tax.svg", background: "var(--tui-chart-categorical-08)", iconColor: "var(--tui-text-primary-on-dark)"},
  bill: {icon: "variants/bill.svg", background: "var(--tui-background-neutral-1)", iconColor: "var(--tui-text-action)"},
  mts: {image: "variants/mts.svg", background: "#ff0032"},
  ownAccount: {icon: "variants/t-bank-shield.svg", backgroundImage: "variants/own-accounts-background.png", paleBackground: ownAccountsPaleBackground},
  ownAccountTransfer: {icon: "variants/own-accounts-shield.svg", backgroundImage: "variants/own-accounts-background.png", paleBackground: ownAccountsPaleBackground},
  ownAccounts: {image: "variants/own-accounts-background.png", paleBackground: ownAccountsPaleBackground},
  transferToSelf: {icon: "variants/transfer-to-self.svg", background: "var(--tui-chart-categorical-04)", iconColor: "var(--tui-text-primary-on-dark)"},
  digitalRuble: {image: "variants/digital-ruble.svg"},
  alfaBank: {image: "variants/alfa-bank.svg"},
  cardPurchase: {icon: "variants/card-purchase.svg", background: "var(--tui-chart-categorical-13)", iconColor: "var(--tui-text-primary-on-dark)"},
  merchantAcquiring: {icon: "variants/merchant-acquiring.svg", background: "var(--tui-chart-categorical-15)"},
  bankFee: {icon: "variants/bank-fee.svg", background: "var(--tui-chart-categorical-21)", iconColor: "var(--tui-text-primary-on-dark)"},
  fine: {icon: "variants/fine.svg", background: "var(--tui-chart-categorical-03)"},
  outgoingTransferMarker: {icon: "variants/transfer-marker.svg", background: "#a381ff"},
  cardMarker: {icon: "variants/card-marker.svg", background: "#ffb74c", iconColor: "var(--tui-text-primary-on-dark)"},
  incomingTransferMarker: {icon: "variants/transfer-marker.svg", background: "#81c785"},
  detailedTransfer: {icon: "variants/detailed-transfer.svg", background: "var(--tui-chart-categorical-02)"},
  detailedCredit: {icon: "variants/detailed-credit.svg", background: "var(--tui-chart-categorical-04)"},
  wildberries: {image: "variants/wildberries.png"},
} as const satisfies Record<string, OperationAvatar>;

export const pilotOperation = {
  node: "I15099:19473;15098:82135",
  title: "Платеж контрагенту",
  counterpartyNameMissing: true,
  amount: "−50 000,34 ₽",
  description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00",
  account: "Рублевый основной",
  note: "Не подтянули имя контрагента",
  avatar: avatars.outgoingCounterparty,
} as const;

export const operationCategories = withRandomRubles([
  {
    title: "Бюджет",
    items: [
      {node: "I15098:75590;15098:82135", title: "Платеж в бюджет", amount: "−50 000,34 ₽", description: "Бюджет • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00 Без налога (НДС) НДС не облагается", account: "Рублевый основной", note: "Не смогли подтянуть название бюдж. организации", avatar: avatars.budget},
      {node: "I15098:75590;15098:83292", title: "Управление Федерального казначейства по Республике Ингушетия (Межрайон", amount: "−50 000,34 ₽", description: "Бюджет • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00 Без налога (НДС) НДС не облагается", account: "Рублевый основной", note: "Подтянули название бюдж. организации", avatar: avatars.budget},
    ],
  },
  {
    title: "Возвраты",
    items: [
      {node: "I15098:85161;15098:82135", title: "Возврат по операции", amount: "+50 000,34 ₽", description: "Возвраты • Возврат средств по операции оплаты DBDESIGNER.NET AUSTIN USA", account: "Рублевый основной", note: "Не знаем имя и лого мерчанта", avatar: avatars.refund, amountTone: "positive"},
      {node: "I15098:85161;15098:83292", title: "DBDESIGNER.NET", amount: "+50 000,34 ₽", description: "Возвраты • Возврат средств по операции оплаты DBDESIGNER.NET AUSTIN USA", account: "Рублевый основной", note: "Знаем имя мерчанта", avatar: avatars.refund, amountTone: "positive"},
      {node: "I15098:85161;15098:83622", title: "YANDEX.EDA", amount: "+50 000,34 ₽", description: "Возвраты • Возврат средств по операции оплаты YANDEX EDA", account: "Рублевый основной", note: "Знаем имя и лого мерчанта", avatar: avatars.yandexEda, amountTone: "positive"},
    ],
  },
  {
    title: "Выплаты",
    items: [
      {node: "I15098:85441;15461:60590", title: "Выплата сотрудникам", amount: "−50 000,34 ₽", description: "Выплаты • Выплата согласно реестру №1234", account: "Рублевый основной", note: "Зарплата сотрудникам мультиреестр (внутри и межбанк) · На конец июля 2025 не реализовано", avatar: avatars.payroll},
      {node: "I15098:85441;15098:82135", title: "Выплата сотрудникам", amount: "−50 000,34 ₽", description: "Выплаты", account: "Рублевый основной", note: "Зарплата сотрудникам внутрибанк (всегда реестром)", avatar: avatars.payroll},
      {node: "I15098:85441;15098:83292", title: "Выплата сотруднику", amount: "−50 000,34 ₽", description: "Выплаты • {VO21100} Оплата по договору согласно реестру №292 от 12.08.2022", account: "Рублевый основной", note: "Не смогли подтянуть имя получателя", avatar: avatars.payroll},
      {node: "I15098:85441;15098:83622", title: "Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Выплаты • {VO21100} Оплата по договору согласно реестру №292 от 12.08.2022", account: "Рублевый основной", note: "Зарплата одному сотруднику межбанк (всегда вне реестра)", avatar: avatars.payroll},
      {node: "I15098:85441;15098:83864", title: "Выплата самозанятому", amount: "−50 000,34 ₽", description: "Выплаты • {VO21100} Оплата по договору согласно реестру №292 от 12.08.2022", account: "Рублевый основной", note: "Не смогли подтянуть имя самозанятого", avatar: avatars.selfEmployed},
      {node: "I15098:85441;15099:2313", title: "Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Выплаты • {VO21100} Оплата по договору согласно реестру №292 от 12.08.2022", account: "Рублевый основной", note: "Выплата самозанятому", avatar: avatars.selfEmployed},
      {node: "I15098:85441;15099:25978", title: "Выплата акционеру", amount: "−50 000,34 ₽", description: "Выплаты • {VO21100} Оплата по договору согласно реестру №292 от 12.08.2022", account: "Рублевый основной", note: "Не смогли подтянуть имя акционера", avatar: avatars.shareholder},
      {node: "I15098:85441;15099:25983", title: "Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Выплаты • {VO21100} Оплата по договору согласно реестру №292 от 12.08.2022", account: "Рублевый основной", note: "Выплата акционеру", avatar: avatars.shareholder},
      {node: "I15098:85441;15099:25988", title: "Выплата ИП", amount: "−50 000,34 ₽", description: "Выплаты • {VO21100} Оплата по договору согласно реестру №292 от 12.08.2022", account: "Рублевый основной", note: "Не смогли подтянуть имя ИП", avatar: avatars.businessPayout},
      {node: "I15098:85441;15101:9067", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Выплаты • {VO21100} Оплата по договору согласно реестру №292 от 12.08.2022", account: "Рублевый основной", note: "Выплата ИП", avatar: avatars.businessPayout},
    ],
  },
  {
    title: "Доходы от банка",
    items: [
      {node: "I15099:2767;15098:82135", title: "Проценты на остаток по счету", amount: "+50 000,34 ₽", description: "Доходы от банка", account: "Рублевый основной", avatar: avatars.bankIncome, amountTone: "positive"},
      {node: "I15099:2767;15098:83292", title: "Проценты по овернайту", amount: "+50 000,34 ₽", description: "Доходы от банка", account: "Рублевый основной", avatar: avatars.bankIncome, amountTone: "positive"},
      {node: "I15099:2767;15098:83622", title: "Проценты по депозиту", amount: "+50 000,34 ₽", description: "Доходы от банка", account: "Рублевый основной", avatar: avatars.bankIncome, amountTone: "positive"},
    ],
  },
  {
    title: "Другое",
    items: [
      {node: "I15099:18001;15098:82135", title: "[Название операции/Имя контрагента]", amount: "−50 000,34 ₽", description: "Другое • Назначение", account: "Рублевый основной", note: "Операции, которые не попали ни в одну из категорий", avatar: avatars.other},
      {node: "I15099:18001;15098:83292", title: "[Название операции/Имя контрагента]", amount: "+50 000,34 ₽", description: "Другое • Назначение", account: "Рублевый основной", avatar: avatars.other, amountTone: "positive"},
    ],
  },
  {
    title: "Интернет-эквайринг",
    items: [
      {node: "I15099:18206;15098:82135", title: "Возмещение по интернет-эквайрингу", amount: "+50 000,34 ₽", description: "Интернет-эквайринг", account: "Рублевый основной", avatar: avatars.onlineAcquiring, amountTone: "positive"},
    ],
  },
  {
    title: "Кредиты",
    items: [
      {node: "I15099:18463;15098:82135", title: "Платеж по кредиту", amount: "−50 000,34 ₽", description: "Кредиты • Назначение", account: "Рублевый основной", avatar: avatars.credit},
      {node: "I15099:18463;15098:83292", title: "Получение кредита", amount: "+50 000,34 ₽", description: "Кредиты • Назначение", account: "Рублевый основной", note: "Комментарий", avatar: avatars.credit, amountTone: "positive"},
    ],
  },
  {
    title: "Контрагенты",
    items: [
      pilotOperation,
      {node: "I15099:19473;15098:83292", title: "Платеж от контрагента", counterpartyNameMissing: true, amount: "+50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", note: "Не подтянули имя контрагента", avatar: avatars.incomingCounterparty, amountTone: "positive"},
      {node: "I15099:19473;15098:83622", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", note: "Платеж юрлицу по реквизитам", avatar: avatars.outgoingCounterparty},
      {node: "I15099:19473;15098:83864", title: "ИП Константинопольский Константин Константинович", amount: "+50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", note: "Входящий от юрлица", avatar: avatars.incomingCounterparty, amountTone: "positive"},
      {node: "I15099:19473;15099:25983", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", note: "Исходящий платеж СБП b2b", avatar: avatars.fastPayments},
      {node: "I15099:19473;15099:25988", title: "ИП Константинопольский Константин Константинович", amount: "+50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", note: "Входящий платеж СБП b2b", avatar: avatars.fastPayments, amountTone: "positive"},
      {node: "I15099:19473;15101:9067", title: "Петр П.", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", note: "Исходящий платеж СБП b2c (по телефону)", avatar: avatars.fastPayments},
      {node: "I15099:19473;15103:47643", title: "Перевод с карты на карту", amount: "−50 000,34 ₽", description: "Контрагенты", account: "Рублевый основной", note: "Перевод с карты на карту c2c", avatar: avatars.cardToCard},
    ],
  },
  {
    title: "Наличные",
    items: [
      {node: "I15101:10245;15098:82135", title: "Снятие наличных", amount: "−50 000,34 ₽", description: "Наличные • Снятие наличных. ОТП Банк, 3171 Уфа Россия", account: "Рублевый основной", note: "Не знаем лого владельца банкомата", avatar: avatars.cash},
      {node: "I15101:10245;15098:83292", title: "Пополнение наличными", amount: "+50 000,34 ₽", description: "Наличные • Пополнение наличными. ОТП Банк, 3171 Уфа Россия", account: "Рублевый основной", note: "Комментарий", avatar: avatars.cash, amountTone: "positive"},
      {node: "I15101:10245;15099:2313", title: "Снятие наличных", amount: "−50 000,34 ₽", description: "Наличные • Снятие наличных. Т-Банк, 3171 Уфа Россия", account: "Рублевый основной", note: "Знаем лого владельца банкомата", avatar: avatars.tBank},
      {node: "I15101:10245;15099:25978", title: "Пополнение наличными", amount: "+50 000,34 ₽", description: "Наличные • Пополнение наличными. Т-Банк, 3171 Уфа Россия", account: "Рублевый основной", note: "Знаем лого владельца банкомата", avatar: avatars.tBank, amountTone: "positive"},
      {node: "I15101:10245;15099:25983", title: "Пополнение кошелька", amount: "−50 000,34 ₽", description: "Наличные", account: "Рублевый основной", note: "Пополнение эл. кошелька — не знаем лого и имя мерчанта", avatar: avatars.cash},
      {node: "I15101:10245;15099:25988", title: "Qiwi", amount: "−50 000,34 ₽", description: "Наличные", account: "Рублевый основной", note: "Пополнение эл. кошелька — знаем лого и имя мерчанта", avatar: avatars.qiwi},
    ],
  },
  {
    title: "Налоговая",
    items: [
      {node: "I15101:13866;15098:82135", title: "Платеж в налоговую", amount: "−50 000,34 ₽", description: "Налоговая • 650904207102//0//Единый налоговый платеж", account: "Рублевый основной", note: "Не смогли подтянуть название налоговой", avatar: avatars.tax},
      {node: "I15101:13866;15098:83292", title: "Казначейство России (ФНС России)", amount: "−50 000,34 ₽", description: "Налоговая • 650904207102//0//Единый налоговый платеж", account: "Рублевый основной", avatar: avatars.tax},
    ],
  },
  {
    title: "Оплата услуг",
    items: [
      {node: "I15101:14108;15098:82135", title: "Ростелеком +7 989 898‑67‑67", amount: "−50 000,34 ₽", description: "Оплата услуг", account: "Рублевый основной", note: "Не знаем лого мерчанта", avatar: avatars.bill},
      {node: "I15101:14108;15098:83292", title: "МТС +7 989 898‑67‑67", amount: "−50 000,34 ₽", description: "Оплата услуг", account: "Рублевый основной", avatar: avatars.mts},
    ],
  },
  {
    title: "Переводы между своими счетами в Т-Бизнесе",
    items: [
      {node: "I15101:15645;15461:44456", title: "Перевод между своими счетами", amount: "+50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый дополнительный", note: "Пока не поняли, какая конкретно это операция перевода", avatar: avatars.ownAccount, amountTone: "positive"},
      {node: "I15101:15645;15461:60590", title: "Перевод между своими счетами", amount: "−50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Пока не поняли, какая конкретно это операция перевода", avatar: avatars.ownAccount},
      {node: "I15101:15645;15098:82135", title: "Перевод между рублевыми счетами", amount: "+50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый дополнительный", note: "Cчет, на который перевели деньги", avatar: avatars.ownAccountTransfer, amountTone: "positive"},
      {node: "I15101:15645;15098:83292", title: "Перевод между рублевыми счетами", amount: "−50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Cчет, с которого перевели деньги", avatar: avatars.ownAccountTransfer},
      {node: "I15101:15645;15098:83622", title: "Обмен валют", amount: "+50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый дополнительный", note: "Любой счет, на который перевели деньги", avatar: avatars.ownAccountTransfer, amountTone: "positive"},
      {node: "I15101:15645;15099:2313", title: "Пополнение депозита", amount: "−50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Счет, с которого перевели деньги на депозит", avatar: avatars.ownAccount},
      {node: "I15101:15645;15099:25978", title: "Вывод с депозита", amount: "+50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Счет, на который поступили деньги с депозита", avatar: avatars.ownAccounts, amountTone: "positive"},
      {node: "I15101:15645;15099:25983", title: "Закрытие депозита", amount: "+50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Счет, на который поступили деньги с депозита", avatar: avatars.ownAccountTransfer, amountTone: "positive"},
      {node: "I15101:15645;15099:25988", title: "Пополнение брокерского счета", amount: "−50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Счет, с которого перевели деньги с брок. счета", avatar: avatars.ownAccounts},
      {node: "I15101:15645;15101:9067", title: "Вывод с брокерского счета", amount: "+50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Счет, на который вывели деньги с брок. счета", avatar: avatars.ownAccount, amountTone: "positive"},
      {node: "I15101:15645;15103:47643", title: "Пополнение овернайта", amount: "+50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Счет овернайта", note: "Счет овернайта", avatar: avatars.ownAccount, amountTone: "positive"},
      {node: "I15101:15645;15103:48758", title: "Пополнение овернайта", amount: "−50 000,34 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Счет, с которого перевели на овернайт", avatar: avatars.ownAccount},
      {node: "I15101:15645;15103:50572", title: "Возврат с овернайта", amount: "+50 500,55 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Рублевый основной", note: "Счет, на который пришли деньги с овернайта с процентами", avatar: avatars.ownAccount, amountTone: "positive"},
      {node: "I15101:15645;15103:52675", title: "Возврат с овернайта", amount: "−50 500,55 ₽", description: "Переводы между своими счетами в Т-Бизнесе", account: "Счет овернайта", note: "Счет овернайта, с которого утром списали деньги с процентами", avatar: avatars.ownAccount},
    ],
  },
  {
    title: "Переводы себе",
    items: [
      {node: "I15103:56356;15098:82135", title: "Перевод в другой банк", amount: "−50 000,34 ₽", description: "Переводы себе • Перевод собственных средств. НДС не облагается", account: "Рублевый основной", note: "Не знаем лого и название банка", avatar: avatars.transferToSelf},
      {node: "I15103:56356;15098:83292", title: "Перевод из другого банка", amount: "+50 500,55 ₽", description: "Переводы себе • Перевод собственных средств. НДС не облагается", account: "Рублевый основной", note: "Не знаем лого и название банка", avatar: avatars.transferToSelf, amountTone: "positive"},
      {node: "I15103:56356;15098:83622", title: "Перевод на Т-Банк", amount: "−50 000,34 ₽", description: "Переводы себе • Перевод собственных средств. НДС не облагается", account: "Рублевый основной", note: "Только для Т-Банка - пишем со склонением", avatar: avatars.tBank},
      {node: "I15103:56356;15098:83864", title: "Перевод из Т-Банка", amount: "+50 500,55 ₽", description: "Переводы себе • Перевод собственных средств. НДС не облагается", account: "Рублевый основной", note: "Только для Т-Банка - пишем со склонением", avatar: avatars.tBank, amountTone: "positive"},
      {node: "I15103:56356;15099:2313", title: "Пополнение счета цифрового рубля", amount: "−50 000,34 ₽", description: "Переводы себе • Перевод собственных средств. НДС не облагается", account: "Рублевый основной", note: "Операции с ЦР", avatar: avatars.digitalRuble},
      {node: "I15103:56356;15099:25978", title: "Вывод со счета цифрового рубля", amount: "+50 500,55 ₽", description: "Переводы себе • Перевод собственных средств. НДС не облагается", account: "Рублевый основной", note: "Операции с ЦР", avatar: avatars.digitalRuble, amountTone: "positive"},
      {node: "I15103:56356;15099:25983", title: "[Название банка]", amount: "−50 000,34 ₽", description: "Переводы себе • Перевод собственных средств. НДС не облагается", account: "Рублевый основной", note: "Другие банки, убираем склонения", avatar: avatars.transferToSelf},
      {node: "I15103:56356;15099:25988", title: "[Название банка]", amount: "+50 500,55 ₽", description: "Переводы себе • Перевод собственных средств. НДС не облагается", account: "Рублевый основной", note: "Знаем лого банка, убираем склонения", avatar: avatars.alfaBank, amountTone: "positive"},
    ],
  },
  {
    title: "Покупки по карте",
    items: [
      {node: "I15103:62190;15098:82135", title: "Покупка по карте", amount: "−50 000,34 ₽", description: "Интернет-магазины • Оплата в DBDESIGNER.NET AUSTIN USA", account: "Рублевый основной", note: "Не знаем имя и лого мерчанта", avatar: avatars.cardPurchase},
      {node: "I15103:62190;15098:83292", title: "DBDESIGNER.NET", amount: "−50 000,34 ₽", description: "Интернет-магазины • Оплата в DBDESIGNER.NET AUSTIN USA", account: "Рублевый основной", note: "Не знаем лого мерчанта", avatar: avatars.cardPurchase},
      {node: "I15103:62190;15098:83622", title: "YANDEX.EDA", amount: "−50 000,34 ₽", description: "Экосистема Яндекс • Оплата в YANDEX.EDA MOSKVA RUS", account: "Рублевый основной", note: "Знаем имя и лого мерчанта", avatar: avatars.yandexEda},
    ],
  },
  {
    title: "Торговый эквайринг",
    items: [
      {node: "I15103:64589;15098:82135", title: "Возмещение по торговому эквайрингу", amount: "+50 000,34 ₽", description: "Торговый эквайринг", account: "Рублевый основной", avatar: avatars.merchantAcquiring, amountTone: "positive"},
    ],
  },
  {
    title: "Услуги банка",
    items: [
      {node: "I15116:99675;15098:82135", title: "Комиссия", amount: "−50 000,34 ₽", description: "Услуги банка", account: "Рублевый основной", avatar: avatars.bankFee, note: "Описания всех комиссий", noteLink: "https://wiki.tcsbank.ru/pages/viewpage.action?pageId=3863926866"},
    ],
  },
  {
    title: "Штрафы",
    items: [
      {node: "I15116:9289;15098:82135", title: "Штраф за просроченный платеж по кредиту", amount: "−50 000,34 ₽", description: "Штрафы", account: "Рублевый основной", avatar: avatars.fine},
      {node: "I15116:9289;15098:83292", title: "Штраф за просроченный платеж по овердарфту", amount: "−50 000,34 ₽", description: "Штрафы", account: "Рублевый основной", avatar: avatars.fine},
    ],
  },
]);

export const desktopExamples = withRandomRubles([
  {
    title: "Ячейки операций",
    items: [
      {node: "15193:41201", label: "Скелетон", skeleton: true},
      {node: "15193:27785", label: "Списание", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty},
      {node: "15193:27819", label: "Поступление", title: "ИП Константинопольский Константин Константинович", amount: "+50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.incomingCounterparty, amountTone: "positive"},
      {node: "15279:45285", label: "На авторизации или на исполнении", title: "УФК по Сахалинской области (Управление ФНС России по Сахалинской обла", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty, status: ["pending"]},
      {node: "15279:45457", label: "Ошибка", title: "УФК по Сахалинской области (Управление ФНС России по Сахалинской обла", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty, amountTone: "negative", status: ["error"]},
      {node: "15822:43990", label: "Операция с чеком", title: "УФК по Сахалинской области (Управление ФНС России по Сахалинской обла", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty, status: ["receipt"]},
      {node: "16100:20326", label: "Операция с чеком и в авторизации", title: "УФК по Сахалинской области (Управление ФНС России по Сахалинской об", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty, status: ["pending","receipt"]},
      {node: "15193:41421", label: "Название операции", title: "УФК по Сахалинской области (Управление ФНС России по Сахалинской облас", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", note: "Зависит от категории", avatar: avatars.outgoingCounterparty},
      {node: "15213:76458", label: "Сумма в рублях", title: "УФК по Сахалинской области (Управление ФНС России по Сахалинской облас", amount: "−50 000 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty},
      {node: "15213:76520", label: "Сумма с копейками", title: "УФК по Сахалинской области (Управление ФНС России по Сахалинской облас", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty},
      {node: "15193:41095", label: "Назначение", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty},
      {node: "15193:41118", label: "Длинное назначение", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Авансовый платеж за 1 квартал 2021 года по налогу, взимаемому с налогоплательщиков, выбравших в качестве объекта налогообложения доходы (21", account: "Рублевый основной", note: "Не длиннее двух строк, остальное уводим в фейд. Отображение зависит от категории", avatar: avatars.outgoingCounterparty},
      {node: "15193:41142", label: "Счёт списания", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", note: "Отображается только если у пользователя открыто больше одного счета", avatar: avatars.outgoingCounterparty},
      {node: "15193:41372", label: "Длинное название счёта", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый счет основн", note: "Максимальная ширина строки со счетом — 140px", avatar: avatars.outgoingCounterparty},
      {node: "15193:41322", label: "Ячейка без счёта", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", avatar: avatars.outgoingCounterparty},
      {node: "15213:25813", label: "Дата операции — Сегодня", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty, date: "Сегодня"},
      {node: "15213:25890", label: "Дата операции — Вчера", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty, date: "Вчера"},
      {node: "15213:25918", label: "Дата операции — 18 марта", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty, date: "18 марта"},
      {node: "15213:25945", label: "Дата операции — 18 марта 2024", title: "ИП Константинопольский Константин Константинович", amount: "−50 000,34 ₽", description: "Контрагенты • Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00", account: "Рублевый основной", avatar: avatars.outgoingCounterparty, date: "18 марта 2024"},
    ],
  },
  {
    title: "Добавляем номер ПД в ячейки",
    items: [
      {node: "19260:7535", label: "Без номера ПД", title: "Покупка по карте", description: "Оплата картой", amount: "−20,00 ₽", account: "Рублевый счет", avatar: avatars.cardMarker},
      {node: "19260:7552", label: "Без номера ПД", title: "ИП Иванов Иван Иванович", description: "Переводы  •  Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00 Без налога (НДС) НДС не облагается", amount: "−5,00 ₽", account: "Рублевый счет", avatar: avatars.outgoingTransferMarker},
      {node: "19260:7553", label: "Без номера ПД", title: "ИП Иванов Иван Иванович", description: "Переводы  •  Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00 Без налога (НДС) НДС не облагается", amount: "+20,00 ₽", account: "Рублевый счет", avatar: avatars.incomingTransferMarker, amountTone: "positive"},
    ],
  },
  {
    title: "Детализация суммы",
    items: [
      {node: "19931:72721", label: "Детализация +1", title: "ИП Иванов Иван Иванович", description: "Переводы  •  № 12345  •  Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00 Без налога (НДС) НДС не облагается", amount: "–1 000,01 ₽", account: "Рублевый счет", avatar: avatars.detailedTransfer, badge: "+1"},
      {node: "19931:72840", label: "Детализация +20", title: "Платеж по кредиту", description: "Кредиты  •  Погашение задолженности по кредиту", amount: "–1 000,01 ₽", account: "Рублевый счет", avatar: avatars.detailedCredit, badge: "+20"},
      {node: "19931:72881", label: "Детализация +1", title: "WILDBERRIES", description: "Оплата картой  •  Отражение операции оплаты по карте номер 2200...8890 wildberries.ru v.Koledino RUS. Договор 7076429207", amount: "–1 000,01 ₽", account: "Рублевый счет", avatar: avatars.wildberries, badge: "+1"},
      {node: "19932:73864", label: "Детализация +1", title: "ИП Иванов Иван Иванович", description: "Переводы  •  № 12345  •  Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00 Без налога (НДС) НДС не облагается", amount: "–1 000,01 ₽", account: "Рублевый счет", avatar: avatars.detailedTransfer, badge: "+1"},
      {node: "19932:73895", label: "Детализация +99", title: "ИП Иванов Иван Иванович", description: "Переводы  •  № 12345  •  Оплата по договору дог. №К2Л25 от 28.12.2017 г. Сумма 5000-00 Без налога (НДС) НДС не облагается", amount: "–1 000,01 ₽", account: "Рублевый счет", note: "Максимум показываем +99", avatar: avatars.detailedTransfer, badge: "+99"},
    ],
  },
]);
