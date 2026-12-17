import {ChangeDetectionStrategy, Component, ElementRef, computed, inject, output, signal} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {TuiPlatform} from '@taiga-ui/cdk';
import {TUI_LIQUID_GLASS, TuiButton, TuiCell, TuiDialog, TuiLink, TuiRoot, TuiTitle, tuiAssetsPathProvider} from '@taiga-ui/core';
import {TuiAvatar, TuiBadge, TuiStatus} from '@taiga-ui/kit';
import {TuiAppBarBack, TuiAppBarButton, TuiCardLarge, TuiHeader} from '@taiga-ui/layout';
import {provideTbank} from '@taiga-ui/proprietary';
import {defer, of} from 'rxjs';

interface DetailField {
  label: string;
  value: string;
}

interface ShowcaseDetails {
  dateTime: string;
  state: 'completed' | 'pending' | 'error' | 'draft';
  status: string;
  document: string;
  accountNumber: string;
  currency: 'RUB' | 'USD' | 'EUR';
  historyDate: string;
  party?: {heading: string; fields: readonly DetailField[]; extra: readonly DetailField[]};
  receipt?: readonly DetailField[];
  breakdown?: DetailField;
  avatar?: {icon?: string; iconColor?: string; image?: string; background?: string; backgroundImage?: string};
}

interface Operation {
  title: string;
  amount: string;
  date: string;
  category: string;
  purpose: string;
  account: string;
  incoming: boolean;
  details?: ShowcaseDetails;
}

const statusAppearances = {completed: 'positive', pending: 'warning', error: 'negative', draft: 'neutral'} as const;

