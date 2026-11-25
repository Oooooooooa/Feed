import {ChangeDetectionStrategy, Component, ElementRef, inject, input, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {TUI_FIRST_DAY, TUI_LAST_DAY, TuiDayRange, TuiMonth} from '@taiga-ui/cdk';
import {TuiButton, TuiCheckbox, TuiDataList, TuiDropdown, TuiIcon} from '@taiga-ui/core';
import {TuiCalendarRange, TuiChip, TuiDayRangePeriod, TuiInputNumber} from '@taiga-ui/kit';

@Component({
  imports: [FormsModule, TuiButton, TuiCalendarRange, TuiCheckbox, TuiChip, TuiDataList, TuiDropdown, TuiIcon, TuiInputNumber],
  template: `
    <button type="button" tuiButton size="s" appearance="secondary-grayscale"
      [tuiDropdown]="calendarDropdown" [(tuiDropdownOpen)]="calendarOpen" [attr.aria-expanded]="calendarOpen()"
      aria-haspopup="dialog">
      <tui-icon icon="@tui.pragmatic.small.calendar" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
      {{ range()?.toString() ?? 'За все время' }}
    </button>
    <ng-template #calendarDropdown>
      <tui-calendar-range role="dialog" aria-label="Период операций" listSize="s"
        [defaultViewedMonth]="initialMonth()" [items]="periods" [value]="range()"
        (valueChange)="changeRange($event)" />
    </ng-template>

    @if (oldLayout()) {
      <button type="button" tuiChip size="s" appearance="secondary-grayscale"
        [tuiDropdown]="categoryDropdown" [(tuiDropdownOpen)]="categoriesOpen"
        [attr.aria-expanded]="categoriesOpen()" aria-haspopup="listbox">
        Категории
        <tui-icon icon="@tui.pragmatic.small.chevron-down" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
      </button>
      <ng-template #categoryDropdown>
        <tui-data-list aria-label="Категории" aria-multiselectable="true" size="s">
          @for (category of categories(); track category) {
            <label tuiOption [attr.aria-selected]="selectedCategories().includes(category)">
              {{ category }}
              <input tuiCheckbox size="s" type="checkbox" [ngModel]="selectedCategories().includes(category)"
                (ngModelChange)="changeSelection(selectedCategories, category, $event)" />
            </label>
          }
        </tui-data-list>
      </ng-template>

      <button type="button" tuiChip size="s" appearance="secondary-grayscale"
        [tuiDropdown]="amountDropdown" [(tuiDropdownOpen)]="amountOpen"
        [attr.aria-expanded]="amountOpen()" aria-haspopup="dialog">
        Сумма
        <tui-icon icon="@tui.pragmatic.small.chevron-down" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
      </button>
      <ng-template #amountDropdown>
        <div class="operations-amount-range" role="dialog" aria-label="Сумма операции">
          <tui-textfield tuiTextfieldSize="s" [tuiTextfieldCleaner]="true">
            <input tuiInputNumber [min]="0" placeholder="От" aria-label="Сумма от"
              [ngModel]="minAmount()" (ngModelChange)="changeAmount(minAmount, $event)" />
          </tui-textfield>
          <tui-textfield tuiTextfieldSize="s" [tuiTextfieldCleaner]="true">
            <input tuiInputNumber [min]="0" placeholder="До" aria-label="Сумма до"
              [ngModel]="maxAmount()" (ngModelChange)="changeAmount(maxAmount, $event)" />
          </tui-textfield>
        </div>
      </ng-template>

      <button type="button" tuiChip size="s" appearance="secondary-grayscale"
        [tuiDropdown]="counterpartyDropdown" [(tuiDropdownOpen)]="counterpartiesOpen"
        [attr.aria-expanded]="counterpartiesOpen()" aria-haspopup="listbox">
        Контрагенты
        <tui-icon icon="@tui.pragmatic.small.chevron-down" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
      </button>

      <button type="button" tuiChip size="s" appearance="secondary-grayscale"
        [attr.aria-pressed]="favoriteOnly()" (click)="toggleFavorite()">
        <tui-icon [icon]="favoriteOnly() ? '@tui.pragmatic.small.heart-filled' : '@tui.pragmatic.small.heart'"
          style="color: var(--tui-text-tertiary)" aria-hidden="true" />
        Запоминать
      </button>
    } @else {
      <button type="button" tuiButton size="s" appearance="secondary-grayscale"
        [tuiDropdown]="accountDropdown" [(tuiDropdownOpen)]="accountsOpen"
        [attr.aria-expanded]="accountsOpen()" aria-haspopup="listbox">
        Счета
        <tui-icon icon="@tui.pragmatic.small.chevron-down" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
      </button>
      <button type="button" tuiButton size="s" appearance="secondary-grayscale"
        [tuiDropdown]="counterpartyDropdown" [(tuiDropdownOpen)]="counterpartiesOpen"
        [attr.aria-expanded]="counterpartiesOpen()" aria-haspopup="listbox">
        Контрагенты
        <tui-icon icon="@tui.pragmatic.small.chevron-down" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
      </button>
    }

    <ng-template #accountDropdown>
      <tui-data-list aria-label="Счета" aria-multiselectable="true" size="s">
        @for (account of availableAccounts(); track account) {
          <label tuiOption [attr.aria-selected]="accounts().includes(account)">
            {{ account }}
            <input tuiCheckbox size="s" type="checkbox" [ngModel]="accounts().includes(account)"
              (ngModelChange)="changeSelection(accounts, account, $event)" />
          </label>
        }
      </tui-data-list>
    </ng-template>

    <ng-template #counterpartyDropdown>
      <tui-data-list aria-label="Контрагенты" aria-multiselectable="true" size="s">
        @for (counterparty of availableCounterparties(); track counterparty) {
          <label tuiOption [attr.aria-selected]="counterparties().includes(counterparty)">
            {{ counterparty }}
            <input tuiCheckbox size="s" type="checkbox" [ngModel]="counterparties().includes(counterparty)"
              (ngModelChange)="changeSelection(counterparties, counterparty, $event)" />
          </label>
        }
      </tui-data-list>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OperationFilters {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly initialMonth = input.required<TuiMonth>();
  readonly oldLayout = input(false);
  readonly categories = input.required<readonly string[]>();
  readonly availableAccounts = input.required<readonly string[]>();
  readonly availableCounterparties = input.required<readonly string[]>();
  protected readonly periods = [new TuiDayRangePeriod(new TuiDayRange(TUI_FIRST_DAY, TUI_LAST_DAY), 'За все время')];
  protected readonly range = signal<TuiDayRange | null>(null);
  protected readonly accounts = signal<readonly string[]>([]);
  protected readonly counterparties = signal<readonly string[]>([]);
  protected readonly selectedCategories = signal<readonly string[]>([]);
  protected readonly minAmount = signal<number | null>(null);
  protected readonly maxAmount = signal<number | null>(null);
  protected readonly favoriteOnly = signal(false);
  protected readonly calendarOpen = signal(false);
  protected readonly accountsOpen = signal(false);
  protected readonly counterpartiesOpen = signal(false);
  protected readonly categoriesOpen = signal(false);
  protected readonly amountOpen = signal(false);

  protected changeRange(range: TuiDayRange | null): void {
    this.range.set(range?.daySame(this.periods[0].range) ? null : range);
    this.calendarOpen.set(false);
    this.emitFilters();
  }

  protected changeSelection(
    selection: typeof this.accounts,
    item: string,
    checked: boolean,
  ): void {
    selection.update(items => checked ? [...items, item] : items.filter(value => value !== item));
    this.emitFilters();
  }

  protected changeAmount(bound: typeof this.minAmount, amount: number | null): void {
    bound.set(amount);
    this.emitFilters();
  }

  protected toggleFavorite(): void {
    this.favoriteOnly.update(value => !value);
    this.emitFilters();
  }

  private emitFilters(): void {
    const range = this.range();

    this.host.nativeElement.dispatchEvent(new CustomEvent('operations-facets', {
      bubbles: true,
      detail: {
        from: range?.from.toJSON() ?? '',
        to: range?.to.toJSON() ?? '',
        accounts: this.accounts(),
        counterparties: this.counterparties(),
        categories: this.selectedCategories(),
        minAmount: this.minAmount(),
        maxAmount: this.maxAmount(),
        favoriteOnly: this.favoriteOnly(),
      },
    }));
  }
}
