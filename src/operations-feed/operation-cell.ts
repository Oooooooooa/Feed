import {NgTemplateOutlet} from '@angular/common';
import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {FormsModule} from '@angular/forms';

import {TuiAppearance, TuiButton, TuiCheckbox, TuiCell, TuiCellStretch, TuiGroup, TuiHint, TuiIcon, TuiTitle} from '@taiga-ui/core';
import {TuiAvatar, TuiBadge, TuiBadgedContent, TuiFade, TuiSkeleton} from '@taiga-ui/kit';
import type {OperationAvatar, OperationCellData, OperationStatus} from './showcase-catalog';

export const operationAvatarAssets = new URL('./icons/showcase/', import.meta.url);

@Component({
  selector: 'article[showcaseOperationCell]',
  imports: [
    FormsModule, NgTemplateOutlet, TuiAppearance, TuiAvatar, TuiBadge, TuiBadgedContent, TuiButton, TuiCheckbox, TuiCell,
    TuiCellStretch, TuiFade, TuiGroup, TuiHint, TuiIcon, TuiSkeleton, TuiTitle,
  ],
  template: `
    @let row = data();
    @let payment = presentation();
    @if (row.skeleton) {
      <div tuiCell="l" tuiCellStretch aria-busy="true" aria-label="Загрузка операции">
        <span tuiAvatar size="m" [round]="true" [tuiSkeleton]="true" aria-hidden="true"></span>
        <span tuiTitle aria-hidden="true">
          <span [tuiSkeleton]="true" style="inline-size: 9rem"> </span>
          <span tuiSubtitle [tuiSkeleton]="true" style="inline-size: 5.75rem"> </span>
        </span>
        <span tuiTitle aria-hidden="true">
          <span [tuiSkeleton]="true" style="inline-size: 3.75rem"> </span>
          <span tuiSubtitle [tuiSkeleton]="true" style="inline-size: 2.8125rem"> </span>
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

      <div tuiCell="l" tuiCellHeight="spacious" tuiCellStretch class="tui-interactive" tuiAppearance="flat-grayscale"
        [class.operations-payment-cell]="payment" [style.white-space]="'nowrap'">
        <button type="button" class="operations-showcase__details" data-operation-details aria-haspopup="dialog"
          [attr.aria-label]="'Детали операции. ' + row.title + (row.amount ? '. ' + row.amount : '')"></button>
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
          <span tuiFade tabindex="-1" data-operation-title>{{ row.title }}</span>
          @if (payment) {
            <span tuiSubtitle>
              <span tuiFade tuiFadeSize="4em" tabindex="-1" data-operation-description>{{ payment.purpose }}</span>
            </span>
            <span tuiSubtitle>
              <span tuiFade tuiFadeSize="4em">{{ payment.category }}  •  {{ payment.status }}</span>
            </span>
          } @else if (row.description) {
            <span tuiSubtitle>
              <span tuiFade tuiFadeHeight="1lh" tuiFadeSize="4em" tabindex="-1" data-operation-description
                [style.white-space]="'pre-wrap'" [style.max-block-size]="'2lh'">{{ row.description }}</span>
            </span>
          }
        </span>
        @if (row.amount || row.account) {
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
        <div tuiCellActions tuiGroup tuiTheme="dark" [collapsed]="true">
          @for (action of actions; track action.id) {
            @if (payment?.requiresSignature && action.id === 'document') {
              <button type="button" tuiButton appearance="primary" [iconStart]="signAction.icon"
                [attr.data-operation-action]="signAction.id">
                {{ signAction.label }}
              </button>
            } @else {
              <button type="button" tuiIconButton appearance="primary-grayscale"
                [iconStart]="action.icon" [attr.data-operation-action]="action.id" [tuiHint]="action.label" tuiHintDirection="top">
                {{ action.label }}
              </button>
            }
          }
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcaseOperationCell {
  readonly data = input.required<OperationCellData>();
  readonly presentation = input<{purpose: string; category: string; status: string; requiresSignature: boolean; account: string} | null>(null);

  protected readonly statusIcons: Record<OperationStatus, {icon: string; label: string}> = {
    pending: {icon: '@img.' + this.assetUrl('variants/pending.svg'), label: 'На авторизации или на исполнении'},
    error: {icon: '@img.' + this.assetUrl('variants/error.svg'), label: 'Ошибка'},
    receipt: {icon: '@img.' + this.assetUrl('variants/receipt.svg'), label: 'Есть чек'},
  };

  protected readonly signAction = {id: 'sign', icon: '@tui.pragmatic.medium.pen', label: 'Подписать'};

  protected readonly actions = [
    {id: 'document', icon: '@tui.pragmatic.small.doc', label: 'Платежка'},
    {id: 'favorite', icon: '@tui.pragmatic.small.star', label: 'В избранное'},
    {id: 'repeat', icon: '@tui.pragmatic.small.arrow-repeat', label: 'Повторить'},
  ];

  protected assetUrl(path: string): string {
    return new URL(path, operationAvatarAssets).href;
  }

  protected avatarIcon(avatar: OperationAvatar): string {
    if (!avatar.icon) {
      return '';
    }

    return (avatar.iconColor ? '' : '@img.') + this.assetUrl(avatar.icon);
  }
}

