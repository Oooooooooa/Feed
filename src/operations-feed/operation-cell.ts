import {NgTemplateOutlet} from '@angular/common';
import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {FormsModule} from '@angular/forms';

import {TuiAppearance, TuiButton, TuiCheckbox, TuiCell, TuiCellStretch, TuiGroup, TuiHint, TuiIcon, TuiTitle} from '@taiga-ui/core';
import {TuiAvatar, TuiBadge, TuiBadgedContent, TuiChip, TuiFade, TuiSkeleton, TuiStatus} from '@taiga-ui/kit';
import type {OperationAvatar, OperationCellData, OperationStatus} from './showcase-catalog';
import {defaultPaymentColumnLayout, type PaymentColumnLayout} from './payment-columns';

type PaymentStatusAppearance = 'positive' | 'warning' | 'negative' | 'neutral' | 'info';

export interface PaymentTableRow {
  readonly company: string;
  readonly counterpartyDetails: string;
  readonly accountNumber: string;
  readonly documentNumber: string;
  readonly type: string;
  readonly employee: string;
  readonly signatureProgress: string | null;
  readonly comment?: string;
  readonly creationMethod?: string;
  readonly dateTime: string;
  readonly statusAppearance: PaymentStatusAppearance;
}

export const operationAvatarAssets = new URL('./icons/showcase/', import.meta.url);

