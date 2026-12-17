import {NgTemplateOutlet} from '@angular/common';
import {ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, linkedSignal, output, signal, TemplateRef, viewChild} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {TUI_FIRST_DAY, TUI_LAST_DAY, TuiDay, TuiDayRange, TuiMonth} from '@taiga-ui/cdk';
import {TuiButton, TuiCalendar, TuiCheckbox, TuiDataList, TuiDropdown, TuiError, TuiGroup, TuiIcon, TuiNumberFormat} from '@taiga-ui/core';
import {TuiBadge, TuiCalendarRange, TuiChip, TuiComboBox, TuiDayRangePeriod, TuiFade, TuiInputNumber, TuiInputRange} from '@taiga-ui/kit';

import {OperationsAccountPicker, type OperationAccount} from './account-picker';
import {OperationsCreatorPicker} from './creator-picker';
import {OperationsTypePicker} from './type-picker';
import {paymentTypeName} from './payment-types';

export type PaymentFilterMenu =
  'statusMenu' | 'periodMenu' | 'accountMenu' | 'counterpartyMenu' | 'typeMenu' | 'creatorMenu' | 'creationMethodMenu' | 'amountMenu';

export const paymentCreationMethods = [
  'Вручную',
  'Реестр платежей',
  'Шифрованный импорт',
  'Автоимпорт',
  'Интеграция API',
  '1С',
  'Автоплатеж',
  'Другой',
] as const;

export type PaymentQuickFilter = 'signature' | 'completedWeek';

export interface PaymentFilterRow {
  readonly date: string;
  readonly status: string;
  readonly direction: 'expense' | 'income';
  readonly account: string;
  readonly counterparty: string;
  readonly creator: string;
  readonly creationMethod: string;
  readonly category: string;
  readonly paymentType: string;
  readonly purpose: string;
  readonly amount: number;
}

interface PaymentFilterSelection {
  readonly range: TuiDayRange | null;
  readonly statuses: readonly string[];
  readonly incoming: boolean;
  readonly outgoing: readonly string[];
  readonly accounts: readonly string[];
  readonly counterparties: readonly string[];
  readonly creators: readonly string[];
  readonly creationMethods: readonly string[];
  readonly categories: readonly string[];
  readonly paymentTypes: readonly string[];
  readonly purposes: readonly string[];
  readonly minAmount: number | null;
  readonly maxAmount: number | null;
}

export interface SavedPaymentFilters extends Omit<PaymentFilterSelection, 'range'> {
  readonly from: string;
  readonly to: string;
}

function savedFilterDate(value: unknown): TuiDay | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  return TuiDay.isValidDay(year, month - 1, day) ? new TuiDay(year, month - 1, day) : null;
}

