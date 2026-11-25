import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { tuiAssetsPathProvider } from '@taiga-ui/core';
import { provideTbank } from '@taiga-ui/proprietary';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Тема Т-Банка: включает provideTaiga(), русскую локаль,
    // дизайн-токены Т-Банка и иконки pragmatic/fancy
    provideTbank({ mode: 'light' }),
    // Иконки из локальных assets (вместо CDN cdn.tbank.ru)
    tuiAssetsPathProvider('assets/taiga-ui/icons'),
  ],
};
