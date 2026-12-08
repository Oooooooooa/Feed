import {desktopExamples, operationCategories, randomRubleAmount, type OperationCellData} from './showcase-catalog';
import type {FeedStatus} from './showcase-details';

export type FeedLayout = 'old' | 'new' | 'future';

interface FeedEntry {
  readonly key: string;
  readonly cell: OperationCellData;
  readonly status: FeedStatus;
  readonly favorite: boolean;
}

interface FeedDay {
  readonly date: string;
  readonly label: string;
  readonly dateLabel: string;
  readonly entries: FeedEntry[];
}

const seeds = {old: 518390, new: 275931, future: 761427};
const otherCategories = new Set(['Бюджет', 'Налоговая', 'Кредиты', 'Переводы между своими счетами в Т-Бизнесе']);
const category = (item: OperationCellData) => item.description?.split(/\s*[•·]\s*/, 1)[0] ?? '';
const catalog = [...operationCategories, ...desktopExamples]
  .flatMap(group => group.items)
  .filter(item => item.amount && item.title && item.title !== 'Перевод с карты на карту');
const counterparties = catalog.filter(item => category(item) === 'Контрагенты');
const otherOperations = catalog.filter(item => otherCategories.has(category(item)));
const workStatuses = ['signature', 'queued', 'draft'] as const;
const allStatuses = [...workStatuses, 'rejected'] as const;
const dateFormatter = new Intl.DateTimeFormat('ru-RU', {day: 'numeric', month: 'long', timeZone: 'UTC'});

const ownTransferPurposes: Partial<Record<string, string>> = {
  'Обмен валют': 'Конвертация средств между счетами организации.',
  'Пополнение депозита': 'Размещение собственных средств на срочном депозите.',
  'Вывод с депозита': 'Перевод средств с депозитного счёта на расчётный.',
  'Закрытие депозита': 'Возврат суммы вклада при закрытии депозита.',
  'Пополнение брокерского счета': 'Перечисление собственных средств на брокерский счёт.',
  'Вывод с брокерского счета': 'Вывод свободного остатка с брокерского счёта.',
  'Пополнение овернайта': 'Размещение свободного остатка на овернайт.',
  'Возврат с овернайта': 'Возврат средств с овернайта с начисленными процентами.',
};