@Component({
  imports: [
    FormsModule, NgTemplateOutlet, OperationsAccountPicker, OperationsCreatorPicker, OperationsTypePicker, TuiBadge, TuiButton, TuiCalendar, TuiCalendarRange, TuiCheckbox,
    TuiChip, TuiComboBox, TuiDataList, TuiDropdown, TuiFade, TuiError, TuiGroup, TuiIcon, TuiInputNumber, TuiInputRange, TuiNumberFormat,
  ],
  template: `
    @if (!tableOnly()) {
      @if (statusVariant()) {
        @if (currentDirection() !== 'income') {
          <div class="operations-status-row" role="group" aria-label="Статусы операций">
            @for (item of statusOptions; track item.id) {
              @let active = directionSelection()().includes(item.id);
              <button type="button" tuiChip size="s" [attr.aria-pressed]="active"
                [appearance]="active ? 'accent' : 'secondary-grayscale'"
                (click)="changeSelection(directionSelection(), item.id, !active)">
                {{ item.label }}
                <span tuiBadge size="s" appearance="neutral" [attr.tuiTheme]="active ? 'dark' : null">{{ statusCounts()[item.id] ?? 0 }}</span>
              </button>
            }
          </div>
        }
        <div class="operations-other-filters">
          <ng-container *ngTemplateOutlet="toolbarFilters" />
        </div>
      } @else {
        <ng-container *ngTemplateOutlet="toolbarFilters" />
      }
    }

    <ng-template #toolbarFilters>
      @if (newLayout() && !statusVariant() && currentDirection() !== 'income') {
        <div class="operations-clearable-filter">
          <button #statusTrigger type="button" tuiChip size="s" [appearance]="toolbarStatusActive() ? 'accent' : 'secondary-grayscale'"
            [tuiDropdown]="directionDropdown" [tuiDropdownOpen]="statusOpen()" (tuiDropdownOpenChange)="setStatusOpen($event)" aria-haspopup="listbox"
            [attr.aria-expanded]="statusOpen()">
            {{ currentDirection() ? 'Статус' : directionLabel() }}
            @if (toolbarStatusCount() > 1 && (currentDirection() || !allOutgoingSelected())) {
              <span tuiBadge tuiTheme="dark" size="s" appearance="neutral">{{ toolbarStatusCount() }}</span>
            }
            @if (toolbarStatusActive()) {
              <span class="operations-filter-clear-space" aria-hidden="true"></span>
            } @else {
              <tui-icon icon="@tui.pragmatic.small.chevron-down" aria-hidden="true" />
            }
          </button>
          @if (toolbarStatusActive()) {
            <button type="button" tuiIconButton size="xs" appearance=""
              class="operations-filter-clear" iconStart="@tui.x"
              (click)="resetToolbarStatusFilter(); statusTrigger.focus()">{{ currentDirection() ? 'Сбросить статусы' : 'Сбросить направления и статусы' }}</button>
          }
        </div>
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
          @if (!tableOnly()) {
            @let accountCount = accounts().length;
            @let clearAccounts = !accountsOpen() && accountCount > 0;
            <div class="operations-clearable-filter">
              <button #accountTrigger type="button" tuiChip size="s"
                [appearance]="accountsOpen() || accountCount ? 'accent' : 'secondary-grayscale'"
                [tuiDropdown]="accountPickerFromToolbar" [(tuiDropdownOpen)]="accountsOpen"
                tuiDropdownAlign="start" [tuiDropdownOffset]="4"
                [attr.aria-expanded]="accountsOpen()" aria-haspopup="dialog">
                Счет
                @if (clearAccounts) {
                  <span tuiBadge tuiTheme="dark" size="s" appearance="neutral">{{ accountCount > 99 ? '99+' : accountCount }}</span>
                  <span class="operations-filter-clear-space" aria-hidden="true"></span>
                } @else {
                  <tui-icon [icon]="accountsOpen() ? '@tui.pragmatic.small.chevron-up' : '@tui.pragmatic.small.chevron-down'"
                    aria-hidden="true" />
                }
              </button>
              @if (clearAccounts) {
                <button type="button" tuiIconButton size="xs" appearance=""
                  class="operations-filter-clear" iconStart="@tui.pragmatic.small.cross" aria-label="Сбросить фильтр по счетам"
                  (click)="applyAccounts([]); accountTrigger.focus()">Сбросить фильтр по счетам</button>
              }
            </div>
            <ng-template #accountPickerFromToolbar>
              <ng-container *ngTemplateOutlet="accountPicker; context: {trigger: accountTrigger}" />
            </ng-template>
            @let counterpartyCount = counterparties().length;
            <div class="operations-clearable-filter">
              <button #counterpartyTrigger type="button" tuiChip size="s"
                [appearance]="counterpartyCount ? 'accent' : 'secondary-grayscale'"
                [tuiDropdown]="counterpartyPicker" [(tuiDropdownOpen)]="counterpartiesOpen"
                [attr.aria-expanded]="counterpartiesOpen()" aria-haspopup="dialog">
                Контрагент
                @if (counterpartyCount) {
                  <span tuiBadge tuiTheme="dark" size="s" appearance="neutral">{{ counterpartyCount }}</span>
                  <span class="operations-filter-clear-space" aria-hidden="true"></span>
                } @else {
                  <tui-icon icon="@tui.pragmatic.small.chevron-down" aria-hidden="true" />
                }
              </button>
              @if (counterpartyCount) {
                <button type="button" tuiIconButton size="xs" appearance=""
                  class="operations-filter-clear" iconStart="@tui.x" aria-label="Сбросить фильтр по контрагентам"
                  (click)="resetCounterpartyFilter(); counterpartyTrigger.focus()">Сбросить фильтр по контрагентам</button>
              }
            </div>
          }
        }
        @if (newLayout()) {
          @let amountActive = minAmount() !== null || maxAmount() !== null;
          <div class="operations-clearable-filter">
            <button #amountTrigger type="button" tuiChip size="s"
              [appearance]="amountActive ? 'accent' : 'secondary-grayscale'"
              [tuiDropdown]="amountRangeDropdownFromToolbar" [tuiDropdownOpen]="amountOpen()"
              (tuiDropdownOpenChange)="setAmountRangeOpen($event)"
              [attr.aria-expanded]="amountOpen()" aria-haspopup="dialog">
              Сумма
              @if (amountActive) {
                <span class="operations-filter-clear-space" aria-hidden="true"></span>
              } @else {
                <tui-icon icon="@tui.pragmatic.small.chevron-down" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
              }
            </button>
            @if (amountActive) {
              <button type="button" tuiIconButton size="xs" appearance=""
                class="operations-filter-clear" iconStart="@tui.x" aria-label="Сбросить фильтр по сумме"
                (click)="resetAmountFilter(); amountTrigger.focus()">Сбросить фильтр по сумме</button>
            }
          </div>
          <ng-template #amountRangeDropdownFromToolbar>
            <ng-container *ngTemplateOutlet="amountRangeDropdown; context: {trigger: amountTrigger}" />
          </ng-template>
        } @else {
          <button type="button" tuiChip size="s" appearance="secondary-grayscale"
            [tuiDropdown]="amountDropdown" [(tuiDropdownOpen)]="amountOpen"
            [attr.aria-expanded]="amountOpen()" aria-haspopup="dialog">
            Сумма
            <tui-icon icon="@tui.pragmatic.small.chevron-down" style="color: var(--tui-text-tertiary)" aria-hidden="true" />
          </button>
        }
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
          @let typeCount = selectedPaymentTypes().length;
          @let clearTypes = !categoriesOpen() && typeCount > 0;
          <div class="operations-clearable-filter operations-payment-type-filter">
            <button #typeTrigger type="button" tuiChip size="s"
              [appearance]="categoriesOpen() || typeCount ? 'accent' : 'secondary-grayscale'"
              [class.operations-payment-type-filter__single]="clearTypes && typeCount === 1"
              [tuiDropdown]="typePickerFromToolbar" [(tuiDropdownOpen)]="categoriesOpen"
              tuiDropdownAlign="start" [tuiDropdownOffset]="4" [tuiDropdownMaxHeight]="900"
              [attr.aria-expanded]="categoriesOpen()" aria-haspopup="dialog">
              @if (clearTypes && singlePaymentType(); as name) {
                <span class="operations-payment-type-filter__name" tuiFade [title]="name">{{ name }}</span>
              } @else {
                Тип
              }
              @if (clearTypes) {
                @if (typeCount > 1) {
                  <span tuiBadge tuiTheme="dark" size="s" appearance="neutral">{{ typeCount }}</span>
                }
                <span class="operations-filter-clear-space" aria-hidden="true"></span>
              } @else {
                <tui-icon [icon]="categoriesOpen() ? '@tui.pragmatic.small.chevron-up' : '@tui.pragmatic.small.chevron-down'"
                  [style.color]="categoriesOpen() ? null : 'var(--tui-text-tertiary)'" aria-hidden="true" />
              }
            </button>
            @if (clearTypes) {
              <button type="button" tuiIconButton size="xs" appearance=""
                class="operations-filter-clear" iconStart="@tui.pragmatic.small.cross" aria-label="Сбросить фильтр по типу"
                (click)="applyTypes([]); typeTrigger.focus()">Сбросить фильтр по типу</button>
            }
          </div>
          <ng-template #typePickerFromToolbar>
            <ng-container *ngTemplateOutlet="typePicker; context: {trigger: typeTrigger}" />
          </ng-template>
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
      } @else if (!newLayout()) {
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
    </ng-template>

    <ng-template #optionCount let-count>
      <span tuiBadge size="m" appearance="neutral" style="margin-inline-start: auto">{{ count }}</span>
    </ng-template>

    <ng-template #directionDropdown>
      <tui-data-list size="l" [attr.aria-label]="currentDirection() ? 'Статусы операций' : 'Направления и статусы операций'"
        aria-multiselectable="true">
        @let selection = currentDirection() ? directionSelection() : outgoingStatuses;
        @if (!currentDirection()) {
          <label tuiOption [attr.aria-selected]="allPaymentsSelected()">
            <input tuiCheckbox size="m" type="checkbox" [ngModel]="allPaymentsSelected()"
              (click)="keepDirectionAllChecked($event)" (ngModelChange)="resetDirectionFilter()" />
            Все платежи
            <ng-container *ngTemplateOutlet="optionCount; context: {$implicit: statusCounts()['all'] ?? 0}" />
          </label>
          <hr />
          <label tuiOption [attr.aria-selected]="incomingSelected()">
            <input tuiCheckbox size="m" type="checkbox" [ngModel]="incomingSelected()"
              (ngModelChange)="selectIncoming($event)" />
            Поступления
            <ng-container *ngTemplateOutlet="optionCount; context: {$implicit: statusCounts()['income'] ?? 0}" />
          </label>
          <label tuiOption [attr.aria-selected]="allOutgoingSelected()">
            <input tuiCheckbox size="m" type="checkbox" [ngModel]="outgoingCheckboxState()"
              (ngModelChange)="selectOutgoing($event)" />
            Списания
            <ng-container *ngTemplateOutlet="optionCount; context: {$implicit: statusCounts()['expense'] ?? 0}" />
          </label>
        }
        <div role="group" [attr.aria-label]="currentDirection() === 'all' ? 'Статусы всех операций' : 'Статусы списаний'"
          [style.margin-inline-start]="currentDirection() ? null : '1rem'">
          @for (item of statusOptions; track item.id) {
            <label tuiOption [attr.aria-selected]="selection().includes(item.id)">
              <input tuiCheckbox size="m" type="checkbox" [ngModel]="selection().includes(item.id)"
                (ngModelChange)="changeSelection(selection, item.id, $event)" />
              {{ item.label }}
              <ng-container *ngTemplateOutlet="optionCount; context: {$implicit: statusCounts()[item.id] ?? 0}" />
            </label>
          }
        </div>
      </tui-data-list>
    </ng-template>

    <ng-template #newCalendarDropdown let-trigger="trigger">
      <div class="operations-calendar-picker" role="dialog" aria-label="Период операций">
        <div class="operations-calendar-picker__calendar">
          <tui-calendar [value]="draftRange()" [month]="calendarMonth()" [max]="today"
            [maxViewedMonth]="today" [showAdjacent]="true" (dayClick)="pickCalendarDay($event)"
            (monthChange)="calendarMonth.set($event)" />
          <button type="button" tuiButton size="l" appearance="secondary"
            (click)="applyCalendarRange(); trigger?.focus()">Применить</button>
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

    <ng-template #accountPicker let-trigger="trigger">
      <operations-account-picker [accounts]="accountOptions()" [selected]="accounts()"
        (applySelection)="applyAccounts($event); trigger?.focus()" />
    </ng-template>

    <ng-template #amountRangeDropdown let-trigger="trigger">
      <div class="operations-amount-picker" role="dialog" aria-label="Сумма операции">
        @if (amountBounds(); as bounds) {
          @if (amountFields) {
            <div>
              <button type="button" tuiButton size="s" appearance="flat" iconStart="@tui.pragmatic.small.cross"
                (click)="clearAmountDraft()">Сбросить</button>
            </div>
            <div tuiGroup orientation="vertical" size="l" [collapsed]="true">
              <tui-textfield tuiTextfieldSize="l" [tuiTextfieldCleaner]="true">
                <label tuiLabel>От</label>
                <input tuiInputNumber [min]="0" postfix=" ₽" [tuiNumberFormat]="{precision: 2, decimalSeparator: ','}"
                  [ngModel]="draftMin()" (ngModelChange)="draftMin.set($event)" aria-label="Сумма от" />
              </tui-textfield>
              <tui-textfield tuiTextfieldSize="l" [tuiTextfieldCleaner]="true">
                <label tuiLabel>До</label>
                <input tuiInputNumber [min]="0" postfix=" ₽" [tuiNumberFormat]="{precision: 2, decimalSeparator: ','}"
                  [ngModel]="draftMax()" (ngModelChange)="draftMax.set($event)" aria-label="Сумма до"
                  [attr.aria-invalid]="invalidAmount()" />
              </tui-textfield>
            </div>
            @if (invalidAmount()) {
              <tui-error error="Сумма «до» должна быть не меньше суммы «от»" />
            }
            <button type="button" tuiButton size="m" appearance="secondary" [disabled]="invalidAmount()"
              (click)="applyAmountRange(); trigger?.focus()">Применить</button>
          } @else {
            <tui-input-range tuiTextfieldSize="l" [tuiNumberFormat]="{precision: 2, decimalSeparator: ','}"
              [min]="bounds[0]" [max]="bounds[1]" [step]="0.01" [disabled]="bounds[0] === bounds[1]"
              [prefix]="['от ', 'до ']" [postfix]="[' ₽', ' ₽']"
              [ngModel]="draftAmountRange()" (ngModelChange)="draftAmountRange.set($event)">
              Сумма
            </tui-input-range>
            <button type="button" tuiButton size="l" appearance="secondary"
              (click)="applyAmountRange(); trigger?.focus()">Применить</button>
          }
        } @else {
          <tui-data-list emptyContent="Нет операций" />
        }
      </div>
    </ng-template>

    <ng-template #typePicker let-trigger="trigger">
      <operations-type-picker [selected]="selectedPaymentTypes()"
        (applySelection)="applyTypes($event); trigger?.focus()" />
    </ng-template>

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

    <ng-template #counterpartyPicker>
      <div class="operations-counterparty-picker" role="dialog" aria-label="Фильтр по контрагенту">
        <div class="operations-counterparty-search">
          <tui-textfield tuiTextfieldSize="m" iconStart="@tui.pragmatic.small.magnifier" [tuiTextfieldCleaner]="true">
            <input #counterpartySearch="ngModel" tuiComboBox [strict]="false" [ngModel]="null"
              placeholder="Найти контрагента" aria-label="Найти контрагента"
              [attr.aria-controls]="counterpartyOptionsId()" />
          </tui-textfield>
        </div>
        <tui-data-list [id]="counterpartyOptionsId()" size="l" aria-label="Контрагенты"
          aria-multiselectable="true" emptyContent="Контрагенты не найдены">
          @for (counterparty of matchingCounterparties(counterpartySearch.value); track counterparty) {
            <label tuiOption [attr.aria-selected]="counterparties().includes(counterparty)">
              <input tuiCheckbox size="m" type="checkbox" [ngModel]="counterparties().includes(counterparty)"
                (ngModelChange)="changeSelection(counterparties, counterparty, $event)" />
              {{ counterparty }}
            </label>
          }
        </tui-data-list>
      </div>
    </ng-template>

    <ng-template #creatorPicker let-trigger="trigger">
      <operations-creator-picker [creators]="availableCreators()" [currentCreators]="currentCreators()"
        [selected]="creators()" (applySelection)="applyCreators($event); trigger?.focus({preventScroll: true})" />
    </ng-template>

    <ng-template #creationMethodPicker let-trigger="trigger">
      <div class="payments-creation-method-picker" role="dialog" aria-label="Способ создания платежа">
        <tui-data-list size="l" aria-label="Способы создания" aria-multiselectable="true">
          @for (method of creationMethodOptions; track method) {
            <label tuiOption [attr.aria-selected]="draftCreationMethods().includes(method)">
              <input tuiCheckbox size="m" type="checkbox" [ngModel]="draftCreationMethods().includes(method)"
                (ngModelChange)="toggleCreationMethod(method, $event)" />
              {{ method }}
            </label>
          }
        </tui-data-list>
        <div class="payments-creation-method-picker__footer">
          <button type="button" tuiButton size="m" appearance="secondary"
            (click)="applyCreationMethods(); trigger?.focus({preventScroll: true})">Применить</button>
        </div>
      </div>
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

  readonly statusMenu = viewChild<TemplateRef<unknown>>('directionDropdown');
  readonly periodMenu = viewChild<TemplateRef<unknown>>('newCalendarDropdown');
  readonly accountMenu = viewChild<TemplateRef<unknown>>('accountPicker');
  readonly counterpartyMenu = viewChild<TemplateRef<unknown>>('counterpartyPicker');
  readonly typeMenu = viewChild<TemplateRef<unknown>>('typePicker');
  readonly creatorMenu = viewChild<TemplateRef<unknown>>('creatorPicker');
  readonly creationMethodMenu = viewChild<TemplateRef<unknown>>('creationMethodPicker');
  readonly amountMenu = viewChild<TemplateRef<unknown>>('amountRangeDropdown');
  readonly headerMenu = signal<PaymentFilterMenu | null>(null);

  setHeaderMenu(menu: PaymentFilterMenu, open: boolean): void {
    if (!open) {
      if (this.headerMenu() === menu) this.headerMenu.set(null);
      return;
    }

    if (menu === 'statusMenu') this.readStatusCounts();
    if (menu === 'periodMenu') this.prepareCalendar();
    if (menu === 'amountMenu') this.prepareAmountRange();
    if (menu === 'creatorMenu') {
      const widget = this.host.nativeElement.closest<HTMLElement>('.home-operations');
      const available = widget?.dataset['currentPaymentCreators'];
      this.currentCreators.set(available ? JSON.parse(available) : this.availableCreators());
    }
    if (menu === 'creationMethodMenu') this.draftCreationMethods.set(this.creationMethods());
    this.headerMenu.set(menu);
  }

  readonly initialMonth = input.required<TuiMonth>();
  readonly oldLayout = input(false);
  readonly newLayout = input(false);
  readonly tableOnly = input(false);
  readonly currentDirection = input<string | null>(null);
  readonly statusVariant = input(false);
  private readonly chipSelections = {
    all: signal<readonly string[]>([]),
    expense: signal<readonly string[]>([]),
  };
  protected readonly directionSelection = computed(() => {
    if (!this.statusVariant()) return this.currentStatuses;
    const direction = this.currentDirection();
    return this.chipSelections[direction === 'expense' ? 'expense' : 'all'];
  });
  readonly tablePreferencesChange = output<SavedPaymentFilters>();
  private readonly allDirections = ['expense', 'income'] as const;

  restoreTableFilters(saved: Partial<SavedPaymentFilters> | null): void {
    if (!saved) return;

    const list = (value: unknown) =>
      Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    const amount = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : null;
    const from = savedFilterDate(saved.from);
    const to = savedFilterDate(saved.to);
    this.applyView(null, {
      range: from && to && from.daySameOrBefore(to) ? new TuiDayRange(from, to) : null,
      statuses: list(saved.statuses),
      incoming: saved.incoming === true,
      outgoing: list(saved.outgoing),
      accounts: list(saved.accounts),
      counterparties: list(saved.counterparties),
      creators: list(saved.creators),
      creationMethods: list(saved.creationMethods),
      categories: list(saved.categories),
      paymentTypes: list(saved.paymentTypes),
      purposes: list(saved.purposes),
      minAmount: amount(saved.minAmount),
      maxAmount: amount(saved.maxAmount),
    });
  }

  headerFilterCount(menu: PaymentFilterMenu): number | null {
    switch (menu) {
      case 'statusMenu':
        if (this.directionFilterActive()) {
          return this.outgoingStatuses().length + Number(this.incomingSelected());
        }
        return this.selectedStatuses().length || null;
      case 'periodMenu': return this.range() ? 1 : null;
      case 'accountMenu': return this.accounts().length || null;
      case 'counterpartyMenu': return this.counterparties().length || null;
      case 'typeMenu': return this.selectedPaymentTypes().length || null;
      case 'creatorMenu': return this.creators().length || null;
      case 'creationMethodMenu': return this.creationMethods().length || null;
      case 'amountMenu': return (Number(this.minAmount() !== null) + Number(this.maxAmount() !== null)) || null;
    }
  }

  resetHeaderFilter(menu: PaymentFilterMenu): void {
    this.setHeaderMenu(menu, false);
    switch (menu) {
      case 'statusMenu':
        this.resetDirectionFilter();
        return;
      case 'periodMenu':
        this.changeRange(null);
        return;
      case 'accountMenu':
        this.accounts.set([]);
        break;
      case 'counterpartyMenu':
        this.counterparties.set([]);
        break;
      case 'typeMenu':
        this.selectedPaymentTypes.set([]);
        break;
      case 'creatorMenu':
        this.creators.set([]);
        break;
      case 'creationMethodMenu':
        this.creationMethods.set([]);
        break;
      case 'amountMenu':
        this.resetAmountFilter();
        return;
    }
    this.emitFilters();
  }
  protected readonly statusOptions = [
    {id: 'completed', label: 'Исполненные'},
    {id: 'signature', label: 'На подпись'},
    {id: 'queued', label: 'В очереди'},
    {id: 'rejected', label: 'Отклоненные'},
    {id: 'draft', label: 'Черновики'},
  ];
  protected readonly statusOpen = linkedSignal<string | null, boolean>({
    source: this.currentDirection,
    computation: () => false,
  });
  protected readonly statusCounts = signal<Partial<Record<string, number>>>({});
  protected readonly incomingSelected = signal(false);
  protected readonly outgoingStatuses = signal<readonly string[]>([]);
  protected readonly currentStatuses = signal<readonly string[]>([]);
  protected readonly toolbarStatusCount = computed(() =>
    (this.currentDirection() ? this.directionSelection()() : this.outgoingStatuses()).length);
  protected readonly toolbarStatusActive = computed(() =>
    this.currentDirection() ? this.toolbarStatusCount() > 0 : this.directionFilterActive());
  protected readonly allOutgoingSelected = computed(() => this.outgoingStatuses().length === this.statusOptions.length);
  protected readonly outgoingCheckboxState = computed(() => {
    if (!this.outgoingStatuses().length) return false;
    return this.allOutgoingSelected() ? true : null;
  });
  protected readonly allPaymentsSelected = computed(() => !this.incomingSelected() && !this.outgoingStatuses().length);
  protected readonly directionFilterActive = computed(() =>
    !this.allPaymentsSelected() && !(this.incomingSelected() && this.allOutgoingSelected()));
  protected readonly directionLabel = computed(() => {
    if (!this.directionFilterActive()) return 'Все платежи';
    const statuses = this.outgoingStatuses();
    const incoming = this.incomingSelected();
    if (!statuses.length) return 'Поступления';
    if (this.allOutgoingSelected()) return 'Списания';
    if (statuses.length === 1) {
      const label = this.statusOptions.find(item => item.id === statuses[0])!.label;
      return incoming ? `Поступления + ${label.toLocaleLowerCase('ru')}` : label;
    }
    return incoming ? 'Поступления + списания' : 'Списания';
  });

  protected setStatusOpen(open: boolean): void {
    if (open) this.readStatusCounts();
    this.statusOpen.set(open);
  }

  readStatusCounts(): void {
    const tabs = this.host.nativeElement.closest('.home-operations')?.querySelector('.home-status-tabs');
    const counts: Record<string, number> = {
      all: Number(tabs?.getAttribute('data-operation-all-count') ?? 0),
      income: Number(tabs?.getAttribute('data-operation-income-count') ?? 0),
      expense: Number(tabs?.getAttribute('data-operation-expense-count') ?? 0),
    };
    for (const option of tabs?.querySelectorAll<HTMLButtonElement>('[data-operation-status]') ?? []) {
      const id = option.dataset['operationStatus'];
      if (id && id !== 'all') {
        counts[id] = this.currentDirection()
          ? Number(option.querySelector('[data-operation-count]')?.textContent ?? 0)
          : Number(option.dataset['operationOutgoingCount'] ?? 0);
      }
    }
    this.statusCounts.set(counts);
  }

  protected readonly selectedStatuses = signal<readonly string[]>([]);
  readonly categories = input.required<readonly string[]>();
  readonly availableAccounts = input.required<readonly string[]>();
  readonly accountOptions = input<readonly OperationAccount[]>([]);
  readonly availableCounterparties = input.required<readonly string[]>();
  protected readonly counterpartyOptionsId = computed(() =>
    this.tableOnly() ? 'payments-table-counterparty-options' : 'operations-counterparty-options');
  protected readonly periods = [new TuiDayRangePeriod(new TuiDayRange(TUI_FIRST_DAY, TUI_LAST_DAY), 'За все время')];
  protected readonly range = signal<TuiDayRange | null>(null);
  protected readonly today = TuiDay.currentLocal();
  private readonly thisWeek = new TuiDayRange(this.today.append({day: -this.today.dayOfWeek(true)}), this.today);
  protected readonly calendarMonth = signal<TuiMonth>(this.today);
  protected readonly draftRange = signal<TuiDayRange | TuiDay | null>(null);
  protected readonly calendarPresets = this.createCalendarPresets();

  readonly paymentRows = input<readonly PaymentFilterRow[]>([]);
  readonly quickFilterCounts = computed(() => {
    const from = this.thisWeek.from.toJSON();
    const to = this.thisWeek.to.toJSON();
    const counts = {signature: 0, completedWeek: 0};
    for (const {date, status} of this.paymentRows()) {
      if (status === 'signature') counts.signature++;
      if (status === 'completed' && date >= from && date <= to) counts.completedWeek++;
    }
    return counts;
  });

  private readonly selectedView = signal<PaymentQuickFilter | 'custom' | null>(null);
  readonly activeQuickFilter = this.selectedView.asReadonly();
  private readonly customSelection = signal<PaymentFilterSelection | null>(null);
  readonly hasCustomFilter = computed(() => this.customSelection() !== null);
  readonly customFilterCount = computed(() => {
    const selection = this.customSelection();
    if (!selection) return 0;

    const {range, statuses, accounts, counterparties, categories, paymentTypes, purposes, creators, creationMethods, minAmount, maxAmount} = selection;
    const {directions, outgoingStatuses} = this.directionFacets(selection);
    const from = range?.from.toJSON();
    const to = range?.to.toJSON();
    return this.paymentRows().filter(row =>
      (!from || !to || (row.date >= from && row.date <= to))
      && (!statuses.length || statuses.includes(row.status))
      && directions.includes(row.direction)
      && (row.direction !== 'expense' || !outgoingStatuses.length || outgoingStatuses.includes(row.status))
      && (!accounts.length || accounts.includes(row.account))
      && (!counterparties.length || counterparties.includes(row.counterparty))
      && (!categories.length || categories.includes(row.category))
      && (!paymentTypes.length || paymentTypes.includes(row.paymentType))
      && (!purposes.length || purposes.includes(row.purpose))
      && (!creators.length || creators.includes(row.creator))
      && (!creationMethods.length || creationMethods.includes(row.creationMethod))
      && (minAmount === null || row.amount >= minAmount)
      && (maxAmount === null || row.amount <= maxAmount)
    ).length;
  });
  readonly canSaveCustomFilter = computed(() => {
    if (this.selectedView() !== null) return false;
    const {range, statuses, accounts, counterparties, categories, paymentTypes, purposes, creators, creationMethods, minAmount, maxAmount} =
      this.filterSelection();
    return !!(range || statuses.length || this.directionFilterActive() || accounts.length
      || counterparties.length || categories.length || paymentTypes.length || purposes.length || creators.length || creationMethods.length
      || minAmount !== null || maxAmount !== null);
  });

  toggleQuickFilter(filter: PaymentQuickFilter): void {
    const next = this.selectedView() === filter ? null : filter;
    this.applyView(next, {
      ...this.emptySelection(),
      range: next === 'completedWeek' ? this.thisWeek : null,
      statuses: next === 'completedWeek' ? ['completed'] : next ? ['signature'] : [],
    });
  }

  saveCustomFilter(): void {
    if (!this.canSaveCustomFilter()) return;
    this.customSelection.set(this.filterSelection());
    this.selectedView.set('custom');
  }

  toggleCustomFilter(): void {
    const selection = this.customSelection();
    if (!selection) return;
    const active = this.selectedView() === 'custom';
    this.applyView(active ? null : 'custom', active ? this.emptySelection() : selection);
  }

  private emptySelection(): PaymentFilterSelection {
    return {
      range: null, statuses: [], incoming: false, outgoing: [], accounts: [], counterparties: [],
      categories: [], paymentTypes: [], purposes: [], creators: [], creationMethods: [], minAmount: null, maxAmount: null,
    };
  }

  private readonly filterSelection = computed<PaymentFilterSelection>(() => ({
    range: this.range(),
    statuses: this.selectedStatuses(),
    incoming: this.incomingSelected(),
    outgoing: this.outgoingStatuses(),
    accounts: this.accounts(),
    counterparties: this.counterparties(),
    categories: this.selectedCategories(),
    paymentTypes: this.selectedPaymentTypes(),
    purposes: this.purposes(),
    creators: this.creators(),
    creationMethods: this.creationMethods(),
    minAmount: this.minAmount(),
    maxAmount: this.maxAmount(),
  }));

  private applyView(view: PaymentQuickFilter | 'custom' | null, selection: PaymentFilterSelection): void {
    this.selectedStatuses.set(selection.statuses);
    this.incomingSelected.set(selection.incoming);
    this.outgoingStatuses.set(selection.outgoing);
    this.accounts.set(selection.accounts);
    this.counterparties.set(selection.counterparties);
    this.selectedCategories.set(selection.categories);
    this.selectedPaymentTypes.set(selection.paymentTypes);
    this.purposes.set(selection.purposes);
    this.creators.set(selection.creators);
    this.creationMethods.set(selection.creationMethods);
    this.minAmount.set(selection.minAmount);
    this.maxAmount.set(selection.maxAmount);
    this.range.set(selection.range);
    this.headerMenu.set(null);
    this.emitFilters(view);
  }

  private createCalendarPresets(): readonly TuiDayRangePeriod[] {
    const today = this.today;
    const week = this.thisWeek.from;
    const month = new TuiDay(today.year, today.month, 1);
    const quarter = new TuiDay(today.year, today.month - today.month % 3, 1);
    const year = new TuiDay(today.year, 0, 1);
    const preset = (name: string, from: TuiDay, to: TuiDay) =>
      new TuiDayRangePeriod(new TuiDayRange(from, to), name);

    return [
      new TuiDayRangePeriod(this.thisWeek, 'Эта неделя'),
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
    if (open) this.prepareCalendar();
    this.calendarOpen.set(open);
  }

  private prepareCalendar(): void {
    this.draftRange.set(this.range());
    this.calendarMonth.set(this.range()?.from ?? this.initialMonth());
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
  protected readonly purposes = signal<readonly string[]>([]);
  protected readonly selectedPaymentTypes = signal<readonly string[]>([]);
  protected readonly singlePaymentType = computed(() => {
    const types = this.selectedPaymentTypes();
    return types.length === 1 ? paymentTypeName(types[0]) : '';
  });
  protected readonly minAmount = signal<number | null>(null);
  protected readonly maxAmount = signal<number | null>(null);
  protected readonly favoriteOnly = signal(false);
  protected readonly calendarOpen = signal(false);
  protected readonly accountsOpen = signal(false);
  protected readonly counterpartiesOpen = signal(false);
  protected readonly categoriesOpen = signal(false);
  protected readonly amountOpen = signal(false);

  protected selectOutgoing(checked: boolean): void {
    this.outgoingStatuses.set(checked ? this.statusOptions.map(item => item.id) : []);
    this.emitFilters();
  }

  protected selectIncoming(checked: boolean): void {
    this.incomingSelected.set(checked);
    this.emitFilters();
  }

  protected keepDirectionAllChecked(event: MouseEvent): void {
    if (this.allPaymentsSelected()) event.preventDefault();
  }

  protected resetToolbarStatusFilter(): void {
    if (this.currentDirection()) {
      this.directionSelection().set([]);
      this.emitFilters();
    } else {
      this.resetDirectionFilter();
    }
  }

  protected resetDirectionFilter(): void {
    this.selectedStatuses.set([]);
    this.incomingSelected.set(false);
    this.outgoingStatuses.set([]);
    this.emitFilters();
    if (this.statusOpen()) this.readStatusCounts();
  }

  protected changeRange(range: TuiDayRange | null): void {
    this.range.set(range?.daySame(this.periods[0].range) ? null : range);
    this.calendarOpen.set(false);
    this.setHeaderMenu('periodMenu', false);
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

  protected applyAccounts(accounts: readonly string[]): void {
    this.accounts.set(accounts);
    this.accountsOpen.set(false);
    this.setHeaderMenu('accountMenu', false);
    this.emitFilters();
  }

  protected applyTypes(types: readonly string[]): void {
    this.selectedPaymentTypes.set(types);
    this.categoriesOpen.set(false);
    this.setHeaderMenu('typeMenu', false);
    this.emitFilters();
  }

  protected resetCounterpartyFilter(): void {
    this.counterparties.set([]);
    this.emitFilters();
  }

  protected matchingCounterparties(search: string | null): readonly string[] {
    const query = search?.trim().toLocaleLowerCase('ru') ?? '';
    return this.availableCounterparties().filter(name => name.toLocaleLowerCase('ru').includes(query));
  }

  protected readonly creators = signal<readonly string[]>([]);
  protected readonly currentCreators = signal<readonly string[]>([]);
  protected readonly availableCreators = computed(() =>
    [...new Set(this.paymentRows().map(payment => payment.creator))].sort((a, b) => a.localeCompare(b, 'ru'))
  );

  protected applyCreators(creators: readonly string[]): void {
    this.creators.set(creators);
    this.setHeaderMenu('creatorMenu', false);
    this.emitFilters();
  }

  protected readonly creationMethodOptions = paymentCreationMethods;
  private readonly creationMethods = signal<readonly string[]>([]);
  protected readonly draftCreationMethods = signal<readonly string[]>([]);

  protected toggleCreationMethod(method: string, checked: boolean): void {
    this.draftCreationMethods.update(current => checked ? [...current, method] : current.filter(value => value !== method));
  }

  protected applyCreationMethods(): void {
    this.creationMethods.set(this.draftCreationMethods());
    this.setHeaderMenu('creationMethodMenu', false);
    this.emitFilters();
  }

  protected readonly amountBounds = computed((): readonly [number, number] | null => {
    const amounts = this.paymentRows().map(row => row.amount).filter(Number.isFinite);
    return amounts.length ? [Math.min(...amounts), Math.max(...amounts)] : null;
  });

  protected readonly draftAmountRange = signal<readonly [number, number]>([0, 0]);

  protected setAmountRangeOpen(open: boolean): void {
    if (open) this.prepareAmountRange();
    this.amountOpen.set(open);
  }

  protected readonly amountFields = !!this.host.nativeElement.closest('[data-amount-fields]');
  protected readonly draftMin = signal<number | null>(null);
  protected readonly draftMax = signal<number | null>(null);
  protected readonly invalidAmount = computed(() => {
    const from = this.draftMin();
    const to = this.draftMax();
    return from !== null && to !== null && from > to;
  });

  protected clearAmountDraft(): void {
    this.draftMin.set(null);
    this.draftMax.set(null);
  }

  private prepareAmountRange(): void {
    if (this.amountFields) {
      this.draftMin.set(this.minAmount());
      this.draftMax.set(this.maxAmount());
      return;
    }
    const bounds = this.amountBounds();
    if (bounds) {
      this.draftAmountRange.set([this.minAmount() ?? bounds[0], this.maxAmount() ?? bounds[1]]);
    }
  }

  protected applyAmountRange(): void {
    if (this.amountFields) {
      if (this.invalidAmount()) return;
      this.minAmount.set(this.draftMin());
      this.maxAmount.set(this.draftMax());
    } else {
      const bounds = this.amountBounds();
      if (!bounds) return;
      const [from, to] = this.draftAmountRange();
      this.minAmount.set(from <= bounds[0] ? null : from);
      this.maxAmount.set(to >= bounds[1] ? null : to);
    }
    this.amountOpen.set(false);
    this.setHeaderMenu('amountMenu', false);
    this.emitFilters();
  }

  protected resetAmountFilter(): void {
    this.minAmount.set(null);
    this.maxAmount.set(null);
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

  private directionFacets({incoming, outgoing}: Pick<PaymentFilterSelection, 'incoming' | 'outgoing'>) {
    return {
      directions: incoming || outgoing.length
        ? this.allDirections.filter(id => id === 'income' ? incoming : outgoing.length > 0)
        : this.allDirections,
      outgoingStatuses: outgoing.length === this.statusOptions.length ? [] : outgoing,
    };
  }

  private emitFilters(view: PaymentQuickFilter | 'custom' | null = null): void {
    this.selectedView.set(view);
    const {range, purposes, creators, creationMethods, incoming, outgoing, paymentTypes, ...selection} = this.filterSelection();
    const {directions, outgoingStatuses} = this.directionFacets({incoming, outgoing});
    const from = range?.from.toJSON() ?? '';
    const to = range?.to.toJSON() ?? '';
    if (this.tableOnly()) {
      this.tablePreferencesChange.emit({from, to, ...selection, purposes, creators, creationMethods, incoming, outgoing, paymentTypes});
    }

    this.host.nativeElement.dispatchEvent(new CustomEvent(this.tableOnly() ? 'operations-table-facets' : 'operations-facets', {
      bubbles: true,
      detail: {
        from,
        to,
        ...selection,
        directions,
        ...(outgoingStatuses.length ? {outgoingStatuses} : {}),
        ...(this.tableOnly()
          ? {purposes, creators, creationMethods}
          : {currentStatuses: this.currentStatuses(), chipStatuses: {
              all: this.chipSelections.all(), expense: this.chipSelections.expense(),
            }}),
        ...(this.newLayout() ? {paymentTypes} : {}),
        favoriteOnly: this.favoriteOnly(),
      },
    }));
  }
}
