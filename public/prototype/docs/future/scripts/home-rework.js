(() => {
  const dashboard = document.querySelector('[data-home-content]');
  const accounts = dashboard.querySelector('.home-accounts');
  const total = dashboard.querySelector('.home-total');
  const balance = total.querySelector('.home-balance');
  const heading = accounts.querySelector('.home-card__header');
  heading.querySelector('h2').textContent = 'На счетах';
  heading.querySelector('.home-link').hidden = true;
  // Preserve the balance/morph hook, but make it part of the accounts header.
  total.classList.remove('home-card');
  total.classList.add('home-account-summary');
  total.replaceChildren(balance);
  const caption = document.createElement('p');
  caption.className = 'home-account-summary__caption';
  caption.innerHTML = '<span>Всего на 07:23</span> 28 августа 2026 <img src="./assets/home/rework-help.svg" width="16" height="16" alt="" title="Баланс всех счетов без конвертации валют">';
  total.append(caption);
  heading.after(total);
  const growth = document.createElement('div');
  growth.className = 'home-account-growth';
  growth.innerHTML = '<strong>Стабильный рост</strong><span>Аналитика за месяц</span><img src="./assets/home/rework-growth.svg" alt="Рост баланса за месяц">';
  total.after(growth);

  const actions = document.createElement('div');
  actions.className = 'home-quick-actions';
  const labels = ['Оплатить', 'Выписка', 'Выставить счет', 'Реестр', 'Реквизиты'];
  const actionIcons = ['payment', 'statement', 'invoice', 'upload', 'details'];
  labels.forEach((label, index) => {
    const action = document.createElement('button');
    action.type = 'button';
    action.setAttribute('aria-label', label);
    action.innerHTML = `<img src="./assets/home/bbd-${actionIcons[index]}.svg" width="24" height="24" alt=""><span>${label}</span>`;
    action.addEventListener('click', () => {
      if (index === 3) accounts.querySelector('.home-link').click();
      else accounts.querySelector('[data-product-page]').click();
    });
    actions.append(action);
  });
  dashboard.before(actions);
  const syncActionShadow = () => actions.classList.toggle('is-scrolled', window.scrollY > 0);
  window.addEventListener('scroll', syncActionShadow, {passive: true});
  window.addEventListener('pageshow', syncActionShadow);
  syncActionShadow();

  const external = document.createElement('article');
  external.className = 'home-card home-external-accounts';
  external.innerHTML = `<h2>Счета в других банках</h2>
    <div class="external-account"><span class="external-bank"><img src="./assets/home/bank-sber-figma.svg" width="40" height="40" alt="Сбер"></span><div><strong>1 250 000 ₽</strong><p>Сбер · 4821</p></div></div>
    <div class="external-account"><span class="external-bank"><img src="./assets/home/bank-alfa-figma.png" width="40" height="40" alt="Альфа-Банк"></span><div><strong>780 000 ₽</strong><p>Альфа-Банк · 9034</p></div></div>
    <div class="external-account"><span class="external-bank"><img src="./assets/home/bank-vtb-figma.svg" width="40" height="40" alt="ВТБ"></span><div><strong>940 000 ₽</strong><p>ВТБ · 6172</p></div></div>`;
  accounts.after(external);

  const right = document.createElement('div');
  right.className = 'home-main-column';
  const products = document.createElement('div');
  products.className = 'home-right-products';
  products.append(dashboard.querySelector('.home-finance'), dashboard.querySelector('.home-investments'));
  const operations = dashboard.querySelector('.home-operations');
  operations.before(right);
  right.append(products, operations);
  const investment = products.querySelector('.home-investments');
  investment.querySelector('.home-balance').textContent = '14 582 731 ₽';
  investment.querySelector('.home-badge').outerHTML = '<div class="rework-investment-return"><span class="rework-positive-badge">+1 592 852 ₽</span><span>за все время</span></div>';
  investment.querySelector('.home-product-callout').innerHTML = '<span class="rework-product-date"><strong>3</strong><span>сен</span></span><span class="rework-product-details"><span class="rework-product-title"><strong>550 000 ₽</strong><span class="rework-positive-badge">+50 000 ₽</span></span><span class="rework-product-description">Закрытие депозита · 10%</span></span>';
  investment.querySelector('.home-product-callout').setAttribute('data-product-page', 'deposits');
  const finance = products.querySelector('.home-finance');
  finance.querySelector('h2').textContent = 'Кредиты';
  finance.querySelector('.home-credit-summary').setAttribute('aria-label', 'Перейти в финансирование');
  for (const [part, asset] of [['cash', 'cash'], ['ring', 'ring'], ['arc', 'arc']]) {
    finance.querySelector(`.home-credit-${part}`).src = `./assets/home/finance-${asset}-966.svg`;
  }
  const offer = products.querySelector('.home-credit-offer');
  offer.innerHTML = '<span class="rework-product-icon"><img src="./assets/home/finance-offer-966.svg" width="30" height="30" alt=""></span><span class="rework-product-details"><strong>1 500 000 ₽</strong><span class="rework-product-description">на развитие вашего дела</span></span>';

  // Keep the shadow outside the cards' smoothed clip paths.
  for (const card of [accounts, external, finance, investment]) {
    const shell = document.createElement('div');
    shell.className = 'home-card-hover-shell';
    card.before(shell);
    shell.append(card);
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'rework-search-button';
  button.setAttribute('aria-label', 'Открыть поиск');
  button.innerHTML = '<img src="./assets/product/search.svg" width="24" height="24" alt="">';
  document.querySelector('.app-topbar__profile').before(button);
  const dialog = document.createElement('dialog');
  dialog.className = 'rework-search-dialog';
  dialog.innerHTML = '<form method="dialog"><input type="search" placeholder="Найти" aria-label="Поиск по сайту"><button aria-label="Закрыть поиск">Закрыть</button></form>';
  document.body.append(dialog);
  button.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close();});
})();
