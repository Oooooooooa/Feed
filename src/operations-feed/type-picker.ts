import {ChangeDetectionStrategy, Component, computed, input, linkedSignal, output} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {
  TuiButton, TuiCheckbox, TuiDataList, TuiScrollbar, TuiTitle, tuiCheckboxOptionsProvider,
} from '@taiga-ui/core';
import {paymentTypeOptions} from './payment-types';

@Component({
  selector: 'operations-type-picker',
  imports: [FormsModule, TuiButton, TuiCheckbox, TuiDataList, TuiScrollbar, TuiTitle],
  providers: [
    tuiCheckboxOptionsProvider({
      appearance: el => el.checked || el.indeterminate ? 'primary' : 'secondary-grayscale',
      icons: {
        checked: () => '@tui.pragmatic.medium.check',
        indeterminate: () => '@tui.pragmatic.medium.indeterminate',
      },
    }),
  ],
  host: {class: 'operations-type-picker', role: 'dialog', 'aria-label': 'Тип платежа'},
  template: `
    <tui-scrollbar class="operations-type-picker__results">
      <tui-data-list size="l" aria-label="Типы платежей" aria-multiselectable="true">
        @for (option of options(); track option.id) {
          <label tuiOption [attr.aria-selected]="option.checked">
            <span class="operations-type-picker__row" [class.operations-type-picker__row_child]="option.nested">
              <input tuiCheckbox type="checkbox" size="m"
                [ngModel]="option.mixed ? null : option.checked"
                (ngModelChange)="toggle(option.values, $event)" />
              <span tuiTitle>{{ option.label }}</span>
            </span>
          </label>
        }
      </tui-data-list>
    </tui-scrollbar>
    <div class="operations-type-picker__footer">
      <button type="button" tuiButton size="m" appearance="secondary"
        (click)="applySelection.emit([...draft()])">Применить</button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OperationsTypePicker {
  readonly selected = input.required<readonly string[]>();
  readonly applySelection = output<readonly string[]>();

  protected readonly draft = linkedSignal(() => new Set(this.selected()));
  protected readonly options = computed(() => {
    const draft = this.draft();
    return paymentTypeOptions.map(option => {
      const checked = option.values.every(value => draft.has(value));
      return {...option, checked, mixed: !checked && option.values.some(value => draft.has(value))};
    });
  });

  protected toggle(values: readonly string[], checked: boolean): void {
    this.draft.update(current => {
      const next = new Set(current);
      for (const value of values) {
        if (checked) next.add(value);
        else next.delete(value);
      }
      return next;
    });
  }
}
