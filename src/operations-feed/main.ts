import {ApplicationRef, ChangeDetectionStrategy, Component, ElementRef, Type, createComponent, inject, input, linkedSignal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {createApplication} from '@angular/platform-browser';
import {TuiDay} from '@taiga-ui/cdk';
import {TuiIconPipe, TuiInput, TuiLink, TuiPopups, TuiTitle, tuiAssetsPathProvider} from '@taiga-ui/core';
import {provideEventPlugins} from '@taiga-ui/event-plugins';
import {TUI_DEFAULT_LANGUAGE, TUI_RUSSIAN_LANGUAGE} from '@taiga-ui/i18n';
import {TuiBadge, TuiBadgeNotification, TuiSegmented, tuiBadgeOptionsProvider} from '@taiga-ui/kit';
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
        <span class="operations-medium-text">Платежи и операции</span>
      }
    </h2>
    @if (!oldLayout()) {
      <div tuiAccessories>
        <a tuiLink href="#payments" (click)="openPayments($event)">К платежам</a>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationsHeading {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly oldLayout = input(false);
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
    <tui-textfield tuiTextfieldSize="m" iconStart="@tui.search" [tuiTextfieldCleaner]="true">
      <input tuiInput type="search" ngModel aria-label="Поиск операций"
        placeholder="Контрагент, назначение, счет или сумма" />
    </tui-textfield>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationsSearch {}

@Component({
  imports: [TuiBlockStatus, TuiIconPipe],
  host: {'data-platform': 'web'},
  template: `
    <tui-block-status size="m" class="card" [card]="true">
      <img tuiSlot="top" alt="" [src]="'@tui.illustrations.common.drawer-empty-light' | tuiIcon" />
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
        operationAmountValue: operation.amount.replace(/[^\d,.]/g, '').replace(',', '.'),
        operationFavorite: String(entry.favorite),
      });
      group.append(row);
      views.push(mount(app, ShowcaseOperationCell, row, {data: entry.cell}));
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

  if (heading) {
    const ref = mount(app, OperationsHeading, heading, {
      tuiHeader: isOld() ? 'h5' : 'h6',
      oldLayout: isOld(),
    });

    document.addEventListener('account-layout-change', () => {
      ref.setInput('tuiHeader', isOld() ? 'h5' : 'h6');
      ref.setInput('oldLayout', isOld());
    });
  }

  const search = block.querySelector('.home-operation-search');

  if (search) {
    mount(app, OperationsSearch, search);
  }

  const empty = block.querySelector<HTMLElement>('.home-empty');

  if (empty) {
    const ref = mount(app, OperationsEmptyState, empty, {
      message: empty.dataset['operationEmptyMessage'] ?? empty.textContent.trim(),
    });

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

  const layout = (): FeedLayout => block.dataset['operationFeedLayout'] === 'future' ? 'future' : isOld() ? 'old' : 'new';
  let activeLayout = layout();
  block.querySelectorAll(':scope > .home-day').forEach(day => day.remove());
  let feed = mountHomeFeed(app, block, activeLayout);
  block.dispatchEvent(new Event('operations-feed-change'));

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
