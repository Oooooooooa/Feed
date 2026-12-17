import {ChangeDetectionStrategy, Component} from '@angular/core';
import {createApplication} from '@angular/platform-browser';
import {TuiLink, TuiRoot, TuiTitle, tuiAssetsPathProvider} from '@taiga-ui/core';
import {TuiHeader} from '@taiga-ui/layout';
import {provideTbank} from '@taiga-ui/proprietary';
import {
  type CatalogGroup,
  type OperationCellData,
  desktopExamples,
  figmaFile,
  operationCategories,
  pilotOperation,
  randomRubleAmount,
} from './showcase-catalog';
import {ShowcaseOperationCell, operationAvatarAssets} from './operation-cell';
import {showcaseOperationDetails} from './showcase-details';

@Component({
  imports: [ShowcaseOperationCell, TuiHeader, TuiLink, TuiRoot, TuiTitle],
  template: `
    <tui-root>
      <main class="operations-showcase">
        <header tuiHeader="h3">
          <h1 tuiTitle>Ячейки операций</h1>
        </header>

        <section class="operations-showcase__pilot" aria-labelledby="operation-pilot-title">
          <header tuiHeader="h5">
            <h2 tuiTitle id="operation-pilot-title">Пилотная ячейка</h2>
          </header>
          <article showcaseOperationCell actionSize="s" [data]="pilot" class="home-operation"
            [attr.data-showcase-operation]="operationDetails(pilot, 'pilot')"
            data-operation-kind="expense"></article>
        </section>

        @for (catalog of catalogs; track catalog.id) {
          <section class="operations-showcase__catalog" [attr.data-catalog]="catalog.id"
            [attr.aria-labelledby]="'catalog-' + catalog.id">
            <header tuiHeader="h5">
              <h2 tuiTitle [id]="'catalog-' + catalog.id">{{ catalog.title }}</h2>
            </header>
            @for (group of catalog.groups; track group.title) {
              <details open>
                <summary>{{ group.title }} <span>({{ group.items.length }})</span></summary>
                <ul>
                  @for (item of group.items; track item.node) {
                    <li [attr.data-figma-node]="item.node" [class.home-day]="item.date">
                      @if (item.date) {
                        <h3 tuiHeader="h6"><span tuiTitle>{{ item.date }}</span></h3>
                      }
                      <article showcaseOperationCell actionSize="s" [data]="item" [class.home-operation]="!item.skeleton"
                        [attr.data-showcase-operation]="operationDetails(item, item.node, item.date)"
                        [attr.data-operation-kind]="item.skeleton ? null : item.amount?.startsWith('+') ? 'income' : 'expense'">
                      </article>
                      <div class="operations-showcase__annotation">
                        <a tuiLink [href]="figmaLink(item.node)" target="_blank" rel="noopener"
                          [attr.aria-label]="(item.label ?? item.title) + ' — макет в Figma'">
                          {{ item.label ?? 'Макет в Figma' }}
                        </a>
                        @if (item.noteLink) {
                          <a tuiLink [href]="item.noteLink" target="_blank" rel="noopener">{{ item.note }}</a>
                        } @else if (item.note) {
                          <span>{{ item.note }}</span>
                        }
                      </div>
                    </li>
                  }
                </ul>
              </details>
            }
          </section>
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

  protected readonly catalogs: readonly {id: string; title: string; groups: readonly CatalogGroup[]}[] = [
    {id: 'categories', title: 'Каталог вариантов', groups: operationCategories},
    {id: 'desktop-examples', title: 'Дополнительные примеры для десктопа', groups: desktopExamples},
  ];

  protected figmaLink(node: string): string {
    return figmaFile + '?node-id=' + encodeURIComponent(node);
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
}
