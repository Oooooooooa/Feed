import {NgTemplateOutlet} from '@angular/common';
import {ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {TUI_FIRST_DAY, TUI_LAST_DAY, TuiDay, TuiDayRange, TuiMonth} from '@taiga-ui/cdk';
import {TuiButton, TuiCalendar, TuiCheckbox, TuiDataList, TuiDropdown, TuiIcon} from '@taiga-ui/core';
import {TuiBadge, TuiCalendarRange, TuiChip, TuiDayRangePeriod, TuiInputNumber} from '@taiga-ui/kit';

@Component({
  imports: [FormsModule, NgTemplateOutlet, TuiButton, TuiBadge, TuiCalendar, TuiCalendarRange, TuiCheckbox, TuiChip, TuiDataList, TuiDropdown, TuiIcon, TuiInputNumber],
  template: `
    @if (newLayout()) {
      <div class="operations-clearable-filter">
        <button #statusTrigger type="button" tuiChip size="s" [appearance]="statusFilterActive() ? 'accent' : 'secondary-grayscale'"
          [tuiDropdown]="statusDropdown" [tuiDropdownOpen]="statusOpen()" (tuiDropdownOpenChange)="setStatusOpen($event)" aria-haspopup="listbox"
          [attr.aria-expanded]="statusOpen()">
          {{ statusLabel() }}
          @if (selectedStatuses().length > 1) {
            <span tuiBadge tuiTheme="dark" size="s" appearance="neutral">{{ selectedStatuses().length }}</span>
          }
          @if (statusFilterActive()) {
            <span class="operations-filter-clear-space" aria-hidden="true"></span>
          } @else {
            <tui-icon icon="@tui.pragmatic.small.chevron-down" aria-hidden="true" />
          }
        </button>
        @if (statusFilterActive()) {
          <button type="button" tuiIconButton size="xs" appearance=""
            class="operations-filter-clear" iconStart="@tui.x" aria-label="Сбросить статусы"
            (click)="resetStatusFilter(); statusTrigger.focus()">Сбросить статусы</button>
        }
      </div>
      <ng-template #statusDropdown>
        <tui-data-list size="l" aria-label="Статус операций" aria-multiselectable="true">
          @for (item of directionOptions; track item.id) {
            <label tuiOption [attr.aria-selected]="selectedDirections().includes(item.id)">
              <input tuiCheckbox size="m" type="checkbox" [ngModel]="selectedDirections().includes(item.id)"
                (ngModelChange)="changeDirection(item.id, $event)" />
              {{ item.label }}
            </label>
          }
          <hr />
          <label tuiOption [attr.aria-selected]="!selectedStatuses().length">
            <input tuiCheckbox size="m" type="checkbox" [ngModel]="!selectedStatuses().length"
              (click)="keepAllChecked($event)" (ngModelChange)="selectAllStatuses()" />
            Все
            <ng-container *ngTemplateOutlet="statusCount; context: {$implicit: totalStatusCount()}" />
          </label>
          @for (item of statusOptions; track item.id) {
            <label tuiOption [attr.aria-selected]="selectedStatuses().includes(item.id)">
              <input tuiCheckbox size="m" type="checkbox" [ngModel]="selectedStatuses().includes(item.id)"
                (ngModelChange)="changeStatus(item.id, $event)" />
              {{ item.label }}
              <ng-container *ngTemplateOutlet="statusCount; context: {$implicit: statusCounts()[item.id] ?? 0}" />
            </label>
          }
        </tui-data-list>
      </ng-template>
      <ng-template #statusCount let-count>
        <span tuiBadge size="m" appearance="neutral" style="margin-inline-start: auto">{{ count }}</span>
      </ng-template>
    }

    @if (newLayout()) {
      <div class="operations-clearable-filter">
        <button #periodTrigger type="button" tuiChip size="s"
          [appearance]="range() ? 'accent' : 'secondary-grayscale'"
          [tuiDropdown]="newCalendarDropdown" [tuiDropdownOpen]="calendarOpen()"
          (tuiDropdownOpenChange)="setCalendarOpen($event)" [attr.aria-expanded]="calendarOpen()"
          aria-haspopup="dialog">
          <tui-icon icon="@tui.pragmatic.small.calendar"
            [style.color]="range() ? null : 'var(--tui-text-tertiary)'" aria-hidden="true" />
          {{ range()?.toString() ?? 'За все время' }}
          @if (range()) {
            <span class="operations-filter-clear-space" aria-hidden="true"></span>
          } @else {
            <tui-icon icon="@tui.pragmatic.small.chevron-down" aria-hidden="true" />
          }
        </button>
        @if (range()) {
          <button type="button" tuiIconButton size="xs" appearance=""
            class="operations-filter-clear" iconStart="@tui.x" aria-label="Сбросить период"
            (click)="changeRange(null); periodTrigger.focus()">Сбросить период</button>
        }
      </div>
      <ng-template #newCalendarDropdown>
        <div class="operations-calendar-picker" role="dialog" aria-label="Период операций">
          <div class="operations-calendar-picker__calendar">
            <tui-calendar [value]="draftRange()" [month]="calendarMonth()" [max]="today"
              [maxViewedMonth]="today" [showAdjacent]="true" (dayClick)="pickCalendarDay($event)"
              (monthChange)="calendarMonth.set($event)" />
            <button type="button" tuiButton size="l" appearance="secondary"
              (click)="applyCalendarRange()">Применить</button>
          </div>
          <tui-data-list size="l" aria-label="Готовые периоды">
            @for (period of calendarPresets; track period) {
              <button type="button" tuiOption
                [attr.aria-selected]="isCalendarPresetActive(period.range)"
                (click)="chooseCalendarPreset(period.range)">
                {{ period }}
              </button>
            }
          </tui-data-list>
        </div>
      </ng-template>
    } @else {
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
    }

    @if (oldLayout() || newLayout()) {
      @if (oldLayout()) {
      <button type="button" tuiChip size="s" appearance="secondary-grayscale"
        [tuiDropdown]="categoryDropdown" [(tuiDropdownOpen)]="categoriesOpen"
        [attr.aria-expanded]="categoriesOpen()" aria-haspopup="listbox">
        Категории
        <tui-icon icon="@tui.pragmatic.small.chevron-down" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
      </button>


      }
      @if (newLayout()) {
        <button type="button" tuiChip size="s" appearance="secondary-grayscale"
           [tuiDropdown]="accountDropdown" [(tuiDropdownOpen)]="accountsOpen"
           [attr.aria-expanded]="accountsOpen()" aria-haspopup="listbox">
           Счета
           <tui-icon icon="@tui.pragmatic.small.chevron-down" aria-hidden="true" />
        </button>
        <button type="button" tuiChip size="s" appearance="secondary-grayscale"
           [tuiDropdown]="counterpartyDropdown" [(tuiDropdownOpen)]="counterpartiesOpen"
           [attr.aria-expanded]="counterpartiesOpen()" aria-haspopup="listbox">
           Контрагент
           <tui-icon icon="@tui.pragmatic.small.chevron-down" aria-hidden="true" />
        </button>
      }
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

      @if (newLayout()) {
        <button type="button" tuiChip size="s" appearance="secondary-grayscale"
          [tuiDropdown]="categoryDropdown" [(tuiDropdownOpen)]="categoriesOpen"
          [attr.aria-expanded]="categoriesOpen()" aria-haspopup="listbox">
          Тип
          <tui-icon icon="@tui.pragmatic.small.chevron-down" aria-hidden="true" />
        </button>

      } @else {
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
      }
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

    <ng-template #categoryDropdown>
      <tui-data-list [attr.aria-label]="newLayout() ? 'Тип операции' : 'Категории'" aria-multiselectable="true" size="s">
        @for (category of categories(); track category) {
          <label tuiOption [attr.aria-selected]="selectedCategories().includes(category)">
            {{ category }}
            <input tuiCheckbox size="s" type="checkbox" [ngModel]="selectedCategories().includes(category)"
              (ngModelChange)="changeSelection(selectedCategories, category, $event)" />
          </label>
        }
      </tui-data-list>
    </ng-template>

    <ng-template #accountDropdown>
      <tui-data-list aria-label="Счета" aria-multiselectable="true" [size]="newLayout() ? 'l' : 's'">
        @for (account of availableAccounts(); track account) {
          <label tuiOption [attr.aria-selected]="accounts().includes(account)">
            @if (!newLayout()) { {{ account }} }
            <input tuiCheckbox [size]="newLayout() ? 'm' : 's'" type="checkbox" [ngModel]="accounts().includes(account)"
              (ngModelChange)="changeSelection(accounts, account, $event)" />
            @if (newLayout()) { {{ account }} }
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
  readonly newLayout = input(false);
  protected readonly directionOptions = [
    {id: 'expense', label: 'Списания'},
    {id: 'income', label: 'Поступления'},
  ];
  private readonly allDirections = this.directionOptions.map(item => item.id);
  protected readonly selectedDirections = signal<readonly string[]>(this.allDirections);
  protected readonly statusFilterActive = computed(() =>
    this.selectedStatuses().length > 0 || this.selectedDirections().length !== this.allDirections.length);
  protected readonly statusOptions = [
    {id: 'completed', label: 'Исполненные'},
    {id: 'signature', label: 'На подпись'},
    {id: 'queued', label: 'В очереди'},
    {id: 'rejected', label: 'Отклоненные'},
    {id: 'draft', label: 'Черновики'},
  ];
  protected readonly statusOpen = signal(false);
  protected readonly statusCounts = signal<Partial<Record<string, number>>>({});
  protected readonly totalStatusCount = computed(() =>
    this.statusOptions.reduce((total, item) => total + (this.statusCounts()[item.id] ?? 0), 0));

  protected setStatusOpen(open: boolean): void {
    if (open) this.readStatusCounts();
    this.statusOpen.set(open);
  }

  private readStatusCounts(): void {
    const tabs = this.host.nativeElement.closest('.home-operations')?.querySelector('.home-status-tabs');
    const counts: Record<string, number> = {};
    for (const option of tabs?.querySelectorAll<HTMLButtonElement>('[data-operation-status]') ?? []) {
      const id = option.dataset['operationStatus'];
      if (id) counts[id] = Number(option.querySelector('[data-operation-count]')?.textContent ?? 0);
    }
    this.statusCounts.set(counts);
  }

  protected readonly selectedStatuses = signal<readonly string[]>([]);
  protected readonly statusLabel = computed(() => {
    const selected = this.selectedStatuses();
    if (!selected.length) {
      const directions = this.selectedDirections();
      if (directions.length === this.allDirections.length) return 'Все';
      return this.directionOptions.find(item => item.id === directions[0])?.label ?? 'Направления';
    }
    if (selected.length > 1) return 'Статусы';
    return this.statusOptions.find(item => item.id === selected[0])?.label ?? 'Все';
  });
  readonly categories = input.required<readonly string[]>();
  readonly availableAccounts = input.required<readonly string[]>();
  readonly availableCounterparties = input.required<readonly string[]>();
  protected readonly periods = [new TuiDayRangePeriod(new TuiDayRange(TUI_FIRST_DAY, TUI_LAST_DAY), 'За все время')];
  protected readonly range = signal<TuiDayRange | null>(null);
  protected readonly today = TuiDay.currentLocal();
  protected readonly calendarMonth = signal<TuiMonth>(this.today);
  protected readonly draftRange = signal<TuiDayRange | TuiDay | null>(null);
  protected readonly calendarPresets = this.createCalendarPresets();

  private createCalendarPresets(): readonly TuiDayRangePeriod[] {
    const today = this.today;
    const week = today.append({day: -today.dayOfWeek(true)});
    const month = new TuiDay(today.year, today.month, 1);
    const quarter = new TuiDay(today.year, today.month - today.month % 3, 1);
    const year = new TuiDay(today.year, 0, 1);
    const preset = (name: string, from: TuiDay, to: TuiDay) =>
      new TuiDayRangePeriod(new TuiDayRange(from, to), name);

    return [
      preset('Эта неделя', week, today),
      preset('Прошлая неделя', week.append({day: -7}), week.append({day: -1})),
      preset('Этот месяц', month, today),
      preset('Прошлый месяц', month.append({month: -1}), month.append({day: -1})),
      preset('Этот квартал', quarter, today),
      preset('Прошлый квартал', quarter.append({month: -3}), quarter.append({day: -1})),
      preset('Этот год', year, today),
      preset('Прошлый год', year.append({year: -1}), year.append({day: -1})),
    ];
  }

  protected setCalendarOpen(open: boolean): void {
    if (open) {
      this.draftRange.set(this.range());
      this.calendarMonth.set(this.range()?.from ?? this.initialMonth());
    }
    this.calendarOpen.set(open);
  }

  protected pickCalendarDay(day: TuiDay): void {
    const current = this.draftRange();
    this.draftRange.set(current instanceof TuiDay
      ? day.dayBefore(current) ? new TuiDayRange(day, current) : new TuiDayRange(current, day)
      : day);
  }

  protected isCalendarPresetActive(range: TuiDayRange): boolean {
    const selected = this.draftRange();
    return selected instanceof TuiDayRange && range.daySame(selected);
  }

  protected chooseCalendarPreset(range: TuiDayRange): void {
    this.draftRange.set(range);
    this.calendarMonth.set(range.from);
  }

  protected applyCalendarRange(): void {
    const range = this.draftRange();
    this.changeRange(range instanceof TuiDay ? new TuiDayRange(range, range) : range);
  }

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

  protected changeDirection(id: string, checked: boolean): void {
    this.selectedDirections.update(current => checked ? [...current, id] : current.filter(item => item !== id));
    this.emitFilters();
    this.readStatusCounts();
  }

  protected resetStatusFilter(): void {
    this.selectedDirections.set(this.allDirections);
    this.selectAllStatuses();
    if (this.statusOpen()) this.readStatusCounts();
  }

  protected keepAllChecked(event: MouseEvent): void {
    if (!this.selectedStatuses().length) event.preventDefault();
  }

  protected selectAllStatuses(): void {
    this.selectedStatuses.set([]);
    this.emitFilters();
  }

  protected changeStatus(id: string, checked: boolean): void {
    const current = this.selectedStatuses();
    const selected = checked ? [...current, id] : current.filter(status => status !== id);
    this.selectedStatuses.set(selected.length === this.statusOptions.length ? [] : selected);
    this.emitFilters();
  }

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
        statuses: this.selectedStatuses(),
        directions: this.selectedDirections(),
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
