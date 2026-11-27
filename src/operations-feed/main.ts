import {ApplicationRef, ChangeDetectionStrategy, Component, ElementRef, Type, createComponent, inject, input, linkedSignal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {createApplication} from '@angular/platform-browser';
import {TuiDay} from '@taiga-ui/cdk';
import {TuiButton, TuiIconPipe, TuiInput, TuiLink, TuiPopup, TuiPopups, TuiTitle, tuiAssetsPathProvider} from '@taiga-ui/core';
import {provideEventPlugins} from '@taiga-ui/event-plugins';
import {TUI_DEFAULT_LANGUAGE, TUI_RUSSIAN_LANGUAGE} from '@taiga-ui/i18n';
import {TuiActionBar, TuiBadge, TuiBadgeNotification, TuiSegmented, tuiBadgeOptionsProvider} from '@taiga-ui/kit';
import {TuiBlockStatus, TuiHeader} from '@taiga-ui/layout';
import {OperationFilters} from './filters';
import {createHomeFeed, type FeedLayout} from './home-feed';
import {ShowcaseOperationCell, operationAvatarAssets} from './operation-cell';
import {showcaseOperationDetails} from './showcase-details';

const sections = [
  {id: 'operations', label: 'Операции'},
  {id: 'work', label: 'В работе'},
  {id: 'draft', label: 'Черновики'},
] as const;

type OperationSection = typeof sections[number]['id'];

@Component({
  imports: [TuiLink, TuiTitle],
  hostDirectives: [{directive: TuiHeader, inputs: ['tuiHeader']}],
  template: `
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
    @if (!oldLayout()) {
      <div tuiAccessories>
        <a tuiLink href="#payments" (click)="openPayments($event)">{{ newLayout() ? 'Раскрыть' : 'К платежам' }}</a>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationsHeading {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly oldLayout = input(false);
  readonly newLayout = input(false);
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
        <button type="button" tuiButton size="m" appearance="primary" iconStart="@tui.pragmatic.medium.pen" (click)="run('sign')">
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

function mountHomeFeed(app: ApplicationRef, block: HTMLElement, layout: FeedLayout) {
  const empty = block.querySelector('.home-empty')!;
  const views: {destroy(): void}[] = [];
  const accounts = new Set<string>();
  const counterparties = new Set<string>();
  const categories = new Set<string>();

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
      return operation ? [{entry, operation}] : [];
    }).sort((a, b) => b.operation.details.dateTime.localeCompare(a.operation.details.dateTime));

    for (const {entry, operation} of entries) {
      const row = document.createElement('article');
      row.className = 'home-operation';
      row.setAttribute('showcaseOperationCell', '');
      Object.assign(row.dataset, {
        showcaseOperation: JSON.stringify(operation),
        operationState: entry.status,
        operationKind: operation.incoming ? 'income' : 'expense',
        operationCategory: operation.category,
        operationAccountNumber: operation.details.accountNumber,
        operationCounterparty: operation.title,
        operationDocument: operation.details.document,
        operationAmountValue: operation.amount.replace(/[^\d,.]/g, '').replace(',', '.'),
        operationFavorite: String(entry.favorite),
      });
      group.append(row);
      views.push(mount(app, ShowcaseOperationCell, row, {
        data: entry.cell,
        presentation: layout === 'new' ? {
          purpose: operation.purpose,
          category: operation.category,
          status: operation.details.status,
          requiresSignature: entry.status === 'signature',
          account: operation.account,
        } : null,
      }));
      accounts.add(operation.details.accountNumber);
      counterparties.add(operation.title);
      categories.add(operation.category);
    }

    empty.before(group);
  }

  return {views, accounts: [...accounts].sort(), counterparties: [...counterparties].sort(), categories: [...categories].sort()};
}

async function enhanceOperations(block: HTMLElement): Promise<void> {
  const app = await createApplication({
    providers: [
      provideEventPlugins(),
      tuiAssetsPathProvider(new URL('./icons', import.meta.url).href),
      {provide: TUI_DEFAULT_LANGUAGE, useValue: TUI_RUSSIAN_LANGUAGE},
    ],
  });
  const heading = block.querySelector('header.home-card__header');
  const dashboard = block.closest<HTMLElement>('.home-dashboard');
  const isOld = () => dashboard?.dataset['accountLayout'] === 'old';
  const layout = (): FeedLayout => block.dataset['operationFeedLayout'] === 'future' ? 'future' : isOld() ? 'old' : 'new';
  const isNew = () => layout() === 'new';

  if (heading) {
    const ref = mount(app, OperationsHeading, heading, {
      tuiHeader: isOld() || isNew() ? 'h5' : 'h6',
      newLayout: isNew(),
      oldLayout: isOld(),
    });

    document.addEventListener('account-layout-change', () => {
      ref.setInput('tuiHeader', isOld() || isNew() ? 'h5' : 'h6');
      ref.setInput('newLayout', isNew());
      ref.setInput('oldLayout', isOld());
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
  block.querySelectorAll(':scope > .home-day').forEach(day => day.remove());
  let feed = mountHomeFeed(app, block, activeLayout);
  block.dispatchEvent(new Event('operations-feed-change'));

  const selectionHost = document.createElement('div');
  selectionHost.hidden = true;
  block.append(selectionHost);
  const selectionBar = mount(app, OperationsSelectionBar, selectionHost);
  const inputs = () => [...block.querySelectorAll<HTMLInputElement>('.operations-select-payment')];
  const visibleInputs = () => inputs().filter(checkbox => !checkbox.closest('[hidden]'));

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

  if (filters && firstDay?.dataset['operationDate']) {
    const popups = document.createElement('tui-popups');
    popups.className = 'operations-filter-popups';
    document.body.append(popups);
    mount(app, TuiPopups, popups);
    const ref = mount(app, OperationFilters, filters, {
      initialMonth: TuiDay.jsonParse(firstDay.dataset['operationDate']),
      oldLayout: isOld(),
      newLayout: isNew(),
      categories: feed.categories,
      availableAccounts: feed.accounts,
      availableCounterparties: feed.counterparties,
    });

    document.addEventListener('account-layout-change', () => {
      const nextLayout = layout();
      if (nextLayout === activeLayout) {
        return;
      }

      activeLayout = nextLayout;
      feed.views.forEach(view => view.destroy());
      block.querySelectorAll(':scope > .home-day').forEach(day => day.remove());
      feed = mountHomeFeed(app, block, activeLayout);
      ref.setInput('oldLayout', isOld());
      ref.setInput('newLayout', isNew());
      ref.setInput('categories', feed.categories);
      ref.setInput('availableAccounts', feed.accounts);
      ref.setInput('availableCounterparties', feed.counterparties);
      block.dispatchEvent(new Event('operations-feed-change'));
    });
  }

}

const block = document.querySelector<HTMLElement>('.home-dashboard .home-operations');

if (block) {
  void enhanceOperations(block);
}

const showcase = document.querySelector<HTMLElement>('[data-operations-showcase-app]');

if (showcase) {
  void import('./showcase').then(({mountOperationsShowcase}) => mountOperationsShowcase(showcase));
}