@Component({
  selector: 'operation-details-navigation',
  imports: [TuiAppBarBack, TuiAppBarButton, TuiPlatform],
  providers: [{provide: TUI_LIQUID_GLASS, useValue: true}],
  host: {
    '(document:keydown.arrowleft)': 'onArrowKey($event, -1)',
    '(document:keydown.arrowright)': 'onArrowKey($event, 1)',
  },
  template: `
    <nav tuiPlatform="ios" tuiTheme="dark" class="operation-details__navigation tui-liquid-glass" aria-label="Навигация по операциям"
      (wheel)="onWheel($event)">
      <div tuiAppBarButton>
        <button tuiAppBarBack type="button" aria-label="Предыдущая операция" aria-keyshortcuts="ArrowLeft" (click)="navigate(-1)"></button>
      </div>
      <div tuiAppBarButton>
        <button tuiAppBarBack type="button" class="operation-details__next" aria-label="Следующая операция" aria-keyshortcuts="ArrowRight" (click)="navigate(1)"></button>
      </div>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class OperationDetailsNavigation {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly step = output<-1 | 1>();

  protected onArrowKey(event: Event, direction: -1 | 1): void {
    const target = event.target;
    if (!(event instanceof KeyboardEvent) || event.defaultPrevented || event.isComposing || event.repeat ||
        (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select')))) {
      return;
    }

    event.preventDefault();
    this.navigate(direction);
  }

  protected onWheel(event: WheelEvent): void {
    if (event.ctrlKey) {
      return;
    }

    const scroll = this.scrollContainer;
    if (!scroll) {
      return;
    }

    // The fixed navigation skips the modal's scroll container in the browser's scroll chain.
    event.preventDefault();

    let unit = 1;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
      unit = parseFloat(getComputedStyle(scroll).lineHeight) || 16;
    } else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
      unit = scroll.clientHeight;
    }
    scroll.scrollBy({top: event.deltaY * unit, behavior: 'instant'});
  }

  protected navigate(direction: -1 | 1): void {
    this.scrollContainer?.scrollTo({top: 0, behavior: 'instant'});
    this.step.emit(direction);
  }

  private get scrollContainer(): HTMLElement | null {
    return this.host.nativeElement.closest<HTMLElement>('[tuiScrollRef]');
  }
}

@Component({
  selector: 'operation-dialog-app',
  imports: [OperationDetailsNavigation, TuiAvatar, TuiBadge, TuiButton, TuiCardLarge, TuiCell, TuiDialog, TuiHeader, TuiLink, TuiRoot, TuiStatus, TuiTitle],
  templateUrl: './operation-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {'(window:message)': 'receive($event)'},
})
class OperationDialog {
  protected readonly operation = signal<Operation | null>(null);
  protected readonly canNavigate = signal(false);
  protected readonly isOpen = computed(() => this.operation() !== null);
  private closing = false;
  private readonly dismiss = defer(() => {
    this.close();
    return of(false);
  });
  protected readonly options = {
    size: null,
    appearance: 'operation-details',
    closable: this.dismiss,
    dismissible: this.dismiss,
  } as const;
  protected readonly actions = [
    {label: 'Скопировать сумму', key: 'amount'},
    {label: 'Скопировать назначение', key: 'purpose'},
    {label: 'Скопировать название счета', key: 'account'},
  ] as const;
  protected readonly showcaseActions = [
    {label: 'Платежка', icon: '@tui.pragmatic.medium.doc'},
    {label: 'В избранное', icon: '@tui.pragmatic.medium.star'},
    {label: 'Повторить', icon: '@tui.pragmatic.medium.arrow-repeat'},
  ] as const;
  protected readonly activeAction = signal<number | null>(null);
  protected readonly copyStatus = signal('');
  protected readonly allRequisites = signal(false);
  private readonly credited = computed(() => {
    const operation = this.operation();
    return !!operation?.incoming && (operation.details?.state ?? 'completed') === 'completed';
  });
  protected readonly statusLabel = computed(() =>
    this.credited() ? 'Зачислено' : this.operation()?.details?.status ?? 'Исполнено');
  protected readonly statusAppearance = computed(() =>
    this.credited() ? 'info' : statusAppearances[this.operation()?.details?.state ?? 'completed']);
  protected readonly historyIcon = {
    completed: '@tui.pragmatic.small.check',
    pending: '@tui.pragmatic.small.clock-circle',
    error: '@tui.pragmatic.small.cross',
    draft: '@tui.pragmatic.small.clock-circle',
  } as const;

  protected receive(event: MessageEvent): void {
    if (this.closing || event.source !== window.parent || event.origin !== location.origin ||
        event.data?.type !== 'maratone:operation-details-open') {
      return;
    }

    this.activeAction.set(null);
    this.copyStatus.set('');
    this.allRequisites.set(false);
    this.canNavigate.set(event.data.canNavigate === true);
    this.operation.set(event.data.operation);
  }

  protected navigate(direction: -1 | 1): void {
    if (!this.closing) {
      window.parent.postMessage({type: 'maratone:operation-details-navigate', direction}, location.origin);
    }
  }

  protected async close(): Promise<void> {
    const operation = this.operation();
    if (!operation || this.closing) {
      return;
    }

    this.closing = true;
    const dialog = document.querySelector<HTMLElement>('tui-dialog[data-appearance="operation-details"]');
    const modal = dialog?.closest<HTMLElement>('tui-modal');

    if (operation.details && dialog && modal && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Start at the current position if the opening animation is still running.
      const offset = parseFloat(getComputedStyle(dialog).insetBlockStart) || 0;
      dialog.style.setProperty('--operation-details-exit-start', `${offset}px`);
      const dim = getComputedStyle(modal, '::before').backdropFilter;
      modal.style.setProperty('--operation-details-exit-dim', dim);
      dialog.classList.add('operation-details-closing');
      window.parent.postMessage({type: 'maratone:operation-details-closing'}, location.origin);
      await Promise.allSettled(dialog.getAnimations().map(({finished}) => finished));
    } else {
      this.operation.set(null);
    }

    // Keep the final animation frame visible until the launcher removes the iframe.
    window.parent.postMessage({type: 'maratone:operation-details-close'}, location.origin);
  }

  protected toggleAction(index: number): void {
    this.activeAction.update(active => active === index ? null : index);
  }

  protected async copyOperationValue(value: string): Promise<void> {
    this.activeAction.set(null);
    try {
      await navigator.clipboard.writeText(value);
      this.copyStatus.set('Скопировано');
    } catch {
      this.copyStatus.set('Не удалось скопировать');
    }
  }
}

bootstrapApplication(OperationDialog, {
  providers: [provideTbank({mode: 'light'}), tuiAssetsPathProvider('icons')],
})
  // Load both theme fonts before the first operation can start its entrance animation.
  .then(() => Promise.allSettled([
    document.fonts.load('500 1rem tuiHeading'),
    document.fonts.load('400 1rem tuiText'),
  ]))
  .then(() => window.parent.postMessage({type: 'maratone:operation-details-ready'}, location.origin));