export function samplePaymentPurpose(
  {category, title, incoming, purpose}: {category: string; title: string; incoming: boolean; purpose: string},
  seed: number,
): string {
  const reference = 100 + seed % 900;
  const pick = (options: readonly string[]) => options[seed % options.length];

  if (category === 'Переводы между своими счетами в Т-Бизнесе') {
    return ownTransferPurposes[title] ?? 'Перевод собственных средств между расчётными счетами. Без НДС.';
  }

  if (category === 'Кредиты') {
    return incoming ? `Выдача транша по кредитному договору №КЛ-${reference}.` : pick([
      `Погашение основного долга по договору №КР-${reference}.`,
      `Плановый платёж по кредитному договору №КР-${reference}.`,
      `Уплата процентов по кредитному договору №КЛ-${reference}.`,
    ]);
  }

  if (category === 'Налоговая') {
    const taxPrefix = purpose.match(/^\d{10,12}\/\/0\/\//)?.[0] ?? '';
    return taxPrefix + pick([
      'Единый налоговый платёж. Пополнение единого налогового счёта.',
      'Перечисление единого налогового платежа за организацию.',
      'Пополнение сальдо ЕНС единым налоговым платежом.',
    ]);
  }

  if (category === 'Бюджет' || title.startsWith('УФК ')) {
    return pick([
      'Госпошлина за регистрацию изменений в учредительных документах.',
      'Плата за предоставление сведений из ЕГРЮЛ.',
      'Госпошлина за рассмотрение искового заявления арбитражным судом.',
      'Единый налоговый платёж. Пополнение ЕНС.',
    ]);
  }

  if (category === 'Контрагенты') {
    return incoming ? pick([
      `Выручка за отгруженные товары по УПД №${reference}.`,
      `Предоплата за изготовление тиража по счёту №${reference}.`,
      `Доплата за монтаж оборудования по акту №${reference}.`,
      `Возврат аванса за отменённую поставку по договору №П-${reference}.`,
      `Оплата от покупателя за партию продукции по счёту №${reference}.`,
    ]) : pick([
      `Аренда складского помещения по договору №А-${reference}.`,
      `Поставка упаковочных материалов по счёту №${reference}.`,
      `Транспортные услуги по заявке №ЛГ-${reference}.`,
      `Продление лицензии на ПО по счёту №${reference}.`,
      `Аванс за ремонт оборудования по договору №Р-${reference}.`,
      `Расчёт за бухгалтерское сопровождение по акту №${reference}.`,
      `Поддержка сайта по договору №ИТ-${reference}.`,
      `Оплата хозяйственных товаров по счёту №${reference}.`,
    ]);
  }

  return purpose;
}

export function createHomeFeed(layout: FeedLayout, today = new Date()): FeedDay[] {
  // Repeat the same random selection for each layout so the prototype is stable on refresh.
  let seed = seeds[layout];
  function random(max: number): number {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 2 ** 32 * max);
  }

  const total = 50 + random(21);
  const completed = 30 + random(11);
  const dayCount = 3 + random(3);
  const statuses = layout === 'old' ? workStatuses : allStatuses;
  const statusCounts = {signature: 1, queued: 1, rejected: Number(layout !== 'old'), draft: 1};
  for (let i = completed + statuses.length; i < total; i++) {
    statusCounts[statuses[random(statuses.length)]]++;
  }

  if (layout === 'new') statusCounts.signature += 5;

  function createDay(index: number): FeedDay {
    const date = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - index));
    const dateLabel = dateFormatter.format(date);
    return {
      date: date.toISOString().slice(0, 10),
      label: ['Сегодня', 'Вчера'][index] ?? dateLabel,
      dateLabel,
      entries: [],
    };
  }

  const days = Array.from({length: dayCount}, (_, index) => createDay(index));
  let offset = 0;
  function add(status: FeedStatus, count: number, extraDay?: FeedDay): void {
    const counterpartyCount = Math.round((offset + count) / 2) - Math.round(offset / 2);
    const cellStatus = status === 'rejected' ? 'error'
      : status === 'signature' || status === 'queued' ? 'pending' : null;
    const eligible = (item: OperationCellData) => (status === 'completed' || !item.amount?.startsWith('+'))
      && !item.status?.includes('pending') && !item.status?.includes('error')
      && (status === 'completed' || !item.status?.includes('receipt'));
    const payments = counterparties.filter(eligible);
    const others = otherOperations.filter(eligible);
    const incomingPayments = payments.filter(item => item.amount?.startsWith('+'));
    const outgoingPayments = payments.filter(item => !item.amount?.startsWith('+'));
    const paymentStart = random(payments.length);
    const otherStart = random(others.length);

    for (let i = 0; i < count; i++) {
      const useCounterparty = i < counterpartyCount;
      const pool = status === 'completed' && useCounterparty
        ? i % 2 === 0 ? incomingPayments : outgoingPayments
        : useCounterparty ? payments : others;
      const start = useCounterparty ? paymentStart : otherStart;
      const index = useCounterparty && status === 'completed' ? Math.floor(i / 2) : i;
      const item = pool[(start + index) % pool.length];
      const key = `${layout}-${status}-${i}-${item.node}${extraDay ? `-${extraDay.date}` : ''}`;
      const cell: OperationCellData = {
        ...item,
        amount: randomRubleAmount(key, item.amount!),
        amountTone: status === 'rejected' ? 'negative' : item.amountTone,
        status: cellStatus ? [...(item.status ?? []), cellStatus] : item.status,
      };
      const day = extraDay ?? days[i < dayCount ? i : random(dayCount)];
      day.entries.push({key, cell, status, favorite: random(5) === 0});
    }
    offset += count;
  }

  add('completed', completed);
  for (const status of statuses) {
    add(status, statusCounts[status]);
  }
  if (layout === 'new') {
    // Keep this sample of operation counts stable across page reloads.
    const novemberCounts: Record<string, number> = {'11-24': 6, '11-23': 0, '11-22': 2, '11-21': 7, '11-20': 3};
    for (const day of days) {
      const count = novemberCounts[day.date.slice(5)];
      if (count === undefined) continue;
      const completedEntries = day.entries.filter(entry => entry.status === 'completed');
      for (const entry of completedEntries.slice(count)) {
        day.entries.splice(day.entries.indexOf(entry), 1);
      }
    }
    for (let index = dayCount; index < dayCount + 7; index++) {
      const day = createDay(index);
      const count = novemberCounts[day.date.slice(5)] ?? (3 + random(5));
      if (count) add('completed', count, day);
      days.push(day);
    }
  }
  return days;
}
