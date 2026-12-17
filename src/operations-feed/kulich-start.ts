import {Component} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {TuiButton} from '@taiga-ui/core';
import {provideEventPlugins} from '@taiga-ui/event-plugins';

@Component({
  selector: 'kulich-start',
  imports: [TuiButton],
  template: `
    @for (description of descriptions; track $index) {
      @let number = $index + 1;
      @let url = './kulich.html?layout=kulich&feed=variant-' + number;
      <article>
        <a class="example" [href]="url" target="_blank" rel="noopener" tabindex="-1">
          <h2>{{ number }}</h2>
          <p>{{ description }}</p>
          <div class="preview">
            <img [src]="'./kulich/previews/filters-' + number + '.png?v=2'" alt="" />
          </div>
        </a>
        <a tuiButton size="l" appearance="secondary" [href]="url" target="_blank" rel="noopener"
          [attr.aria-label]="'Перейти в новой вкладке. ' + description">Перейти</a>
      </article>
    }
  `,
})
class KulichStart {
  protected readonly descriptions = [
    'Направления видны сразу, статусы выбираются в меню «Статус».',
    'Направления и статусы собраны в одном меню «Все платежи».',
    'Статусы со счётчиками можно выбирать прямо в Ленте.',
  ];
}

void bootstrapApplication(KulichStart, {providers: [provideEventPlugins()]});