@Component({
  selector: 'article[showcaseOperationCell]',
  host: {'[class.payments-table-row]': '!!table()', '[class.operations-payment-cell]': '!!table()'},
  imports: [
    FormsModule, NgTemplateOutlet, TuiAppearance, TuiAvatar, TuiBadge, TuiBadgedContent, TuiButton, TuiCheckbox, TuiCell,
    TuiCellStretch, TuiChip, TuiFade, TuiGroup, TuiHint, TuiIcon, TuiSkeleton, TuiStatus, TuiTitle,
  ],
  template: `
    @let row = data();
    @let payment = presentation();
    @let columns = table();
    @if (row.skeleton) {
      <div tuiCell="l" tuiCellHeight="spacious" tuiCellStretch aria-busy="true" aria-label="Загрузка операции">
        <span tuiAvatar size="m" [round]="true" [tuiSkeleton]="true" aria-hidden="true"></span>
        <span tuiTitle class="operations-showcase__placeholder-copy" aria-hidden="true">
          <span class="operations-showcase__placeholder" [tuiSkeleton]="true"></span>
          <span tuiSubtitle class="operations-showcase__placeholder" [tuiSkeleton]="true"></span>
        </span>
        <span tuiTitle aria-hidden="true">
          <span class="operations-showcase__placeholder" [tuiSkeleton]="true">{{ row.amount }}</span>
          <span tuiSubtitle class="operations-showcase__placeholder" [tuiSkeleton]="true">{{ row.account }}</span>
        </span>
      </div>
    } @else {
      <ng-template #avatar let-data>
        <span [tuiAvatar]="avatarIcon(data)" size="m" [round]="true" aria-hidden="true"
          [style.color]="data.iconColor" [style.background-color]="data.background"
          [style.--tui-stroke-width]="data.iconColor ? '0px' : null"
          [style.background-image]="data.backgroundImage ? 'url(' + assetUrl(data.backgroundImage) + ')' : null"
          [style.background-size]="data.backgroundImage ? 'cover' : null">
          @if (data.image) {
            <img [src]="assetUrl(data.image)" alt="" loading="lazy" decoding="async" />
          }
        </span>
      </ng-template>

      <ng-template #amountAndAccount let-decorative>
        @if (row.amount) {
          <span class="operations-showcase__value">
            <span tuiFade [attr.tabindex]="decorative ? null : -1"
              [attr.data-operation-amount]="decorative ? null : ''"
              [attr.data-amount-tone]="row.amountTone ?? null">{{ row.amount }}</span>
            @for (status of payment ? [] : row.status; track status) {
              <tui-icon [icon]="statusIcons[status].icon" [attr.aria-label]="statusIcons[status].label"
                role="img" [attr.data-operation-status]="status" />
            }
          </span>
        }
        @if (payment?.account || row.account) {
          <span tuiSubtitle class="operations-showcase__account">
            <span tuiFade [attr.tabindex]="decorative ? null : -1"
              [attr.data-operation-account]="decorative ? null : ''">{{ payment?.account || row.account }}</span>
          </span>
        }
      </ng-template>

      <ng-template #avatarContent let-data>
        @if (row.badge) {
          <tui-badged-content>
            <ng-container *ngTemplateOutlet="avatar; context: {$implicit: data}" />
            <span tuiSlot="bottom" tuiBadge size="s" appearance="neutral" data-operation-badge>{{ row.badge }}</span>
          </tui-badged-content>
        } @else {
          <ng-container *ngTemplateOutlet="avatar; context: {$implicit: data}" />
        }
      </ng-template>

      <ng-template #detailsButton>
        <button type="button" class="operations-showcase__details" data-operation-details aria-haspopup="dialog"
          [attr.aria-label]="'Детали операции. ' + row.title + (row.amount ? '. ' + row.amount : '')"></button>
      </ng-template>

      <ng-template #rowActions>
        @for (action of actions; track action.id) {
          @if (payment?.requiresSignature && action.id === 'document') {
            <button type="button" tuiButton [size]="actionSize()" appearance="primary" [iconStart]="signAction.icon"
              [attr.data-operation-action]="signAction.id">
              {{ signAction.label }}
            </button>
          } @else {
            <button type="button" tuiIconButton [size]="actionSize()" appearance="primary-grayscale"
              [iconStart]="action.icon" [attr.data-operation-action]="action.id" [tuiHint]="action.label" tuiHintDirection="top">
              {{ action.label }}
            </button>
          }
        }
      </ng-template>

      <ng-template #cells>
        @let layout = columns ? columnLayout()() : null;
        @for (column of layout?.order ?? homePaymentColumns; track column.id) {
          @if (column.id === 'counterparty') {
            <div tuiCell="l" [tuiCellHeight]="columns ? 'normal' : 'spacious'"
              data-payment-column="counterparty" [class.payments-table-cell-hidden]="layout && !layout.visible.has(column.id)"
              tuiCellStretch [attr.tuiCellStretch]="columns ? null : ''"
              [class.tui-interactive]="!columns" [tuiAppearance]="columns ? '' : 'flat-grayscale'"
              [class.operations-payment-cell]="payment && !columns" [style.white-space]="'nowrap'">
              @if (!columns) {
                <ng-container *ngTemplateOutlet="detailsButton" />
              }
              @if (payment) {
                <div class="operations-selection-slot">
                  @if (row.avatar; as data) {
                    <span class="operations-selection-avatar" aria-hidden="true">
                      <ng-container *ngTemplateOutlet="avatarContent; context: {$implicit: data}" />
                    </span>
                  }
                  <label class="operations-selection-hitbox">
                    <input tuiCheckbox ngModel size="m" type="checkbox" class="operations-select-payment"
                      [attr.aria-label]="'Выбрать операцию: ' + row.title" />
                  </label>
                </div>
              } @else if (row.avatar; as data) {
                <ng-container *ngTemplateOutlet="avatarContent; context: {$implicit: data}" />
              }
              <span tuiTitle>
                <span tuiFade tabindex="-1" data-operation-title>{{ columns?.company ?? row.title }}</span>
                @if (columns) {
                  <span tuiSubtitle tuiFade [title]="columns.counterpartyDetails">
                    {{ columns.counterpartyDetails || '—' }}
                  </span>
                } @else if (payment) {
                  <span tuiSubtitle>
                    <span tuiFade tuiFadeSize="4em" tabindex="-1" data-operation-description>{{ payment.purpose }}</span>
                  </span>
                  <span tuiSubtitle class="operations-payment-meta">
                    <span tuiFade tuiFadeSize="4em">{{ payment.category }}</span>
                    <span tuiBadge tuiStatus size="s" [appearance]="payment.statusAppearance">{{ payment.status }}</span>
                  </span>
                } @else if (row.description) {
                  <span tuiSubtitle>
                    <span tuiFade tuiFadeHeight="1lh" tuiFadeSize="4em" tabindex="-1" data-operation-description
                      [style.white-space]="'pre-wrap'" [style.max-block-size]="'2lh'">{{ row.description }}</span>
                  </span>
                }
              </span>
              @if (!columns && (row.amount || row.account)) {
                <span tuiTitle class="operations-showcase__amount-and-account">
                  <span class="operations-showcase__amount-layer">
                    <ng-container *ngTemplateOutlet="amountAndAccount" />
                  </span>
                  @for (level of ['middle', 'end']; track level) {
                    <span class="operations-showcase__amount-layer" [attr.data-blur-level]="level" aria-hidden="true" inert>
                      <ng-container *ngTemplateOutlet="amountAndAccount; context: {$implicit: true}" />
                    </span>
                  }
                </span>
              }
              @if (!columns) {
                <div tuiCellActions tuiGroup tuiTheme="dark" [collapsed]="true">
                  <ng-container *ngTemplateOutlet="rowActions" />
                </div>
              }
            </div>
          } @else if (columns && payment && layout?.visible?.has(column.id)) {
            @switch (column.id) {
              @case ('number') {
                <div tuiCell="l" data-payment-column="number">
                  <span tuiTitle><span tuiFade>{{ columns.documentNumber }}</span></span>
                </div>
              }
              @case ('account') {
                <div tuiCell="l" data-payment-column="account">
                  <span tuiTitle>
                    <span tuiFade data-operation-account>{{ payment.account }}</span>
                    <span tuiSubtitle><span tuiFade [title]="columns.accountNumber">{{ columns.accountNumber }}</span></span>
                  </span>
                </div>
              }
              @case ('creator') {
                <div tuiCell="l" data-payment-column="creator">
                  <span tuiTitle><span tuiFade [title]="columns.employee">{{ columns.employee }}</span></span>
                </div>
              }
              @case ('signatures') {
                <div tuiCell="l" data-payment-column="signatures">
                  <span tuiTitle>{{ columns.signatureProgress ?? '—' }}</span>
                </div>
              }
              @case ('type') {
                <div tuiCell="l" data-payment-column="type" class="payments-table-type">
                  <span tuiChip size="s" appearance="secondary-grayscale" [title]="columns.type"
                    [style.background-color]="typeBadgeBackground(row.avatar)"><span tuiFade>{{ columns.type }}</span></span>
                </div>
              }
              @case ('purpose') {
                <div tuiCell="l" data-payment-column="purpose">
                  <span tuiTitle>
                    <span tuiFade tuiFadeHeight="1lh" tuiFadeSize="4em" class="payments-table-purpose"
                      data-operation-description>{{ payment.purpose }}</span>
                  </span>
                </div>
              }
              @case ('comment') {
                <div tuiCell="l" data-payment-column="comment">
                  <span tuiTitle><span tuiFade [title]="columns.comment ?? ''">{{ columns.comment ?? '—' }}</span></span>
                </div>
              }
              @case ('creationMethod') {
                <div tuiCell="l" data-payment-column="creationMethod" class="payments-table-creation-method">
                  @if (columns.creationMethod; as method) {
                    <span tuiChip size="s" appearance="secondary-grayscale" [title]="method"><span tuiFade>{{ method }}</span></span>
                  } @else {
                    <span tuiTitle>—</span>
                  }
                </div>
              }
              @case ('date') {
                <div tuiCell="l" data-payment-column="date">
                  <span tuiTitle><span tuiFade [title]="columns.dateTime">{{ columns.dateTime }}</span></span>
                </div>
              }
              @case ('status') {
                <div tuiCell="l" data-payment-column="status">
                  <span tuiBadge tuiStatus class="payments-table-status" size="m" [appearance]="columns.statusAppearance">{{ payment.status }}</span>
                </div>
              }
              @case ('amount') {
                <div tuiCell="l" data-payment-column="amount" class="payments-table-amount">
                  <span tuiTitle>
                    <span class="operations-showcase__value">
                      <span data-operation-amount [attr.data-amount-tone]="row.amountTone ?? null">{{ row.amount }}</span>
                    </span>
                  </span>
                </div>
              }
            }
          }
        }
      </ng-template>

      @if (payment) {
        <div class="payments-table-row-scroll">
          <ng-container *ngTemplateOutlet="cells" />
        </div>
      } @else {
        <ng-container *ngTemplateOutlet="cells" />
      }

      @if (columns && payment) {
        <ng-container *ngTemplateOutlet="detailsButton" />
        <div class="payments-table-actions">
          <div tuiGroup tuiTheme="dark" [collapsed]="true">
            <ng-container *ngTemplateOutlet="rowActions" />
          </div>
        </div>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcaseOperationCell {
  readonly data = input.required<OperationCellData>();
  readonly table = input<PaymentTableRow | null>(null);
  readonly columnLayout = input<() => PaymentColumnLayout>(() => defaultPaymentColumnLayout);
  protected readonly homePaymentColumns = defaultPaymentColumnLayout.order.filter(column => column.id === 'counterparty');
  readonly actionSize = input<'s' | 'l'>('l');
  readonly presentation = input<{
    purpose: string;
    category: string;
    status: string;
    statusAppearance: PaymentStatusAppearance;
    requiresSignature: boolean;
    account: string;
  } | null>(null);

  protected readonly statusIcons: Record<OperationStatus, {icon: string; label: string}> = {
    pending: {icon: '@img.' + this.assetUrl('variants/pending.svg'), label: 'На авторизации или на исполнении'},
    error: {icon: '@img.' + this.assetUrl('variants/error.svg'), label: 'Ошибка'},
    receipt: {icon: '@img.' + this.assetUrl('variants/receipt.svg'), label: 'Есть чек'},
  };

  protected readonly signAction = {id: 'sign', icon: '@tui.pragmatic.medium.signature', label: 'Подписать'};

  protected readonly actions = [
    {id: 'document', icon: '@tui.pragmatic.small.doc', label: 'Платежка'},
    {id: 'favorite', icon: '@tui.pragmatic.small.star', label: 'В избранное'},
    {id: 'repeat', icon: '@tui.pragmatic.small.arrow-repeat', label: 'Повторить'},
  ];

  protected assetUrl(path: string): string {
    return new URL(path, operationAvatarAssets).href;
  }

  protected typeBadgeBackground(avatar?: OperationAvatar): string {
    if (avatar?.paleBackground) {
      return avatar.paleBackground;
    }

    return avatar?.background && avatar.background !== 'var(--tui-background-neutral-1)'
      ? `color-mix(in srgb, ${avatar.background} 16%, transparent)`
      : 'var(--tui-feed-category-neutral-pale)';
  }

  protected avatarIcon(avatar: OperationAvatar): string {
    if (!avatar.icon) {
      return '';
    }

    return (avatar.iconColor ? '' : '@img.') + this.assetUrl(avatar.icon);
  }
}

