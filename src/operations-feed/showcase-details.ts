import type {OperationCellData} from './showcase-catalog';

interface Field {
  label: string;
  value: string;
}

interface OperationContext {
  key: string;
  date?: string;
  avatarBase: URL;
  feedStatus?: FeedStatus;
  accountKey?: string;
}

export type FeedStatus = 'completed' | 'signature' | 'queued' | 'rejected' | 'draft';

const feedDetails = {
  completed: {state: 'completed', status: 'Исполнено'},
  signature: {state: 'pending', status: 'На подпись'},
  queued: {state: 'pending', status: 'В очереди'},
  rejected: {state: 'error', status: 'Отклонено'},
  draft: {state: 'draft', status: 'Черновик'},
} as const satisfies Record<FeedStatus, {state: string; status: string}>;

interface CategoryDetails {
  purpose: string;
  party?: 'bank' | 'tax' | 'counterparty';
}

const field = (label: string, value: string): Field => ({label, value});
export const hash = (key: string) => Array.from(key).reduce((value, char) =>
  (Math.imul(value, 31) + char.charCodeAt(0)) >>> 0, 0);

export function showcaseOperationDetails(row: OperationCellData, context: OperationContext) {
  if (row.skeleton) {
    return null;
  }

  const isPilot = context.key === 'pilot';
  const seed = hash(context.key);
  const reference = String(seed).padStart(10, '0');
  const accountReference = context.accountKey ? String(hash(context.accountKey)).padStart(10, '0') : reference;
  const title = row.title ?? 'Операция по счёту';
  const amount = row.amount ?? '−50 000 ₽';
  const incoming = amount.startsWith('+');
  const account = row.account ?? 'Рублевый основной';
  const currency = account.includes('Доллар') ? 'USD' : account.includes('евро') ? 'EUR' : 'RUB';
  const currencyCode = {RUB: '810', USD: '840', EUR: '978'}[currency];
  const date = context.date ?? `${3 + seed % 4} октября 2025`;
  const [category = 'Операции', ...description] = row.description?.split(/\s*[•·]\s*/) ?? [];
  const document = description[0]?.match(/^№\s*(\d+)$/)?.[1];
  const purposeText = (document ? description.slice(1) : description).join(' • ');
  const purpose = purposeText === 'Назначение' ? '' : purposeText;
  const categoryInfo = categoryDetails(category, title, incoming);
  const pending = row.status?.includes('pending') ?? false;
  const failed = row.status?.includes('error') ?? false;
  const receipt = row.status?.includes('receipt') ?? false;
  const state = failed ? 'error' : pending ? 'pending' : 'completed';
  const status = failed ? 'Отклонено' : pending ? receipt ? 'На авторизации' : 'На исполнении' : 'Исполнено';
  const resolvedStatus = context.feedStatus ? feedDetails[context.feedStatus] : {state, status};
  const minute = 5 + seed % 43;
  const clockTime = (offset: number) => `${10 + seed % 8}:${String(minute + offset).padStart(2, '0')}`;
  const shortDate = date.replace(/ \d{4}$/, '');
  const avatar = row.avatar;
  const assetUrl = (path?: string) => path ? new URL(path, context.avatarBase).href : undefined;
  const details = {
    dateTime: `${shortDate} • ${clockTime(0)}`,
    state: resolvedStatus.state,
    status: incoming && resolvedStatus.state === 'completed' ? 'Зачислено' : resolvedStatus.status,
    document: isPilot ? '44' : document ?? reference.slice(-6),
    accountNumber: accountNumber('40702', currencyCode, accountReference),
    currency,
    historyDate: `${shortDate} в ${clockTime(2)}`,
    party: partyDetails(categoryInfo.party, title, purpose, incoming, reference, isPilot),
    receipt: receipt ? [
      field('Номер чека', reference.slice(-6)),
      field('Дата и время', `${date}, ${clockTime(0)}`),
      field('Сумма', amount),
    ] : undefined,
    breakdown: !isPilot && row.badge ? field('Дополнительных операций', row.badge.slice(1)) : undefined,
    avatar: avatar && {
      icon: avatar.icon ? `${avatar.iconColor ? '' : '@img.'}${assetUrl(avatar.icon)}` : undefined,
      iconColor: avatar.iconColor,
      image: assetUrl(avatar.image),
      background: avatar.background,
      backgroundImage: assetUrl(avatar.backgroundImage),
    },
  };

  return {
    title, amount, account, incoming, date, category,
    purpose: isPilot ? 'НДС не облагается возвращение займа' : purpose || categoryInfo.purpose,
    details,
  };
}

