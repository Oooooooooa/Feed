import {ChangeDetectionStrategy, Component} from '@angular/core';
import {createApplication} from '@angular/platform-browser';
import {TuiAppearance, TuiCell, TuiIcon, TuiRoot, TuiTitle, tuiAssetsPathProvider} from '@taiga-ui/core';
import {TuiCardLarge, TuiHeader} from '@taiga-ui/layout';
import {provideTbank} from '@taiga-ui/proprietary';
import {
  type CatalogGroup,
  type OperationCellData,
  desktopExamples,
  operationCategories,
  pilotOperation,
  randomRubleAmount,
} from './showcase-catalog';
import {ShowcaseOperationCell, operationAvatarAssets} from './operation-cell';
import {showcaseOperationDetails} from './showcase-details';

@Component({
  imports: [ShowcaseOperationCell, TuiCardLarge, TuiHeader, TuiAppearance, TuiCell, TuiIcon, TuiRoot, TuiTitle],
  template: `
    <tui-root>
      <main class="operations-showcase">
        <header tuiHeader="h3">
          <h1 tuiTitle>Ячейки операций</h1>
        </header>

        <nav tuiCardLarge appearance="neutral" class="operations-showcase__contents" aria-labelledby="contents-title">
          <header tuiHeader="h6">
            <h2 tuiTitle id="contents-title">Категории</h2>
          </header>
          <ul>
            @for (catalog of catalogs; track catalog.id) {
              @for (group of catalog.groups; track group.title) {
                <li>
                  <a tuiCell="l" tuiAppearance="flat-grayscale" [href]="'#' + anchor(group)">
                    <span tuiTitle>{{ group.title }}</span>
                    <tui-icon icon="@tui.chevron-right" aria-hidden="true" />
                  </a>
                </li>
              }
            }
          </ul>
        </nav>

        <div class="operations-showcase__pilot">
          <article showcaseOperationCell [data]="{skeleton: true, amount: pilot.amount, account: pilot.account}"></article>
          <article showcaseOperationCell actionSize="s" [data]="pilot" class="home-operation"
            [attr.data-showcase-operation]="operationDetails(pilot, 'pilot')"
            data-operation-kind="expense"></article>
        </div>

        @for (catalog of catalogs; track catalog.id) {
          <div class="operations-showcase__catalog" [attr.data-catalog]="catalog.id">
            @for (group of catalog.groups; track group.title) {
              <section>
                <header tuiHeader="h5">
                  <h2 tuiTitle [id]="anchor(group)" tabindex="-1">{{ group.title }}</h2>
                </header>
                <ul>
                  @for (item of group.items; track item.node) {
                    <li>
                      <article showcaseOperationCell actionSize="s" [data]="item" class="home-operation"
                        [attr.data-showcase-operation]="operationDetails(item, item.node, item.date)"
                        [attr.data-operation-kind]="item.amount?.startsWith('+') ? 'income' : 'expense'">
                      </article>
                    </li>
                  }
                </ul>
              </section>
            }
          </div>
        }
      </main>
    </tui-root>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationsShowcase {
  protected readonly pilot: OperationCellData = {
    title: 'ООО «Северо-Западная научно-производственная компания по разработке, поставке и обслуживанию промышленного оборудования»',
    description: pilotOperation.description + ' за поставку промышленного оборудования, пусконаладочные работы и гарантийное обслуживание по спецификации к договору. НДС не облагается.',
    amount: randomRubleAmount('pilot', pilotOperation.amount),
    account: pilotOperation.account,
    avatar: {
      icon: 'counterparty-briefcase.svg',
      background: 'var(--tui-const-purple-darker-72)',
    },
  };

  protected readonly catalogs: readonly {id: string; groups: readonly CatalogGroup[]}[] = [
    {id: 'categories', groups: operationCategories},
    {id: 'desktop-examples', groups: desktopExamples},
  ];

  protected anchor(group: CatalogGroup): string {
    return group.title.toLowerCase().replaceAll(' ', '-');
  }

  protected operationDetails(row: OperationCellData, key: string, date?: string): string | null {
    const operation = showcaseOperationDetails(row, {key, date, avatarBase: operationAvatarAssets});

    return operation && JSON.stringify(operation);
  }
}

export async function mountOperationsShowcase(host: HTMLElement): Promise<void> {
  const app = await createApplication({
    providers: [provideTbank({mode: 'light'}), tuiAssetsPathProvider(new URL('./icons', import.meta.url).href)],
  });

  app.bootstrap(OperationsShowcase, host);

  // The catalog loads asynchronously, after native fragment navigation can run.
  if (location.hash) {
    await document.fonts.ready;
    const headings = host.querySelectorAll<HTMLElement>('.operations-showcase__catalog h2[id]');
    Array.from(headings).find(heading => '#' + encodeURIComponent(heading.id) === location.hash)?.scrollIntoView();
  }
}
