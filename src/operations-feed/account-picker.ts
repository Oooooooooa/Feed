import {ChangeDetectionStrategy, Component, computed, input, linkedSignal, output, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {
  TuiButton, TuiCheckbox, TuiDataList, TuiInput, TuiScrollbar, TuiTitle,
  tuiCheckboxOptionsProvider, tuiCommonIconsProvider,
} from '@taiga-ui/core';
import {TuiChip, TuiFade} from '@taiga-ui/kit';

export interface OperationAccount {
  readonly number: string;
  readonly name: string;
}

function compactAccountNumber(number: string): string {
  return number.replace(/[\s.]/g, '');
}

@Component({
  selector: 'operations-account-picker',
  imports: [FormsModule, TuiButton, TuiCheckbox, TuiChip, TuiDataList, TuiFade, TuiInput, TuiScrollbar, TuiTitle],
  providers: [
    tuiCommonIconsProvider({close: '@tui.pragmatic.small.cross'}),
    tuiCheckboxOptionsProvider({
      appearance: el => el.checked ? 'primary' : 'secondary-grayscale',
      icons: {
        checked: () => '@tui.pragmatic.medium.check',
        indeterminate: () => '@tui.minus',
      },
    }),
  ],
  host: {class: 'operations-account-picker', role: 'dialog', 'aria-label': 'Счет списания'},
  template: `
    <div class="operations-account-picker__controls">
      <tui-textfield tuiTextfieldSize="m" iconStart="@tui.pragmatic.small.magnifier" [tuiTextfieldCleaner]="true">
        <input tuiInput [ngModel]="query()" (ngModelChange)="query.set($event || '')"
          placeholder="Название или номер счета" aria-label="Название или номер счета" />
      </tui-textfield>
      @if (selectedAccounts().length) {
        <tui-scrollbar class="operations-account-picker__selected-scroll">
          <div class="operations-account-picker__selected" role="group" aria-label="Выбранные счета">
            @for (account of selectedAccounts(); track account.number) {
              <span tuiChip appearance="secondary-grayscale" size="s" [title]="account.name">
                <span class="operations-account-picker__chip-name" tuiFade>{{ account.name }}</span>
                <span>*{{ account.number.slice(-4) }}</span>
                <button tuiIconButton type="button" iconStart="@tui.pragmatic.small.cross"
                  (click)="toggleAccount(account.number, false)">Убрать {{ account.name }} *{{ account.number.slice(-4) }}</button>
              </span>
            }
          </div>
        </tui-scrollbar>
      }
    </div>
    <hr class="operations-account-picker__divider" />
    <tui-scrollbar class="operations-account-picker__results">
      <tui-data-list size="l" aria-label="Счета" aria-multiselectable="true" emptyContent="Ничего не найдено">
        @for (account of matchingAccounts().slice(0, accountLimit); track account.number) {
          <label tuiOption [attr.aria-selected]="draft().includes(account.number)">
            <input tuiCheckbox type="checkbox" size="m" [ngModel]="draft().includes(account.number)"
              (ngModelChange)="toggleAccount(account.number, $event)" />
            <span tuiTitle>
              {{ account.name }}
              <span tuiSubtitle>{{ formatAccountNumber(account.number) }}</span>
            </span>
          </label>
        }
      </tui-data-list>
      @if (matchingAccounts().length > accountLimit) {
        <p class="operations-account-picker__hint">
          {{ query().trim() ? 'Если счет не найден, уточните поиск' : 'Если счета нет в списке, используйте поиск' }}
        </p>
      }
    </tui-scrollbar>
    @if (matchingAccounts().length) {
      <div class="operations-account-picker__controls">
        <button type="button" tuiButton size="m" appearance="secondary"
          (click)="applySelection.emit(draft())">Применить</button>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OperationsAccountPicker {
  readonly accounts = input.required<readonly OperationAccount[]>();
  readonly selected = input.required<readonly string[]>();
  readonly applySelection = output<readonly string[]>();

  protected readonly draft = linkedSignal(() => this.selected());
  protected readonly query = signal('');
  protected readonly accountLimit = 20;

  protected readonly selectedAccounts = computed(() => {
    const accounts = new Map(this.accounts().map(account => [account.number, account]));
    return this.draft().flatMap(number => accounts.get(number) ?? []);
  });

  protected readonly matchingAccounts = computed(() => {
    const query = this.query().trim().toLocaleLowerCase('ru').replaceAll('ё', 'е');
    const number = compactAccountNumber(query);

    return this.accounts().filter(account =>
      account.name.toLocaleLowerCase('ru').replaceAll('ё', 'е').includes(query)
      || (number && compactAccountNumber(account.number).includes(number))
    );
  });

  protected formatAccountNumber(number: string): string {
    return compactAccountNumber(number).replace(/^(\d{5})(\d{3})(\d)(\d{4})(\d{7})$/, '$1 $2 $3 $4 $5');
  }

  protected toggleAccount(number: string, checked: boolean): void {
    this.draft.update(accounts => checked ? [...accounts, number] : accounts.filter(value => value !== number));
  }
}
