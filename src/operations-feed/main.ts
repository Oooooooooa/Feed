import {NgTemplateOutlet} from '@angular/common';
import {ApplicationRef, ChangeDetectionStrategy, Component, ElementRef, Signal, Type, computed, createComponent, inject, input, linkedSignal, signal, type WritableSignal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {createApplication} from '@angular/platform-browser';
import {TuiTable} from '@taiga-ui/addon-table';
import {TuiDay, TuiResizable, TuiResizer} from '@taiga-ui/cdk';
import {TuiButton, TuiDropdown, TuiIcon, TuiIconPipe, TuiInput, TuiLink, TuiLoader, TuiPopup, TuiPopups, TuiScrollbar, TuiTitle, tuiAssetsPathProvider} from '@taiga-ui/core';
import {provideEventPlugins} from '@taiga-ui/event-plugins';
import {TUI_DEFAULT_LANGUAGE, TUI_RUSSIAN_LANGUAGE} from '@taiga-ui/i18n';
import {TuiActionBar, TuiBadge, TuiBadgeNotification, TuiChip, TuiFade, TuiSegmented, tuiBadgeOptionsProvider} from '@taiga-ui/kit';
import {TuiBlockStatus, TuiHeader} from '@taiga-ui/layout';
import {OperationFilters, paymentCreationMethods, type PaymentFilterRow, type PaymentQuickFilter} from './filters';
import {shortPaymentCreatorName} from './creator-picker';
import {createHomeFeed, samplePaymentPurpose, type FeedLayout} from './home-feed';
import {homePaymentType} from './payment-types';
import {PaymentColumnSettings, type PaymentColumn, type PaymentColumnLayout, type PaymentColumnWidths, type PaymentSortField} from './payment-columns';
import {PaymentsNavigation, type PaymentsSection} from './payments-navigation';
import {createPaymentTablePreferences, type PaymentTablePreferences} from './payment-table-preferences';
import {ShowcaseOperationCell, operationAvatarAssets, type PaymentTableRow} from './operation-cell';
import {hash, showcaseOperationDetails} from './showcase-details';

const sections = [
  {id: 'operations', label: 'Операции'},
  {id: 'work', label: 'В работе'},
  {id: 'draft', label: 'Черновики'},
] as const;

type OperationSection = typeof sections[number]['id'];

const paymentEmployees = [
  'Иванов Павел Константинович', 'Смирнова Анна Викторовна', 'Кузнецов Дмитрий Николаевич',
  'Попова Елена Андреевна', 'Васильев Илья Михайлович', 'Соколова Мария Сергеевна',
  'Михайлов Алексей Владимирович', 'Новикова Ольга Петровна', 'Фёдоров Николай Алексеевич',
  'Морозова Татьяна Игоревна', 'Волков Роман Сергеевич', 'Алексеева Ирина Дмитриевна',
  'Лебедев Виктор Геннадьевич', 'Семёнова Наталья Константиновна', 'Егоров Михаил Юрьевич',
  'Павлова Екатерина Романовна', 'Козлов Григорий Валерьевич', 'Степанова Вера Олеговна',
  'Николаев Олег Евгеньевич', 'Орлова Ксения Львовна',
];

const paymentStatusAppearances = {
  completed: 'positive',
  signature: 'warning',
  queued: 'warning',
  rejected: 'negative',
  draft: 'neutral',
} as const;

const paymentTypeLabels: Partial<Record<string, string>> = {
  'Переводы между своими счетами в Т-Бизнесе': 'Перевод',
  'Кредиты': 'Кредит',
};

@Component({
  imports: [TuiLink, TuiTitle, PaymentColumnSettings],
  hostDirectives: [{directive: TuiHeader, inputs: ['tuiHeader']}],
  template: `
    @if (!paymentsPage() || showPaymentsTitle()) {
      <h2 tuiTitle>
        @if (oldLayout()) {
          <span class="operations-heading-sections operations-medium-text" role="group" aria-label="Разделы операций">
            @for (section of sections; track section.id) {
              <button type="button"
                [attr.aria-pressed]="activeSection() === section.id"
                (click)="selectSection(section.id)">{{ section.label }}</button>
            }
          </span>
        } @else {
          <span class="operations-medium-text">{{ newLayout() ? 'Платежи' : 'Платежи и операции' }}</span>
        }
      </h2>
    }
    @if (paymentsPage() && paymentsSection() === 'payments' && columnLayout(); as layout) {
      <payment-column-settings [layout]="layout" />
    }
    @if (!oldLayout() && !paymentsPage()) {
      <div tuiAccessories>
        <a tuiLink href="#payments" (click)="openPayments($event)">{{ newLayout() ? 'Все' : 'К платежам' }}</a>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationsHeading {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly oldLayout = input(false);
  readonly newLayout = input(false);
  readonly paymentsPage = input(false);
  readonly showPaymentsTitle = input(false);
  readonly paymentsSection = input<PaymentsSection>('payments');
  readonly columnLayout = input<WritableSignal<PaymentColumnLayout>>();
  protected readonly sections = sections;
  protected readonly activeSection = linkedSignal<boolean, OperationSection>({
    source: this.oldLayout,
    computation: () => 'operations',
  });

  protected selectSection(section: OperationSection): void {
    this.activeSection.set(section);
    this.host.nativeElement.dispatchEvent(new CustomEvent('operations-section', {bubbles: true, detail: section}));
  }

  protected openPayments(event: MouseEvent): void {
    const item = document.querySelector<HTMLButtonElement>('.nav-item[data-page="payments"]');

    if (item) {
      event.preventDefault();
      item.click();
    }
  }
}

@Component({
  imports: [TuiTitle],
  hostDirectives: [{directive: TuiHeader, inputs: ['tuiHeader']}],
  template: '<span tuiTitle><span class="operations-medium-text">{{ date() }}</span></span>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class DateHeading {
  readonly date = input.required<string>();
}

@Component({
  imports: [FormsModule, TuiInput],
  template: `
    <tui-textfield tuiTextfieldSize="m"
      [iconStart]="newLayout() ? '@tui.pragmatic.small.magnifier' : '@tui.search'" [tuiTextfieldCleaner]="true">
      <input tuiInput [type]="newLayout() ? 'text' : 'search'" ngModel role="searchbox" aria-label="Поиск операций"
        [placeholder]="newLayout() ? 'Контрагент, назначение, счет, номер платежки или сумма' : 'Контрагент, назначение, счет или сумма'" />
    </tui-textfield>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationsSearch {
  readonly newLayout = input(false);
}

@Component({
  imports: [TuiBlockStatus, TuiIconPipe],
  host: {'data-platform': 'web'},
  template: `
    <tui-block-status size="m" class="card" [card]="true">
      <img tuiSlot="top" alt="" [src]="(newLayout() ? '@tui.illustrations.common.magnifier-light' : '@tui.illustrations.common.drawer-empty-light') | tuiIcon" />
      <div>{{ message() }}</div>
    </tui-block-status>
  `,
  styles: `
    :host {
      display: block;
      block-size: 30rem;
    }

    .card {
      background-color: var(--tui-background-base-alt);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationsEmptyState {
  readonly message = input.required<string>();
  readonly newLayout = input(false);
}

@Component({
  imports: [TuiActionBar, TuiButton, TuiLink, TuiPopup],
  template: `
    <tui-action-bar *tuiPopup="count() > 0" class="operations-selection-bar" size="m" aria-label="Действия с выбранными платежами">
      <span class="operations-selection-summary">
        <span>{{ count() }} {{ paymentWord() }} на {{ total() }}</span>
        <button type="button" tuiLink (click)="run('all')">Выбрать все</button>
      </span>
      @if (signatureCount()) {
        <button type="button" tuiButton size="m" appearance="primary" iconStart="@tui.pragmatic.medium.signature" (click)="run('sign')">
          Подписать {{ signatureCount() }}
        </button>
      }
      <button type="button" tuiButton size="m" [iconStart]="documentIcon" (click)="run('document')">
        {{ count() === 1 ? 'Скачать платежку' : 'Скачать платежки' }}
      </button>
      <button type="button" tuiIconButton size="m" appearance="icon" iconStart="@tui.x"
        aria-label="Снять выбор платежей" (click)="run('clear')">Снять выбор</button>
    </tui-action-bar>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationsSelectionBar {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly count = input(0);
  readonly total = input('');
  readonly signatureCount = input(0);
  private readonly pluralRules = new Intl.PluralRules('ru');
  protected paymentWord(): string {
    return this.pluralRules.select(this.count()) === 'one' ? 'платеж'
      : this.pluralRules.select(this.count()) === 'few' ? 'платежа' : 'платежей';
  }

  protected readonly documentIcon =
    '@tui.' + new URL('../operations-dialog/icons/pragmatic/medium/doc.svg', import.meta.url).href;

  protected run(action: string): void {
    this.host.nativeElement.dispatchEvent(new CustomEvent('operations-bulk-action', {bubbles: true, detail: action}));
  }
}

@Component({
  hostDirectives: [TuiBadge],
  host: {tuiBadge: ''},
  providers: [tuiBadgeOptionsProvider({size: 's', appearance: 'neutral'})],
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class NeutralCount {}

function mount<T>(
  app: ApplicationRef,
  component: Type<T>,
  hostElement: Element,
  inputs: Record<string, unknown> = {},
  content: Node[] = [],
) {
  const ref = createComponent(component, {environmentInjector: app.injector, hostElement, projectableNodes: [content]});

  for (const [name, value] of Object.entries(inputs)) {
    ref.setInput(name, value);
  }

  app.attachView(ref.hostView);
  ref.changeDetectorRef.detectChanges();

  return ref;
}

@Component({
  imports: [TuiBadge, TuiChip],
  host: {role: 'group', 'aria-label': 'Быстрые фильтры платежей'},
  template: `
    @if (filters()(); as controls) {
      @for (option of options; track option.id) {
        @let active = controls.activeQuickFilter() === option.id;
        <button type="button" tuiChip size="s" [appearance]="active ? 'accent' : 'secondary-grayscale'"
          [attr.aria-pressed]="active" (click)="controls.toggleQuickFilter(option.id)">
          {{ option.label }}
          <span tuiBadge size="s" appearance="neutral" [attr.tuiTheme]="active ? 'dark' : null">
            {{ controls.quickFilterCounts()[option.id] }}
          </span>
        </button>
      }
      @if (controls.hasCustomFilter()) {
        @let active = controls.activeQuickFilter() === 'custom';
        <button type="button" tuiChip size="s" [appearance]="active ? 'accent' : 'secondary-grayscale'"
          [attr.aria-pressed]="active" (click)="controls.toggleCustomFilter()">
          Какой-то свой вид
          <span tuiBadge size="s" appearance="neutral" [attr.tuiTheme]="active ? 'dark' : null">
            {{ controls.customFilterCount() }}
          </span>
        </button>
      }
      @if (controls.canSaveCustomFilter()) {
        <button type="button" tuiChip size="s" appearance="secondary-grayscale" iconStart="@tui.pragmatic.small.plus"
          (click)="controls.saveCustomFilter()">Добавить</button>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PaymentsQuickFilters {
  readonly filters = input.required<Signal<OperationFilters | null>>();
  protected readonly options: readonly {id: PaymentQuickFilter; label: string}[] = [
    {id: 'signature', label: 'На подпись'},
    {id: 'completedWeek', label: 'Исполненные за неделю'},
  ];
}

type PaymentSort = {field: PaymentSortField; direction: 'descending' | 'ascending'};

@Component({
  imports: [NgTemplateOutlet, TuiBadge, TuiButton, TuiChip, TuiDropdown, TuiFade, TuiIcon, TuiResizable, TuiResizer, TuiTable],
  template: `
    <div class="payments-table-head-scroll">
      <table tuiTable aria-label="Столбцы платежей" [style.min-width.px]="minTableWidth()">
        <thead>
          <tr>
            @for (column of columns(); track column.id) {
              @let order = sort()();
              @let direction = column.sort && order?.field === column.sort ? order?.direction : null;
              @let width = widths()()[column.id];
              <th tuiTh scope="col" [attr.aria-sort]="column.sort ? direction ?? 'none' : null"
                [minWidth]="width ?? column.min" [attr.data-payment-column]="column.id">
                <span tuiResizable class="payments-column-resize-origin" aria-hidden="true">
                  <span class="payments-column-resize" [tuiResizer]="[1, 0]"
                    (pointerdown)="beginResize()" (tuiSizeChange)="resizeColumn(column, $event[0])"></span>
                </span>
                <div class="payments-column-controls">
                  @let controls = filters()();
                  @if (controls && (column.menu !== 'statusMenu' || !controls.statusVariant()) && column.menu; as menu) {
                    @let count = controls.headerFilterCount(menu);
                    <div class="payments-column-filter-layout" [tuiDropdown]="menuTemplate" [tuiDropdownMaxHeight]="menu === 'typeMenu' ? 900 : menu === 'creatorMenu' ? 520 : 400"
                      [tuiDropdownOpen]="controls.headerMenu() === menu"
                      (tuiDropdownOpenChange)="controls.setHeaderMenu(menu, $event)">
                      <div class="payments-column-filter-chip">
                        <button #tuiDropdownHost type="button" class="payments-column-filter" [class.is-active]="count !== null"
                          [attr.aria-expanded]="controls.headerMenu() === menu"
                          [attr.aria-description]="count === null ? null : 'Выбрано значений: ' + count"
                          [attr.aria-haspopup]="column.popup">
                          <span tuiChip size="s" class="tui-interactive" [appearance]="count !== null ? 'accent' : ''">
                            <span class="payments-column-filter-name" tuiFade>{{ column.title }}</span>
                            <tui-icon class="payments-column-filter-icon" icon="@tui.pragmatic.small.filter" aria-hidden="true" />
                            @if (count !== null) {
                              <span tuiBadge tuiTheme="dark" size="s" appearance="neutral" aria-hidden="true">
                                <span class="payments-column-filter-count">{{ count > 99 ? '99+' : count }}</span>
                              </span>
                              <span class="operations-filter-clear-space" aria-hidden="true"></span>
                            }
                          </span>
                        </button>
                        @if (count !== null) {
                          <button type="button" tuiIconButton tuiTheme="dark" size="xs" appearance="" iconStart="@tui.x"
                            class="payments-column-filter-clear"
                            [attr.aria-label]="'Сбросить фильтр «' + column.title + '»'"
                            (click)="controls.resetHeaderFilter(menu); tuiDropdownHost.focus()">
                            Сбросить фильтр «{{ column.title }}»
                          </button>
                        }
                      </div>
                      <ng-template #menuTemplate>
                        <ng-container *ngTemplateOutlet="controls[menu]() ?? null; context: {trigger: tuiDropdownHost}" />
                      </ng-template>
                    </div>
                  } @else {
                    <div class="payments-column-filter-layout">
                      <span class="payments-column-label" tuiFade>{{ column.title }}</span>
                    </div>
                  }
                  @if (column.sort; as field) {
                    <button #sortButton type="button" tuiIconButton size="xs" appearance=""
                      class="payments-column-sort" [class.is-sorted]="direction"
                      [iconStart]="direction === 'descending' ? '@tui.pragmatic.small.sort-up' :
                        direction === 'ascending' ? '@tui.pragmatic.small.sort-down' : '@tui.pragmatic.small.sort-chevrons'"
                      [attr.title]="column.sortLabel"
                      (click)="sortBy()(field); sortButton.focus({preventScroll: true})">
                      {{ column.sortLabel }}
                    </button>
                  }
                </div>
              </th>
            }
          </tr>
        </thead>
      </table>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PaymentsTableHeader {
  readonly filters = input.required<Signal<OperationFilters | null>>();
  readonly sort = input.required<Signal<PaymentSort | null>>();
  readonly sortBy = input.required<(field: PaymentSortField) => void>();
  readonly columnLayout = input.required<Signal<PaymentColumnLayout>>();
  readonly widths = input.required<WritableSignal<PaymentColumnWidths>>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private initialWidths: PaymentColumnWidths = {};
  protected readonly columns = computed(() => {
    const {order, visible} = this.columnLayout()();
    return order.filter(column => visible.has(column.id));
  });
  protected readonly minTableWidth = computed(() => {
    const widths = this.widths()();
    return this.columns().reduce((sum, column) => sum + (widths[column.id] ?? column.min), 0);
  });

  protected beginResize(): void {
    const cells = this.host.nativeElement.querySelectorAll('th');
    this.initialWidths = {...this.widths()()};
    this.columns().forEach((column, index) => {
      this.initialWidths[column.id] = cells[index].getBoundingClientRect().width;
    });
  }

  protected resizeColumn({id, min}: PaymentColumn, requestedDelta: number): void {
    const initialWidth = this.initialWidths[id] ?? min;
    const width = Math.max(initialWidth + requestedDelta, min);
    this.widths().set({...this.initialWidths, [id]: width});
  }
}

type MountedPaymentRow = PaymentFilterRow & {row: HTMLElement; scrollViewport: HTMLElement; setTable: (active: boolean) => void};

function mountHomeFeed(app: ApplicationRef, block: HTMLElement, layout: FeedLayout,
  filters: Signal<OperationFilters | null>, preferences: PaymentTablePreferences) {
  const empty = block.querySelector('.home-empty')!;
  const views: {destroy(): void}[] = [];
  const accounts = new Map<string, string>();
  const counterparties = new Set<string>();
  const categories = new Set<string>();
  const paymentRows: MountedPaymentRow[] = [];
  const startsInTable = block.parentElement?.matches('.payments-content');

  for (const day of createHomeFeed(layout)) {
    const group = document.createElement('section');
    group.className = 'home-day';
    group.dataset['operationDate'] = day.date;
    const heading = document.createElement('h3');
    group.append(heading);
    views.push(mount(app, DateHeading, heading, {tuiHeader: 'body-s', date: day.label}));

    const entries = day.entries.flatMap(entry => {
      const operation = showcaseOperationDetails(entry.cell, {
        key: entry.key,
        date: day.dateLabel + ' ' + day.date.slice(0, 4),
        feedStatus: entry.status,
        accountKey: entry.cell.account ?? 'Рублевый основной',
        avatarBase: operationAvatarAssets,
      });
      if (operation && layout === 'new') {
        operation.purpose = samplePaymentPurpose(operation, hash(entry.key));
      }
      return operation ? [{entry, operation}] : [];
    }).sort((a, b) => b.operation.details.dateTime.localeCompare(a.operation.details.dateTime));

    for (const {entry, operation} of entries) {
      const row = document.createElement('article');
      const direction = operation.incoming ? 'income' : 'expense';
      const amountValue = operation.amount.replace(/[^\d,.]/g, '').replace(',', '.');
      const statusAppearance = operation.incoming && operation.details.state === 'completed'
        ? 'info'
        : paymentStatusAppearances[entry.status];
      row.className = 'home-operation';
      row.setAttribute('showcaseOperationCell', '');
      Object.assign(row.dataset, {
        showcaseOperation: JSON.stringify(operation),
        operationDate: day.date,
        operationState: entry.status,
        operationKind: direction,
        operationCategory: operation.category,
        operationAccountNumber: operation.details.accountNumber,
        operationAccountName: operation.account,
        operationCounterparty: operation.title,
        operationDocument: operation.details.document,
        operationAmountValue: amountValue,
        operationAmount: operation.amount,
        operationFavorite: String(entry.favorite),
      });
      group.append(row);
      let tableData: {columns: PaymentTableRow; paymentType: string; creator: string; creationMethod: string} | null = null;
      if (layout === 'new') {
        const paymentType = homePaymentType(operation.category, operation.details.currency);
        row.dataset['operationPaymentType'] = paymentType;
        row.dataset['operationStatusLabel'] = operation.details.status;
        const {accountNumber, dateTime, party} = operation.details;
        const inn = party?.fields.find(item => item.label === 'ИНН')?.value;
        const counterpartyAccount = party?.fields.find(item => item.label === 'Счёт')?.value;
        const counterpartyDetails = [inn && `ИНН: ${inn}`, counterpartyAccount && `Счет ${counterpartyAccount}`]
          .filter(Boolean).join('  •  ');
        const paymentHash = hash(entry.key);
        const creator = paymentEmployees[paymentHash % paymentEmployees.length];
        const creationMethod = paymentCreationMethods[paymentHash % paymentCreationMethods.length];
        const table: PaymentTableRow = {
          company: party?.extra.find(item => item.label === 'Контрагент')?.value ?? operation.title,
          counterpartyDetails,
          accountNumber,
          documentNumber: operation.details.document,
          type: paymentTypeLabels[operation.category] ?? operation.category,
          employee: shortPaymentCreatorName(creator),
          creationMethod,
          signatureProgress: entry.status === 'signature' ? '3 из 12' : null,
          dateTime: dateTime.replace(' • ', ' в '),
          statusAppearance,
        };
        row.dataset['paymentType'] = table.type;
        row.dataset['paymentPurpose'] = operation.purpose;
        row.dataset['paymentCompany'] = table.company;
        row.dataset['paymentCreator'] = creator;
        row.dataset['paymentCreationMethod'] = creationMethod;
        tableData = {columns: table, paymentType, creator, creationMethod};
      }

      const view = mount(app, ShowcaseOperationCell, row, {
        data: entry.cell,
        table: startsInTable ? tableData?.columns ?? null : null,
        columnLayout: preferences.layout,
        actionSize: 's',
        presentation: layout === 'new' ? {
          purpose: operation.purpose,
          category: operation.category,
          status: operation.details.status,
          statusAppearance,
          requiresSignature: entry.status === 'signature',
          account: operation.account,
        } : null,
      });
      views.push(view);

      if (tableData) {
        const {columns: table, paymentType, creator, creationMethod} = tableData;
        paymentRows.push({
          row,
          scrollViewport: row.querySelector<HTMLElement>('.payments-table-row-scroll')!,
          date: day.date,
          status: entry.status,
          direction,
          account: table.accountNumber,
          counterparty: table.company,
          creator,
          creationMethod,
          category: table.type,
          paymentType,
          purpose: operation.purpose,
          amount: Number(amountValue),
          setTable: active => view.setInput('table', active ? table : null),
        });
      }

      accounts.set(operation.details.accountNumber, operation.account);
      if (layout !== 'new' || (operation.category === 'Контрагенты' && !entry.cell.counterpartyNameMissing)) {
        counterparties.add(operation.title);
      }
      categories.add(operation.category);
    }

    empty.before(group);
  }

  const showPaymentRows = paymentRows.length ? mountPaymentsTable(app, block, paymentRows, views, filters, preferences) : undefined;
  return {
    views,
    showPaymentRows,
    paymentRows,
    accounts: [...accounts.keys()].sort(),
    accountOptions: [...accounts].map(([number, name]) => ({number, name})),
    counterparties: [...counterparties].sort(),
    categories: [...categories].sort(),
  };
}

function mountPaymentsTable(
  app: ApplicationRef,
  block: HTMLElement,
  paymentRows: MountedPaymentRow[],
  views: {destroy(): void}[],
  filters: Signal<OperationFilters | null>,
  preferences: PaymentTablePreferences,
): (active: boolean) => void {
  const sort = signal<PaymentSort | null>(null);
  const dayGroups = [...block.querySelectorAll<HTMLElement>(':scope > .home-day')].map(element => ({
    element,
    rows: [...element.querySelectorAll(':scope > .home-operation')],
  }));
  const sortedGroup = document.createElement('section');
  sortedGroup.className = 'home-day payments-sorted-rows';
  const header = document.createElement('div');
  header.className = 'payments-table-head';
  const headerSlot = document.createElement('div');
  headerSlot.className = 'payments-table-head-slot';
  headerSlot.hidden = true;
  const headerSurface = document.createElement('div');
  headerSurface.className = 'payments-table-head-surface';
  headerSurface.setAttribute('popover', 'manual');
  headerSurface.setAttribute('aria-hidden', 'true');
  headerSlot.append(header, headerSurface);
  paymentRows[0].row.closest('.home-day')!.before(headerSlot);
  const headerView = mount(app, PaymentsTableHeader, header, {
    filters, sort, sortBy, columnLayout: preferences.layout, widths: preferences.widths,
  });
  views.push(headerView);

  const headerScroll = header.querySelector<HTMLElement>('.payments-table-head-scroll')!;
  const headerRow = header.querySelector<HTMLTableRowElement>('thead tr')!;
  const empty = block.querySelector('.home-empty')!;
  const scrollbarDock = document.createElement('div');
  scrollbarDock.className = 'payments-table-scrollbar-dock';
  scrollbarDock.hidden = true;
  const scrollbar = document.createElement('tui-scrollbar');
  scrollbar.className = 'payments-table-scrollbar';
  scrollbar.tabIndex = 0;
  scrollbar.setAttribute('role', 'region');
  scrollbar.setAttribute('aria-label', 'Горизонтальная прокрутка таблицы платежей');
  const scrollbarTrack = document.createElement('div');
  scrollbarTrack.className = 'payments-table-scrollbar-track';
  scrollbarTrack.setAttribute('aria-hidden', 'true');
  scrollbarDock.append(scrollbar);
  document.body.append(scrollbarDock);
  const scrollbarView = mount(app, TuiScrollbar, scrollbar, {}, [scrollbarTrack]);

  let active = false;
  let scrollLeft = 0;

  function syncColumnWidths(): void {
    const widths = [...headerRow.cells].map(column => column.getBoundingClientRect().width);
    if (widths.length && widths.every(width => width > 0)) {
      block.style.setProperty('--payments-table-columns', widths.map(width => `${width}px`).join(' '));
    }
    updateScrollbar();
  }
  const resizeColumns = new ResizeObserver(syncColumnWidths);
  function observeColumns(): void {
    resizeColumns.disconnect();
    resizeColumns.observe(headerScroll);
    [...headerRow.cells].forEach(column => resizeColumns.observe(column));
    syncColumnWidths();
  }
  const changedColumns = new MutationObserver(observeColumns);
  changedColumns.observe(headerRow, {childList: true});
  const resizeHeader = new ResizeObserver(() => {
    const height = header.getBoundingClientRect().height;
    if (height > 0) {
      block.style.setProperty('--payments-table-head-height', `${height}px`);
      block.dispatchEvent(new Event('operations-table-header-resize'));
    }
  });
  resizeHeader.observe(header);
  observeColumns();

  function syncScrollPosition(nextScrollLeft = scrollLeft): void {
    headerScroll.scrollLeft = nextScrollLeft;
    scrollLeft = headerScroll.scrollLeft;
    if (!scrollbarDock.hidden && scrollbar.scrollLeft !== scrollLeft) scrollbar.scrollLeft = scrollLeft;
    for (const {row, scrollViewport} of paymentRows) {
      if (!row.hidden && scrollViewport.scrollLeft !== scrollLeft) scrollViewport.scrollLeft = scrollLeft;
    }
  }

  function updateScrollbar(): void {
    const overflow = headerScroll.scrollWidth - headerScroll.clientWidth;
    scrollbarDock.hidden = !active || overflow <= 0;
    block.classList.toggle('payments-table-pin-last', !scrollbarDock.hidden && headerRow.cells.length <= 4);
    if (!scrollbarDock.hidden) {
      const {left, width} = headerSlot.getBoundingClientRect();
      scrollbarDock.style.left = `${left}px`;
      scrollbarDock.style.inlineSize = `${width}px`;
      scrollbarTrack.style.inlineSize = `${scrollbar.clientWidth + overflow}px`;
    }
    if (active) syncScrollPosition();
  }

  function onTableScroll(event: Event): void {
    const target = event.target;
    if (!active || !(target instanceof HTMLElement) || target.scrollLeft === scrollLeft) return;
    if (target === scrollbar || target === headerScroll ||
      target.matches('.payments-table-row:not([hidden]) > .payments-table-row-scroll')) {
      syncScrollPosition(target.scrollLeft);
    }
  }

  function onTableWheel(event: WheelEvent): void {
    const {target, deltaMode, deltaX, deltaY} = event;
    if (!active || scrollbarDock.hidden || event.defaultPrevented || !event.cancelable || event.ctrlKey ||
      Math.abs(deltaX) <= Math.abs(deltaY) || !(target instanceof Element)) return;
    if (target.closest('.payments-table-row-scroll')) return;
    if (!header.contains(target) && !target.closest('.payments-table-row:not([hidden])')) return;

    // The row controls sit outside the scrolling columns so their position stays fixed.
    const unit = deltaMode === WheelEvent.DOM_DELTA_PAGE ? headerScroll.clientWidth
      : deltaMode === WheelEvent.DOM_DELTA_LINE ? parseFloat(getComputedStyle(header).lineHeight) || 16 : 1;
    event.preventDefault();
    syncScrollPosition(scrollLeft + deltaX * unit);
  }

  function placeHeader(): void {
    if (headerSlot.hidden === active) headerSlot.hidden = !active;
    if (!active) {
      updateScrollbar();
      return;
    }

    const anchor = block.querySelector(':scope > .home-day:not([hidden])') ?? empty;
    if (anchor.previousElementSibling !== headerSlot) anchor.before(headerSlot);
    updateScrollbar();
  }

  function applySort(order: PaymentSort | null): void {
    const ascending = order?.direction === 'ascending';
    if (order?.field === 'amount') {
      const signedAmount = (payment: PaymentFilterRow) => payment.direction === 'expense' ? -payment.amount : payment.amount;
      const orderedRows = [...paymentRows].sort((a, b) =>
        ascending ? signedAmount(a) - signedAmount(b) : signedAmount(b) - signedAmount(a)
      );
      sortedGroup.append(...orderedRows.map(payment => payment.row));
      dayGroups.forEach(({element}) => element.remove());
      empty.before(sortedGroup);
    } else {
      const groups = ascending ? [...dayGroups].reverse() : dayGroups;
      for (const {element, rows} of groups) {
        element.append(...(ascending ? [...rows].reverse() : rows));
        empty.before(element);
      }
      sortedGroup.remove();
    }
    block.dispatchEvent(new Event('operations-feed-change'));
    placeHeader();
  }

  function sortBy(field: PaymentSortField): void {
    const current = sort();
    if (current?.field !== field) sort.set({field, direction: 'descending'});
    else sort.set(current.direction === 'descending' ? {field, direction: 'ascending'} : null);
    applySort(sort());
  }

  const resultsObserver = new MutationObserver(placeHeader);
  resultsObserver.observe(block, {subtree: true, attributes: true, attributeFilter: ['hidden']});
  block.addEventListener('scroll', onTableScroll, {capture: true, passive: true});
  block.addEventListener('wheel', onTableWheel, {passive: false});
  scrollbar.addEventListener('scroll', onTableScroll, {passive: true});
  window.addEventListener('resize', updateScrollbar);
  headerView.onDestroy(() => {
    resizeColumns.disconnect();
    changedColumns.disconnect();
    resizeHeader.disconnect();
    resultsObserver.disconnect();
    block.removeEventListener('scroll', onTableScroll, true);
    block.removeEventListener('wheel', onTableWheel);
    scrollbar.removeEventListener('scroll', onTableScroll);
    window.removeEventListener('resize', updateScrollbar);
    scrollbarView.destroy();
    scrollbarDock.remove();
    block.style.removeProperty('--payments-table-columns');
    block.style.removeProperty('--payments-table-head-height');
    block.classList.remove('payments-table-pin-last');
    headerSlot.remove();
  });

  return nextActive => {
    if (nextActive === active) return;
    active = nextActive;
    if (!active) filters()?.headerMenu.set(null);
    for (const {setTable} of paymentRows) setTable(active);
    if (sort()) applySort(active ? sort() : null);
    else placeHeader();
  };
}

async function enhanceOperations(block: HTMLElement, loading: HTMLElement | null): Promise<void> {
  const app = await createApplication({
    providers: [
      provideEventPlugins(),
      tuiAssetsPathProvider(new URL('./icons', import.meta.url).href),
      {provide: TUI_DEFAULT_LANGUAGE, useValue: TUI_RUSSIAN_LANGUAGE},
    ],
  });
  const loader = loading?.querySelector('tui-loader');
  const loaderView = loader ? mount(app, TuiLoader, loader, {size: 'l', loading: true}) : null;

  try {
    mountOperations(app, block);
    if (loading) await app.whenStable();
  } finally {
    loaderView?.destroy();
    loading?.remove();
  }
}

function mountOperations(app: ApplicationRef, block: HTMLElement): void {
  const heading = block.querySelector('header.home-card__header');
  const dashboard = document.querySelector<HTMLElement>('[data-home-content]');
  const isOld = () => dashboard?.dataset['accountLayout'] === 'old';
  const layout = (): FeedLayout => block.dataset['operationFeedLayout'] === 'future' ? 'future' : isOld() ? 'old' : 'new';
  const isNew = () => layout() === 'new';
  const statusVariant = () => block.dataset['operationsFeedVariant'] === 'statuses';
  const currentDirection = () => isNew() && (block.dataset['operationsFeedVariant'] === 'current' || statusVariant())
    ? block.querySelector('[data-operation-filter][aria-pressed="true"]')?.getAttribute('data-operation-filter') ?? 'all'
    : null;
  const userId = block.closest<HTMLElement>('[data-user-id]')?.dataset['userId']?.trim() || 'demo';
  const preferences = createPaymentTablePreferences(
    userId, app.injector, block.dataset['paymentColumns']?.split(' '),
  );

  const headingView = heading
    ? mount(app, OperationsHeading, heading, {
      tuiHeader: isOld() || isNew() ? 'h5' : 'h6',
      showPaymentsTitle: block.hasAttribute('data-payments-title'),
      newLayout: isNew(),
      oldLayout: isOld(),
      columnLayout: preferences.layout,
    })
    : null;

  if (headingView) {
    document.addEventListener('account-layout-change', () => {
      headingView.setInput('tuiHeader', isOld() || isNew() ? 'h5' : 'h6');
      headingView.setInput('newLayout', isNew());
      headingView.setInput('oldLayout', isOld());
    });
  }

  const search = block.querySelector('.home-operation-search');

  if (search) {
    const ref = mount(app, OperationsSearch, search, {newLayout: isNew()});
    document.addEventListener('account-layout-change', () => ref.setInput('newLayout', isNew()));
  }

  const empty = block.querySelector<HTMLElement>('.home-empty');

  if (empty) {
    const ref = mount(app, OperationsEmptyState, empty, {
      message: empty.dataset['operationEmptyMessage'] ?? empty.textContent.trim(),
      newLayout: isNew(),
    });

    document.addEventListener('account-layout-change', () => ref.setInput('newLayout', isNew()));
    empty.addEventListener('operations-empty-message', event => {
      ref.setInput('message', (event as CustomEvent<string>).detail);
    });
  }

  for (const group of block.querySelectorAll('.home-status-tabs, .home-operation-filters > .home-segmented')) {
    const buttons = [...group.querySelectorAll('button')];
    const segmented = document.createElement('tui-segmented');
    group.append(segmented);
    mount(app, TuiSegmented, segmented, {
      activeItemIndex: Math.max(0, buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true')),
    }, buttons);

    for (const count of segmented.querySelectorAll('[data-operation-count]')) {
      if (count.matches('[data-alert-count]')) {
        const badge = document.createElement('tui-badge-notification');
        count.before(badge);
        mount(app, TuiBadgeNotification, badge, {size: 's'}, [count]);
      } else {
        const badge = document.createElement('span');
        count.before(badge);
        mount(app, NeutralCount, badge, {}, [count]);
      }
    }
  }

  let activeLayout = layout();
  const filterControls = signal<OperationFilters | null>(null);
  // «Создание вью»: готовые и пользовательские наборы фильтров в чипах.
  const paymentsViewsEnabled = false;
  const monthSummary = paymentsViewsEnabled ? block.querySelector('.operations-month-summary') : null;
  const quickFilters = monthSummary ? document.createElement('div') : null;
  if (monthSummary && quickFilters) {
    quickFilters.className = 'payments-quick-filters';
    quickFilters.hidden = true;
    monthSummary.before(quickFilters);
    mount(app, PaymentsQuickFilters, quickFilters, {filters: filterControls});
  }
  block.querySelectorAll(':scope > .home-day').forEach(day => day.remove());
  let feed = mountHomeFeed(app, block, activeLayout, filterControls, preferences);
  const paymentsContent = document.querySelector('.payments-content');
  const navigationSlot = block.closest('.desktop-app')?.querySelector<HTMLElement>('[data-payments-navigation]');
  const paymentSections = navigationSlot ?? document.createElement('nav');
  paymentSections.classList.add('payments-navigation');
  paymentSections.setAttribute('aria-label', 'Разделы платежей');
  paymentSections.hidden = true;
  const sectionPanel = document.createElement('div');
  sectionPanel.className = 'payments-section-panel';
  sectionPanel.setAttribute('role', 'status');
  sectionPanel.hidden = true;
  const navigationView = paymentsContent && heading ? mount(app, PaymentsNavigation, paymentSections) : null;
  const sectionPanelView = navigationView ? mount(app, OperationsEmptyState, sectionPanel, {message: ''}) : null;
  let paymentSection: PaymentsSection = 'payments';
  const syncPaymentRow = () => {
    const active = block.parentElement === paymentsContent;
    const showTable = active && paymentSection === 'payments';
    headingView?.setInput('paymentsPage', active);
    headingView?.setInput('paymentsSection', paymentSection);
    paymentSections.hidden = !active;
    sectionPanel.hidden = !active || showTable;
    sectionPanelView?.setInput('message', paymentSection === 'registers'
      ? 'В прототипе нет данных по реестрам'
      : 'В прототипе нет данных по поступлениям в валюте');
    block.toggleAttribute('data-other-payments-section', active && !showTable);
    if (quickFilters) quickFilters.hidden = !showTable;
    feed.showPaymentRows?.(showTable);
  };

  if (navigationView && paymentsContent && heading) {
    if (!navigationSlot) heading.prepend(paymentSections);
    block.append(sectionPanel);
    new MutationObserver(syncPaymentRow).observe(paymentsContent, {childList: true});
    syncPaymentRow();
  }
  block.dispatchEvent(new Event('operations-feed-change'));

  const selectionHost = document.createElement('div');
  selectionHost.hidden = true;
  block.append(selectionHost);
  const selectionBar = mount(app, OperationsSelectionBar, selectionHost);
  const inputs = () => [...block.querySelectorAll<HTMLInputElement>('.operations-select-payment')];
  const visibleInputs = () => block.hasAttribute('data-other-payments-section')
    ? [] : inputs().filter(checkbox => !checkbox.closest('[hidden]'));

  navigationView?.instance.activeSection.subscribe(section => {
    paymentSection = section;
    syncPaymentRow();
    updateSelection();
  });

  new MutationObserver(updateSelection).observe(block, {
    subtree: true,
    attributes: true,
    attributeFilter: ['hidden'],
  });

  function updateSelection(): void {
    const totals = new Map<string, number>();
    const visible = visibleInputs();
    const selected = visible.filter(checkbox => checkbox.checked);
    let signatureCount = 0;
    for (const checkbox of selected) {
      const row = checkbox.closest<HTMLElement>('.home-operation')!;
      const operation = JSON.parse(row.dataset['showcaseOperation']!);
      const currency = operation.details.currency;
      if (row.dataset['operationState'] === 'signature') signatureCount++;
      const kopecks = Math.round(Math.abs(Number(row.dataset['operationAmountValue'])) * 100);
      totals.set(currency, (totals.get(currency) ?? 0) + kopecks);
    }
    selectionBar.setInput('count', selected.length);
    selectionBar.setInput('signatureCount', signatureCount);
    selectionBar.setInput('total', [...totals].map(([currency, kopecks]) =>
      new Intl.NumberFormat('ru-RU', {style: 'currency', currency}).format(kopecks / 100)).join(' и '));
  }

  block.addEventListener('change', event => {
    if (event.target instanceof HTMLInputElement && event.target.matches('.operations-select-payment')) updateSelection();
  });
  block.addEventListener('operations-feed-change', updateSelection);
  selectionHost.addEventListener('operations-bulk-action', event => {
    const action = (event as CustomEvent<string>).detail;
    if (action === 'all' || action === 'clear') {
      const candidates = action === 'all' ? visibleInputs() : inputs();
      for (const checkbox of candidates) {
        if (checkbox.checked !== (action === 'all')) checkbox.click();
      }
      return;
    }
    for (const checkbox of visibleInputs().filter(checkbox => checkbox.checked)) {
      const row = checkbox.closest<HTMLElement>('.home-operation')!;
      row.querySelector<HTMLButtonElement>(`[data-operation-action="${action}"]`)?.click();
    }
    updateSelection();
  });

  const filters = block.querySelector('.operations-extra-filters');
  const firstDay = block.querySelector<HTMLElement>('.home-day[data-operation-date]');

  if (firstDay?.dataset['operationDate']) {
    const popups = document.createElement('tui-popups');
    popups.className = 'operations-filter-popups';
    document.body.append(popups);
    mount(app, TuiPopups, popups);
    const filterInputs = {
      initialMonth: TuiDay.jsonParse(firstDay.dataset['operationDate']),
      oldLayout: isOld(),
      newLayout: isNew(),
      categories: feed.categories,
      availableAccounts: feed.accounts,
      availableCounterparties: feed.counterparties,
    };
    const ref = filters ? mount(app, OperationFilters, filters, {
      ...filterInputs, accountOptions: feed.accountOptions, paymentRows: feed.paymentRows,
      currentDirection: currentDirection(), statusVariant: statusVariant(),
    }) : null;
    let tableRef: typeof ref = null;
    const tableStatusVariant = () => block.hasAttribute('data-payments-directions') && statusVariant();
    const syncCurrentDirection = () => {
      ref?.setInput('statusVariant', statusVariant());
      ref?.setInput('currentDirection', currentDirection());
    };
    if (statusVariant()) ref?.instance.readStatusCounts();
    block.addEventListener('operations-status-counts', () => ref?.instance.readStatusCounts());
    block.addEventListener('operations-feed-variant-change', syncCurrentDirection);
    block.addEventListener('operations-feed-direction-change', syncCurrentDirection);
    block.addEventListener('operations-feed-variant-change', () => {
      tableRef?.setInput('statusVariant', tableStatusVariant());
      if (tableStatusVariant() && tableRef?.instance.headerMenu() === 'statusMenu') tableRef.instance.headerMenu.set(null);
    });

    function updateTableFilters(): void {
      if (!isNew()) return;
      if (!tableRef) {
        const host = document.createElement('div');
        host.hidden = true;
        block.append(host);
        tableRef = mount(app, OperationFilters, host, {...filterInputs, newLayout: true, oldLayout: false, tableOnly: true, statusVariant: tableStatusVariant()});
        filterControls.set(tableRef.instance);
        tableRef.instance.tablePreferencesChange.subscribe(filters => preferences.filters.set(filters));
        tableRef.instance.restoreTableFilters(preferences.filters());
      }
      tableRef.setInput('availableAccounts', feed.accounts);
      tableRef.setInput('accountOptions', feed.accountOptions);
      tableRef.setInput('availableCounterparties', [...new Set(feed.paymentRows.map(row => row.counterparty))].sort());
      tableRef.setInput('paymentRows', feed.paymentRows);
    }

    updateTableFilters();

    document.addEventListener('account-layout-change', () => {
      const nextLayout = layout();
      if (nextLayout === activeLayout) {
        return;
      }

      activeLayout = nextLayout;
      feed.views.forEach(view => view.destroy());
      block.querySelectorAll(':scope > .home-day').forEach(day => day.remove());
      tableRef?.instance.headerMenu.set(null);
      feed = mountHomeFeed(app, block, activeLayout, filterControls, preferences);
      syncPaymentRow();
      ref?.setInput('oldLayout', isOld());
      ref?.setInput('newLayout', isNew());
      syncCurrentDirection();
      ref?.setInput('categories', feed.categories);
      ref?.setInput('availableAccounts', feed.accounts);
      ref?.setInput('accountOptions', feed.accountOptions);
      ref?.setInput('availableCounterparties', feed.counterparties);
      ref?.setInput('paymentRows', feed.paymentRows);
      updateTableFilters();
      block.dispatchEvent(new Event('operations-feed-change'));
    });
  }

}

const block = document.querySelector<HTMLElement>('.home-dashboard .home-operations, .payments-content .home-operations');

if (block) {
  const loading = document.querySelector<HTMLElement>('[data-operations-loading]');
  if (loading) loading.dataset['feedInitializing'] = '';
  void enhanceOperations(block, loading).catch(error => {
    loading?.remove();
    console.error('Ошибка инициализации ленты операций', error);
  });
}

const showcase = document.querySelector<HTMLElement>('[data-operations-showcase-app]');

if (showcase) {
  void import('./showcase').then(({mountOperationsShowcase}) => mountOperationsShowcase(showcase));
}
