import {effect, signal, type Injector} from '@angular/core';
import type {SavedPaymentFilters} from './filters';
import {
  defaultPaymentColumnLayout, paymentColumns, type PaymentColumnLayout, type PaymentColumnWidths,
} from './payment-columns';

interface StoredPaymentTable {
  readonly order?: readonly string[];
  readonly visible?: readonly string[];
  readonly widths?: PaymentColumnWidths;
  readonly filters?: Partial<SavedPaymentFilters> | null;
}

export function createPaymentTablePreferences(userId: string, injector: Injector, preset?: readonly string[]) {
  const legacyKey = `feed.payments-table.v1:${encodeURIComponent(userId)}`;
  const key = preset ? legacyKey + ':kulich' : legacyKey;
  let stored: StoredPaymentTable = {};
  try {
    const saved = localStorage.getItem(key);
    stored = JSON.parse(saved ?? localStorage.getItem(legacyKey) ?? 'null') ?? {};
    // The shared table also saved its untouched defaults on first render.
    if (preset && !saved && stored.order?.join(' ') === paymentColumns.map(c => c.id).join(' ')
      && stored.visible?.join(' ') === [...defaultPaymentColumnLayout.visible].join(' ')) {
      stored = {widths: stored.widths, filters: stored.filters};
    }
  } catch {
    // The prototype also runs with browser storage disabled.
  }

  const savedOrder = Array.isArray(stored.order) ? stored.order : preset ?? [];
  const savedVisible = Array.isArray(stored.visible) ? stored.visible : preset;
  const savedPositions = new Map(savedOrder.map((id, index) => [id, index]));
  const position = (id: string) => savedPositions.get(id) ?? savedOrder.length;
  const order = [paymentColumns[0], ...paymentColumns.slice(1).sort((a, b) => position(a.id) - position(b.id))];
  // The previous Kulich default appended hidden columns after the visible preset.
  // Upgrade that order without changing visibility or a manually rearranged list.
  if (preset?.at(-1) === 'amount') {
    const hiddenIds = paymentColumns.map(column => column.id).filter(id => !preset.includes(id));
    const previousOrder = [...preset, ...hiddenIds];
    if (previousOrder.every((id, index) => order[index]?.id === id)) {
      order.push(...order.splice(preset.length - 1, 1));
    }
  }

  const visible = new Set(order.filter(column =>
    column.id === 'counterparty' || (savedVisible && savedOrder.includes(column.id)
      ? savedVisible.includes(column.id)
      : defaultPaymentColumnLayout.visible.has(column.id))
  ).map(column => column.id));
  const storedWidths: PaymentColumnWidths = {};
  for (const {id, min} of paymentColumns) {
    const width = stored.widths?.[id];
    if (typeof width === 'number' && Number.isFinite(width) && width >= min) storedWidths[id] = width;
  }

  const layout = signal<PaymentColumnLayout>({order, visible});
  const widths = signal(storedWidths);
  const filters = signal<Partial<SavedPaymentFilters> | null>(stored.filters ?? null);

  effect(() => {
    const {order, visible} = layout();
    const settings: StoredPaymentTable = {
      order: order.map(column => column.id), visible: [...visible], widths: widths(), filters: filters(),
    };
    try {
      localStorage.setItem(key, JSON.stringify(settings));
    } catch {
      // Preferences remain available for the current page.
    }
  }, {injector});

  return {layout, widths, filters};
}

export type PaymentTablePreferences = ReturnType<typeof createPaymentTablePreferences>;