function categoryDetails(category: string, title: string, incoming: boolean): CategoryDetails {
  switch (category) {
    case 'Бюджет':
    case 'Налоговая':
      return {purpose: 'Перечисление платежа в бюджет.', party: 'tax'};
    case 'Выплаты':
      return {purpose: 'Выплата вознаграждения получателю.', party: 'counterparty'};
    case 'Интернет-магазины':
    case 'Экосистема Яндекс':
    case 'Оплата картой':
    case 'Покупки по карте':
      return {purpose: 'Оплата покупки бизнес-картой.'};
    case 'Возвраты':
      return {purpose: 'Возврат средств по карточной операции.'};
    case 'Наличные':
      if (title.includes('кошелька') || title === 'Qiwi') {
        return {purpose: 'Пополнение электронного кошелька с расчётного счёта.'};
      }

      return {purpose: incoming ? 'Внесение наличных на расчётный счёт.' : 'Списание средств по операции с наличными.'};
    case 'Оплата услуг':
      return {purpose: 'Оплата услуг связи по указанному номеру.'};
    case 'Кредиты':
      return {
        purpose: incoming ? 'Зачисление средств по кредитному договору.' : 'Погашение задолженности по кредиту.',
        party: 'bank',
      };
    case 'Штрафы':
      return {purpose: 'Штраф за просрочку платежа по договору.', party: 'bank'};
    case 'Доходы от банка':
      return {purpose: 'Зачисление процентов по условиям договора банковского обслуживания.', party: 'bank'};
    case 'Переводы между своими счетами в Т-Бизнесе':
      return {purpose: 'Перевод собственных средств между счетами организации.'};
    case 'Переводы себе':
      return {purpose: 'Перевод между своими счетами. НДС не облагается.', party: 'bank'};
    case 'Интернет-эквайринг':
    case 'Торговый эквайринг':
      return {purpose: 'Возмещение по операциям оплаты через эквайринг.', party: 'bank'};
    case 'Услуги банка':
      return {purpose: 'Комиссия за расчётно-кассовое обслуживание по тарифу.', party: 'bank'};
    default:
      return {purpose: 'Безналичный расчёт по договору. НДС не облагается.', party: 'counterparty'};
  }
}

function accountNumber(prefix: string, currency: string, reference: string): string {
  return `${prefix}.${currency}.9 0001.${reference.slice(-7)}`;
}

function partyDetails(
  party: CategoryDetails['party'],
  title: string,
  purpose: string,
  incoming: boolean,
  reference: string,
  isPilot: boolean,
) {
  if (!party) {
    return undefined;
  }

  const knownTaxNumber = purpose.match(/^(\d{10})(?=\/\/)/)?.[1];
  const bank = party === 'tax' ? 'Казначейство России'
    : title.includes('Т-Банк') ? 'АО «ТБанк»' : 'Банк «Северный»';
  const name = party === 'bank' ? bank
    : party === 'tax' && title.startsWith('Платеж') ? 'Казначейство России'
      : /^\[|^Платеж (от|контрагенту)|^Выплата/.test(title) ? 'ООО «Вектор»' : title;

  return {
    heading: incoming ? 'Реквизиты отправителя' : 'Реквизиты получателя',
    fields: [
      field('ИНН', isPilot ? '7700009752' : knownTaxNumber ?? `77${reference.slice(-8)}`),
      field('Счёт', accountNumber(party === 'tax' ? '03100' : '40702', '810', reference.slice(0, -1))),
      field('Банк', bank),
    ],
    extra: [
      field('Контрагент', name),
      field('БИК', `044••••${reference.slice(-2)}`),
      field('Корреспондентский счёт', accountNumber('30101', '810', reference)),
    ],
  };
}
