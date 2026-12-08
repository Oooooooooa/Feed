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

export function createPaymentTablePreferences(userId: string, injector: Injector) {
  const key = `feed.payments-table.v1:${encodeURIComponent(userId)}`;
  let stored: StoredPaymentTable = {};
  try {
    stored = JSON.parse(localStorage.getItem(key) ?? 'null') ?? {};
  } catch {
    // The prototype also runs with browser storage disabled.
  }

  const savedOrder = Array.isArray(stored.order) ? stored.order : [];
  const savedPositions = new Map(savedOrder.map((id, index) => [id, index]));
  const position = (id: string) => savedPositions.get(id) ?? savedOrder.length;
  const order = [paymentColumns[0], ...paymentColumns.slice(1).sort((a, b) => position(a.id) - position(b.id))];
  const visible = new Set(order.filter(column =>
    column.id === 'counterparty' || (Array.isArray(stored.visible) && savedOrder.includes(column.id)
      ? stored.visible.includes(column.id)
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
