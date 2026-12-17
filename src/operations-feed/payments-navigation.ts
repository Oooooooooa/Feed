import {NgTemplateOutlet} from '@angular/common';
import {ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, model, signal, viewChild} from '@angular/core';
import {TuiDataList, TuiDropdown, TuiIcon} from '@taiga-ui/core';
import {TuiBadge, TuiSegmented} from '@taiga-ui/kit';

const sections = [
  {id: 'payments', label: 'Платежи', count: '1\u00a0837'},
  {id: 'registers', label: 'Реестры', count: '36'},
  {id: 'currency', label: 'Поступления в валюте', count: '18'},
] as const;

export type PaymentsSection = typeof sections[number]['id'];

@Component({
  imports: [NgTemplateOutlet, TuiBadge, TuiDataList, TuiDropdown, TuiIcon, TuiSegmented],
  template: `
    <div class="payments-navigation-surface">
      <tui-segmented class="payments-navigation-segmented" size="l" [style.border-radius.rem]="100"
        [activeItemIndex]="indicatorIndex()">
        @for (section of visibleSections(); track section.id) {
          <button type="button" [attr.aria-pressed]="activeSection() === section.id" (click)="select(section.id, $event)">
            <ng-container *ngTemplateOutlet="label; context: {$implicit: section}" />
          </button>
        }
        @if (overflowSections().length) {
          <button type="button" aria-haspopup="menu" [tuiDropdown]="menu" tuiDropdownAlign="end"
            [tuiDropdownOffset]="4" [(tuiDropdownOpen)]="menuOpen" [attr.aria-expanded]="menuOpen()"
            (click)="$event.stopPropagation()">
            <span class="payments-navigation-label">Ещё <tui-icon icon="@tui.chevron-down" /></span>
          </button>
        }
      </tui-segmented>
    </div>
    <div class="payments-navigation-measure" aria-hidden="true" inert>
      <tui-segmented #measure class="payments-navigation-segmented" size="l">
        @for (section of sections; track section.id) {
          <button type="button"><ng-container *ngTemplateOutlet="label; context: {$implicit: section}" /></button>
        }
        <button type="button"><span class="payments-navigation-label">Ещё <tui-icon icon="@tui.chevron-down" /></span></button>
      </tui-segmented>
    </div>

    <ng-template #label let-section>
      <span class="payments-navigation-label">{{ section.label }}
        <span tuiBadge size="m" appearance="neutral">{{ section.count }}</span>
      </span>
    </ng-template>
    <ng-template #menu>
      <tui-data-list role="menu" aria-label="Другие разделы платежей">
        @for (section of overflowSections(); track section.id) {
          <button tuiOption type="button" role="menuitemradio" [attr.aria-checked]="activeSection() === section.id"
            (click)="select(section.id, $event)">
            <ng-container *ngTemplateOutlet="label; context: {$implicit: section}" />
          </button>
        }
      </tui-data-list>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentsNavigation {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly measure = viewChild.required('measure', {read: ElementRef<HTMLElement>});
  private readonly visibleCount = signal<number>(sections.length);

  readonly activeSection = model<PaymentsSection>('payments');
  protected readonly sections = sections;
  protected readonly menuOpen = signal(false);
  protected readonly visibleSections = computed(() => sections.slice(0, this.visibleCount()));
  protected readonly overflowSections = computed(() => sections.slice(this.visibleCount()));
  protected readonly indicatorIndex = computed(() => Math.min(
    sections.findIndex(section => section.id === this.activeSection()),
    this.visibleCount(),
  ));

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const host = this.host.nativeElement;
      const measure = this.measure().nativeElement;
      const observer = new ResizeObserver(() => {
        if (host.clientWidth === 0) return;
        const buttons = [...measure.children];
        const moreWidth = buttons.pop()!.getBoundingClientRect().width;
        const widths = buttons.map(button => button.getBoundingClientRect().width);
        let width = widths.reduce((total, item) => total + item, 0);
        let visible = widths.length;
        if (width > host.clientWidth) {
          width += moreWidth;
          while (visible > 0 && width > host.clientWidth) width -= widths[--visible];
        }
        if (visible !== this.visibleCount()) this.menuOpen.set(false);
        this.visibleCount.set(visible);
      });
      observer.observe(host);
      observer.observe(measure);
      destroy.onDestroy(() => observer.disconnect());
    });
  }

  protected select(section: PaymentsSection, event: Event): void {
    this.menuOpen.set(false);
    if (section !== 'payments' && this.host.nativeElement.hasAttribute('data-payments-only')) {
      // Keep native press feedback without moving the segmented control's indicator.
      event.stopPropagation();
      return;
    }
    this.activeSection.set(section);
  }
}
