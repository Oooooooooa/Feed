import {ChangeDetectionStrategy, Component, computed, effect, ElementRef, input, linkedSignal, output, signal, viewChild} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {
  TuiButton, TuiCheckbox, TuiDataList, TuiInput, TuiLink, TuiScrollbar,
  tuiCheckboxOptionsProvider, tuiCommonIconsProvider,
} from '@taiga-ui/core';
import {TuiChip, TuiFade} from '@taiga-ui/kit';

export function shortPaymentCreatorName(name: string): string {
  const [surname, ...names] = name.split(' ');
  return [surname, ...names.map(part => part[0] + '.')].join(' ');
}

const normalizeName = (name: string) => name.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е');

@Component({
  selector: 'operations-creator-picker',
  imports: [FormsModule, TuiButton, TuiCheckbox, TuiChip, TuiDataList, TuiFade, TuiInput, TuiLink, TuiScrollbar],
  providers: [
    tuiCommonIconsProvider({close: '@tui.pragmatic.small.cross'}),
    tuiCheckboxOptionsProvider({
      appearance: checkbox => checkbox.checked ? 'primary' : 'secondary-grayscale',
      icons: {
        checked: () => '@tui.pragmatic.medium.check',
        indeterminate: () => '@tui.minus',
      },
    }),
  ],
  host: {class: 'payments-creator-picker', role: 'dialog', 'aria-label': 'Фильтр по сотрудникам'},
  template: `
    <div class="payments-creator-picker__controls">
      <tui-textfield tuiTextfieldSize="m" iconStart="@tui.pragmatic.small.magnifier" [tuiTextfieldCleaner]="true">
        <input tuiInput [ngModel]="query()" (ngModelChange)="query.set($event || '')"
          [placeholder]="searchFocused() ? 'Введите хотя бы 3 символа' : 'Фамилия, имя, отчество'"
          (focus)="searchFocused.set(true)" (blur)="searchFocused.set(false)"
          aria-label="Фамилия, имя, отчество" aria-controls="payments-creator-options" />
      </tui-textfield>
      @if (draft().length) {
        <div class="payments-creator-picker__selection" [class.is-expanded]="expanded()"
          id="payments-creator-selection" role="group" aria-label="Выбранные сотрудники">
          <div #selectionList class="operations-account-picker__selected payments-creator-picker__chips">
            @for (creator of draft(); track creator; let index = $index) {
              <span tuiChip size="s" appearance="secondary-grayscale" [title]="creator"
                [attr.inert]="!expanded() && index >= visibleChips() ? '' : null">
                <span tuiFade class="operations-account-picker__chip-name">{{ shortName(creator) }}</span>
                <button tuiIconButton type="button" iconStart="@tui.pragmatic.small.cross"
                  (click)="toggleCreator(creator, false)">Убрать {{ creator }}</button>
              </span>
            }
          </div>
        </div>
        @if (visibleChips() < draft().length) {
          <button tuiLink type="button" [attr.aria-expanded]="expanded()" aria-controls="payments-creator-selection"
            (click)="expanded.set(!expanded())">
            {{ expanded() ? 'Свернуть' : 'Показать ещё ' + (draft().length - visibleChips()) }}
          </button>
        }
      }
    </div>
    <hr class="operations-account-picker__divider" />
    <tui-scrollbar class="payments-creator-picker__results">
      <tui-data-list id="payments-creator-options" size="l" aria-label="Сотрудники" aria-multiselectable="true"
        emptyContent="Ничего не найдено">
        @for (creator of matchingCreators().slice(0, resultLimit); track creator) {
          <label tuiOption [attr.aria-selected]="draft().includes(creator)">
            <input tuiCheckbox size="m" type="checkbox" [ngModel]="draft().includes(creator)"
              (ngModelChange)="toggleCreator(creator, $event)" />
            <span tuiFade [title]="creator">{{ creator }}</span>
          </label>
        }
        @if (matchingCreators().length > resultLimit) {
          <p class="operations-account-picker__hint">
            {{ searching() ? 'Если человек не найден, уточните поиск' : 'Если человека нет в списке, используйте поиск' }}
          </p>
        }
      </tui-data-list>
    </tui-scrollbar>
    @if (matchingCreators().length || draft().length || selected().length) {
      <div class="payments-creator-picker__controls">
        <button type="button" tuiButton size="m" appearance="secondary"
          (click)="applySelection.emit(draft())">Применить</button>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OperationsCreatorPicker {
  readonly creators = input.required<readonly string[]>();
  readonly currentCreators = input.required<readonly string[]>();
  readonly selected = input.required<readonly string[]>();
  readonly applySelection = output<readonly string[]>();

  protected readonly draft = linkedSignal(() => this.selected());
  protected readonly query = signal('');
  protected readonly searchFocused = signal(false);
  protected readonly expanded = signal(false);
  protected readonly visibleChips = signal(Infinity);
  protected readonly resultLimit = 20;
  protected readonly shortName = shortPaymentCreatorName;
  protected readonly searching = computed(() => this.query().trim().length >= 3);
  protected readonly matchingCreators = computed(() => {
    if (!this.searching()) return this.currentCreators();
    const words = normalizeName(this.query()).split(/\s+/);
    return this.creators().filter(name => words.every(word => normalizeName(name).includes(word)));
  });
  private readonly selectionList = viewChild<ElementRef<HTMLElement>>('selectionList');

  constructor() {
    effect(onCleanup => {
      const list = this.selectionList()?.nativeElement;
      if (!list) return;
      this.draft();

      const measure = () => {
        const rowStarts = new Set<number>();
        const chips = [...list.children] as HTMLElement[];
        const firstHidden = chips.findIndex(chip => {
          rowStarts.add(chip.offsetTop);
          return rowStarts.size > 2;
        });
        this.visibleChips.set(firstHidden < 0 ? chips.length : firstHidden);
      };
      const observer = new ResizeObserver(measure);
      observer.observe(list);
      const frame = requestAnimationFrame(measure);
      onCleanup(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }

  protected toggleCreator(creator: string, checked: boolean): void {
    this.draft.update(current => checked ? [...current, creator] : current.filter(value => value !== creator));
  }
}
