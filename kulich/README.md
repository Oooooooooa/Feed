# Главная Kulich S01

Перенесена из архива `kulich-ux-tests-main.zip`. Точка входа — `src/feed.tsx`. В правой колонке `HomeDashboard` располагается та же Лента, что и в New. При открытии внутренних экранов S01 блок временно остаётся в скрытом контейнере. Пункт «Платежи» и ссылка «Все» открывают таблицу в рабочей области S01 с параметром `page=payments`. На этом экране боковые панели свёрнуты до иконок, разделы платежей находятся в верхней навигации. Логотип возвращает на Главную с выбранной Лентой.

Для сборки в каталоге `kulich` выполните `npm ci`, затем `npm run build`. Готовая страница и статические ресурсы лежат в `public/prototype/docs` проекта Feed. Пересоберите S01 при изменении разметки блока операций или переключателей в основном шаблоне New. Стили и скрипты Ленты подключаются напрямую из Feed.

- [Лента 1](http://127.0.0.1:4200/prototype/docs/kulich.html?layout=kulich&feed=variant-1)
- [Лента 2](http://127.0.0.1:4200/prototype/docs/kulich.html?layout=kulich&feed=variant-2)
- [Платежи в Kulich](http://127.0.0.1:4200/prototype/docs/kulich.html?layout=kulich&page=payments)
- [Платежи в New](http://127.0.0.1:4200/prototype/docs/desktop-20260521d.html?layout=new)
