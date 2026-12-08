import {ChangeDetectionStrategy, Component, input, signal, type WritableSignal} from '@angular/core';
import {TuiButton, TuiCell, TuiDropdown, TuiIcon, TuiScrollbar, TuiTitle} from '@taiga-ui/core';
import {TuiFade, TuiTiles, tuiTilesShift} from '@taiga-ui/kit';
import type {PaymentFilterMenu} from './filters';

export type PaymentSortField = 'date' | 'amount';

export type PaymentColumnId = 'counterparty' | 'account' | 'number' | 'creator' | 'signatures' | 'type' | 'purpose'
  | 'comment' | 'creationMethod' | 'date' | 'status' | 'amount';
export type PaymentColumnWidths = Partial<Record<PaymentColumnId, number>>;

export interface PaymentColumn {
  readonly id: PaymentColumnId;
  readonly title: string;
  readonly min: number;
  readonly menu?: PaymentFilterMenu;
  readonly popup?: 'listbox' | 'dialog';
  readonly sort?: PaymentSortField;
  readonly sortLabel?: string;
}

export interface PaymentColumnLayout {
  readonly order: readonly PaymentColumn[];
  readonly visible: ReadonlySet<PaymentColumnId>;
}

const counterpartyColumn: PaymentColumn = {
  id: 'counterparty', title: 'Контрагент', min: 216, menu: 'counterpartyMenu', popup: 'dialog',
};

const defaultVisibleColumns: readonly PaymentColumn[] = [
  counterpartyColumn,
  {id: 'account', title: 'Счет', min: 96, menu: 'accountMenu', popup: 'dialog'},
  {id: 'date', title: 'Дата', min: 156, menu: 'periodMenu', popup: 'dialog', sort: 'date', sortLabel: 'Сортировать по дате'},
  {id: 'type', title: 'Тип', min: 112, menu: 'typeMenu', popup: 'dialog'},
  {id: 'purpose', title: 'Назначение', min: 176},
  {id: 'status', title: 'Статус', min: 152, menu: 'statusMenu', popup: 'listbox'},
  {id: 'amount', title: 'Сумма', min: 168, menu: 'amountMenu', popup: 'dialog', sort: 'amount', sortLabel: 'Сортировать по сумме'},
];

export const paymentColumns: readonly PaymentColumn[] = [
  ...defaultVisibleColumns,
  {id: 'number', title: 'Номер', min: 96},
  {id: 'creator', title: 'Создан', min: 132, menu: 'creatorMenu', popup: 'dialog'},
  {id: 'signatures', title: 'Подписи', min: 112},
  {id: 'comment', title: 'Комментарий', min: 152},
  {id: 'creationMethod', title: 'Способ создания', min: 208, menu: 'creationMethodMenu', popup: 'dialog'},
];

export const defaultPaymentColumnLayout: PaymentColumnLayout = {
  order: paymentColumns,
  visible: new Set(defaultVisibleColumns.map(column => column.id)),
};

@Component({
  selector: 'payment-column-settings',
  imports: [TuiButton, TuiCell, TuiDropdown, TuiFade, TuiIcon, TuiScrollbar, TuiTiles, TuiTitle],
  template: `
    <button #trigger type="button" tuiButton size="s" iconStart="@tui.pragmatic.small.settings"
      [appearance]="open() ? 'secondary' : 'flat'" [tuiDropdown]="menu" tuiDropdownAlign="end"
      [tuiDropdownOffset]="4" [tuiDropdownOpen]="open()" (tuiDropdownOpenChange)="setOpen($event)"
      aria-haspopup="dialog" [attr.aria-expanded]="open()">
      Настроить
    </button>
    <ng-template #menu>
      <div class="payments-column-settings-menu" role="dialog" aria-label="Настройки столбцов">
        <tui-scrollbar class="payments-column-settings-list">
          <div tuiCell="s" class="payments-column-settings-item payments-column-settings-fixed">
            <tui-icon icon="@tui.pragmatic.small.lock" role="img"
              aria-label="Закреплён первым" title="Закреплён первым" />
            <span tuiTitle>{{ fixedColumn.title }}</span>
          </div>
          <tui-tiles [(order)]="positions">
            @for (column of draftOrder(); track column.id; let i = $index) {
              @let visible = draftVisible().has(column.id);
              <tui-tile [style.order]="positions().get(i)">
                <div tuiCell="s" class="payments-column-settings-item" [class.is-hidden]="!visible">
                  <button type="button" tuiIconButton size="xs" appearance="flat-grayscale" tuiTileHandle
                    class="payments-column-settings-handle" iconStart="@tui.pragmatic.small.drag"
                    [attr.aria-label]="'Переместить столбец «' + column.title + '»'"
                    aria-description="Используйте стрелки вверх и вниз"
                    (keydown.arrowUp.prevent)="move(i, -1)" (keydown.arrowDown.prevent)="move(i, 1)">
                    Переместить столбец «{{ column.title }}»
                  </button>
                  <span tuiTitle><span tuiFade>{{ column.title }}</span></span>
                  <button type="button" tuiIconButton size="xs" appearance="flat-grayscale"
                    class="payments-column-settings-visibility"
                    [iconStart]="visible ? '@tui.pragmatic.small.eye' : '@tui.pragmatic.small.eye-off'"
                    [attr.aria-label]="(visible ? 'Скрыть' : 'Показать') + ' столбец «' + column.title + '»'"
                    (click)="toggle(column.id)">
                    {{ visible ? 'Скрыть' : 'Показать' }} столбец «{{ column.title }}»
                  </button>
                </div>
              </tui-tile>
            }
          </tui-tiles>
        </tui-scrollbar>
        <button type="button" tuiButton size="m" appearance="secondary"
          (click)="apply(); trigger.focus({preventScroll: true})">Применить</button>
      </div>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentColumnSettings {
  readonly layout = input.required<WritableSignal<PaymentColumnLayout>>();
  protected readonly fixedColumn = counterpartyColumn;
  protected readonly open = signal(false);
  protected readonly draftOrder = signal<readonly PaymentColumn[]>([]);
  protected readonly draftVisible = signal<ReadonlySet<PaymentColumnId>>(new Set());
  protected readonly positions = signal(new Map<number, number>());

  protected setOpen(open: boolean): void {
    if (open && !this.open()) {
      const {order, visible} = this.layout()();
      const movable = order.filter(column => column.id !== counterpartyColumn.id);
      this.draftOrder.set(movable);
      this.draftVisible.set(visible);
      this.positions.set(new Map(movable.map((_, index) => [index, index])));
    }

    this.open.set(open);
  }

  protected toggle(id: PaymentColumnId): void {
    if (id === counterpartyColumn.id) return;
    const visible = new Set(this.draftVisible());
    if (!visible.delete(id)) visible.add(id);
    this.draftVisible.set(visible);
  }

  protected move(index: number, direction: number): void {
    const positions = this.positions();
    const destination = (positions.get(index) ?? index) + direction;
    const target = Array.from(positions).find(([, position]) => position === destination);
    if (target) this.positions.set(tuiTilesShift(positions, index, target[0]));
  }

  protected apply(): void {
    const order = [...this.draftOrder()];
    const positions = this.positions();
    this.draftOrder().forEach((column, i) => order[positions.get(i) ?? i] = column);
    this.layout().set({order: [counterpartyColumn, ...order], visible: this.draftVisible()});
    this.open.set(false);
  }
}
