(() => {
  const dashboard = document.createElement('section');
  dashboard.className = 'account-dashboard';
  dashboard.hidden = true;
  dashboard.setAttribute('data-account-dashboard', '');
  dashboard.setAttribute('aria-label', 'Обзор счета');
  dashboard.innerHTML = `
    <article class="account-card account-card--operations" tuiCardLarge><header><h2>Операции</h2></header></article>
    <article class="account-card account-card--overdraft" tuiCardLarge><header><h2>Овердрафт</h2></header></article>
    <article class="account-card account-card--business" tuiCardLarge><header><h2>Бизнес-карты</h2></header></article>
    <article class="account-card account-card--settings" tuiCardLarge><header><h2>Настройки счета</h2></header></article>`;
  document.querySelector('[data-product-content]').after(dashboard);
})();
