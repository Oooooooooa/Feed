(() => {
  const dashboard = document.querySelector('.home-dashboard');
  const products = dashboard.querySelector('.home-products');
  const total = dashboard.querySelector('.home-total');
  total.classList.remove('home-card');
  dashboard.prepend(total);
  const balance = total.querySelector('.home-balance');
  let rubleAmount = balance.firstElementChild.textContent;
  let yuanAmount = '2 101 998 ¥';
  let dollarAmount = '1 749 $';
  const balanceRow = document.createElement('div');
  balanceRow.className = 'home-total-currency-row';
  balance.before(balanceRow);
  balanceRow.append(balance);
  const currencyButton = document.createElement('button');
  currencyButton.type = 'button';
  currencyButton.className = 'home-total-currency-toggle';
  currencyButton.innerHTML = '<img src="./assets/account/avatar-yen-secondary.svg?v=3" width="24" height="24" alt="">';
  currencyButton.setAttribute('aria-label', 'Показать баланс в юанях');
  balanceRow.append(currencyButton);
  const currencies = [
    {symbol: '₽', icon: 'rub', label: 'рублях'},
    {symbol: '¥', icon: 'yen', label: 'юанях'},
    {symbol: '$', icon: 'usd', label: 'долларах'},
  ];
  let currencyIndex = 0;
  function syncTotalCurrency() {
    const amount = [rubleAmount, yuanAmount, dollarAmount][currencyIndex];
    const next = currencies[(currencyIndex + 1) % currencies.length];
    balance.firstElementChild.textContent = amount;
    balance.dataset.currency = currencies[currencyIndex].symbol;
    currencyButton.querySelector('img').src = `./assets/account/avatar-${next.icon}-secondary.svg?v=3`;
    currencyButton.setAttribute('aria-label', `Показать баланс в ${next.label}`);
    balance.setAttribute('aria-label', `Общий баланс: ${amount}. Настроить счета`);
  }
  document.addEventListener('balance-total-change', event => {
    rubleAmount = event.detail.rubles;
    yuanAmount = event.detail.yuan;
    dollarAmount = event.detail.dollars;
    syncTotalCurrency();
  });
  currencyButton.addEventListener('click', () => {
    currencyIndex = (currencyIndex + 1) % currencies.length;
    syncTotalCurrency();
  });
  const actions = document.createElement('nav');
  actions.className = 'home-primary-actions';
  actions.setAttribute('aria-label', 'Быстрые действия');
  function renderActions(layout) {
    actions.replaceChildren();
    const future = layout === 'new';
    const labels = future ? ['Оплатить', 'Выписка', 'Выставить счет', 'Реестр', 'Реквизиты', 'Пополнить'] : ['Пополнить', 'Выставить счет', 'Оплатить', 'Реквизиты', 'Еще'];
    const icons = ['payment', 'statement', 'invoice', 'upload', 'details'];
    labels.forEach((label, index) => {
    const action = document.createElement('button');
    action.type = 'button';
    action.setAttribute('aria-label', label);
    action.innerHTML = future
      ? `<img src="${index === 5 ? './assets/home/rework-action-0.svg' : `./assets/home/bbd-${icons[index]}.svg`}" width="24" height="24" alt=""><span>${label}</span>`
      : `<img src="./assets/home/rework-action-${index}.svg" width="24" height="24" alt="">${index < 4 ? `<span>${label}</span>` : ''}`;
    action.addEventListener('click', () => {
      if (index === (future ? 3 : 4)) dashboard.querySelector('.home-accounts .home-link').click();
      else dashboard.querySelector('.home-account[data-product-page]').click();
    });
    actions.append(action);
    });
  }
  total.append(actions);
  const searchSlot = document.querySelector('.app-topbar__search');
  const homeSearch = document.createElement('div');
  homeSearch.className = 'home-corner-search';
  homeSearch.innerHTML = '<button type="button" class="product-header__round home-corner-search__button" aria-label="Открыть поиск" aria-expanded="false" aria-controls="home-search-panel"><span class="product-header__search-icon" aria-hidden="true"></span></button><form id="home-search-panel" class="product-search-panel" role="search" hidden><input type="search" aria-label="Поиск по сайту" placeholder="Найти"><button type="button">Закрыть</button></form>';
  searchSlot.append(homeSearch);
  const searchButton = homeSearch.querySelector('.home-corner-search__button');
  const searchPanel = homeSearch.querySelector('form');
  function closeHomeSearch() {
    searchPanel.hidden = true;
    searchButton.setAttribute('aria-expanded', 'false');
  }
  searchButton.addEventListener('click', () => {
    if (dashboard.dataset.accountLayout === 'new') return;
    searchPanel.hidden = !searchPanel.hidden;
    searchButton.setAttribute('aria-expanded', String(!searchPanel.hidden));
    if (!searchPanel.hidden) searchPanel.querySelector('input').focus();
  });
  searchPanel.querySelector('button').addEventListener('click', () => { closeHomeSearch(); searchButton.focus(); });
  searchPanel.addEventListener('submit', event => event.preventDefault());
  homeSearch.addEventListener('keydown', event => {
    if (event.key === 'Escape') { closeHomeSearch(); searchButton.focus(); }
  });
  document.addEventListener('pointerdown', event => {
    if (!homeSearch.contains(event.target)) closeHomeSearch();
  });
  new MutationObserver(() => { if (dashboard.hidden) closeHomeSearch(); }).observe(dashboard, {attributes: true, attributeFilter: ['hidden']});
  const finance = dashboard.querySelector('.home-credit-summary');
  const investments = dashboard.querySelector('.home-investments');
  const definitions = [
    {amount: finance.querySelector('.home-credit-amount').textContent, name: 'Кредитный счет', detail: finance.querySelector('.home-credit-limit').textContent, icon: './assets/home/finance-cash.svg', open: () => finance.click()},
    {amount: investments.querySelector('.home-balance').textContent, name: 'Накопительный счет', detail: investments.querySelector('.home-badge').textContent, icon: './assets/account/avatar-rub.svg', open: () => document.querySelector('[data-page="deposits"]')?.click()},
  ];
  definitions.forEach(({amount, name, detail, icon, open}) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'home-single-product';
    card.innerHTML = '<span class="home-single-product__avatar"><img width="24" height="24" alt=""></span><span class="home-single-product__copy"><strong></strong><small></small><small></small></span>';
    card.querySelector('img').src = icon;
    card.querySelector('strong').textContent = amount;
    const descriptions = card.querySelectorAll('small');
    descriptions[0].textContent = name;
    descriptions[1].textContent = detail;
    card.addEventListener('click', open);
    dashboard.querySelector('.home-hidden-accounts').before(card);
  });
  // Keep the original product data intact for Old and navigation handlers.
  const creditList = document.createElement('article');
  creditList.className = 'home-card new-credit-accounts new-only-widget';
  creditList.innerHTML = '<header class="home-card__header"><h2>Кредиты</h2><button class="home-link" type="button">Все 4</button></header>';
  const openAllCredits = () => document.querySelector('.desktop-app').dispatchEvent(new CustomEvent('prototype-navigate', { detail: { page: 'credits' } }));
  const creditHeader = creditList.querySelector('.home-card__header');
  creditHeader.style.cursor = 'pointer';
  creditHeader.tabIndex = 0;
  creditHeader.setAttribute('role', 'link');
  creditHeader.setAttribute('aria-label', 'Все кредиты');
  creditHeader.addEventListener('click', openAllCredits);
  creditHeader.addEventListener('keydown', event => {
    if (event.target === creditHeader && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      openAllCredits();
    }
  });
  [
    ['Одобрили 2 000 000 ₽', 'На развитие вашего дела', ''],
    ['−350 000,00 ₽', 'Оборотный кредит', ''],
    ['−1 200 000,00 ₽', 'Инвестиционный кредит', ''],
    ['−780 000,00 ₽', 'Кредитная линия', ''],
  ].forEach(([amount, name, description], index) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'new-credit-account';
    const approved = index === 0;
    row.innerHTML = `<span class="new-credit-avatar ${approved ? 'new-credit-avatar--approved' : 'new-credit-avatar--account'}">${approved ? '<img src="./assets/home/preapproved-coin.png" width="56" height="56" alt="">' : '<img src="./assets/home/finance-cash.svg" width="24" height="24" alt="">'}</span><span class="new-credit-copy"><strong>${amount}</strong><span>${name}</span>${description ? `<small>${description}</small>` : ''}</span>`;
    row.addEventListener('click', () => finance.click());
    creditList.append(row);
  });
  finance.closest('.home-finance').after(creditList);
  const futureCredit = finance.closest('.home-finance').cloneNode(true);
  futureCredit.classList.remove('home-finance');
  futureCredit.classList.add('new-future-credit');
  for (const [part, asset] of [['cash', 'cash'], ['ring', 'ring'], ['arc', 'arc']]) {
    futureCredit.querySelector(`.home-credit-${part}`).src = `./future/assets/home/finance-${asset}-966.svg`;
  }
  futureCredit.querySelector('.home-credit-offer').innerHTML = '<span class="new-credit-offer-icon"><img src="./future/assets/home/finance-offer-966.svg" width="30" height="30" alt=""></span><span class="new-credit-offer-copy"><strong>1 500 000 ₽</strong><span>на развитие вашего дела</span></span>';
  futureCredit.querySelectorAll('button').forEach(button => {
    button.removeAttribute('data-product-page');
    button.addEventListener('click', () => finance.click());
  });
  const allCredits = document.createElement('button');
  allCredits.type = 'button';
  allCredits.className = 'home-link new-credit-view-all';
  allCredits.textContent = 'Все 4';
  allCredits.addEventListener('click', openAllCredits);
  futureCredit.append(allCredits);
  creditList.after(futureCredit);
  const compactCredit = document.createElement('article');
  compactCredit.className = 'home-card new-credit-compact';
  compactCredit.innerHTML = '<header class="home-card__header"><h2>Кредиты и гарантии</h2><button class="home-link" type="button">Все</button></header><div class="new-credit-compact__balance"><strong>30 млн ₽</strong><span>Одобрили для ваших целей</span></div><div class="new-credit-compact__actions"><button type="button"><span>Взять деньги</span><span class="new-credit-compact__icon" aria-hidden="true"><img src="./assets/credits/widget-plus-blue.svg" width="14" height="14" alt=""></span></button><button type="button"><span>У вас 2 платежа и 2 заявки</span><span class="new-credit-compact__icon" aria-hidden="true"><img src="./assets/credits/widget-arrow-primary.svg" width="14" height="14" alt=""></span></button></div>';
  compactCredit.querySelector('header').addEventListener('click', openAllCredits);
  compactCredit.querySelectorAll('.new-credit-compact__actions button').forEach(button => button.addEventListener('click', openAllCredits));
  futureCredit.after(compactCredit);
  const creditSetting = document.createElement('div');
  creditSetting.className = 'prototype-mode-switch';
  creditSetting.setAttribute('role', 'group');
  creditSetting.setAttribute('aria-label', 'Кредиты');
  creditSetting.innerHTML = '<span class="prototype-iteration-label">Кредиты:</span><button class="prototype-mode-pill is-active" type="button" data-credit-layout="old" aria-pressed="true">old</button><button class="prototype-mode-pill" type="button" data-credit-layout="new" aria-pressed="false">new</button>';
  document.querySelector('[data-account-layout]').closest('.prototype-mode-switch').after(creditSetting);
  dashboard.dataset.creditLayout = 'old';
  creditSetting.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    dashboard.dataset.creditLayout = button.dataset.creditLayout;
    creditSetting.querySelectorAll('button').forEach(option => {
      const active = option === button;
      option.classList.toggle('is-active', active);
      option.setAttribute('aria-pressed', String(active));
    });
    document.dispatchEvent(new CustomEvent('account-layout-change'));
  }));
  const savings = document.createElement('article');
  savings.className = 'home-card new-savings new-only-widget';
  savings.innerHTML = '<div class="new-savings-heading"><h2>Накопления и инвестиции</h2><p>11 500 000 ₽</p><div class="new-savings-return">Без учета валюты</div></div><button type="button" class="new-savings-callout"><span class="new-savings-date"><strong>3</strong><span>сен</span></span><span class="new-savings-details"><span class="new-savings-title"><strong>550 304,34 ₽</strong><span class="new-positive-badge">+50 304,34 ₽ · 12%</span></span><span class="new-savings-description">Закрытие депозита</span></span></button>';
  const openSavings = () => document.querySelector('.desktop-app').dispatchEvent(new CustomEvent('prototype-navigate', { detail: { page: 'deposits' } }));
  savings.addEventListener('click', openSavings);
  const savingsHeading = savings.querySelector('.new-savings-heading');
  savingsHeading.tabIndex = 0;
  savingsHeading.setAttribute('role', 'link');
  savingsHeading.setAttribute('aria-label', 'Открыть накопления и инвестиции');
  savingsHeading.addEventListener('keydown', event => {
    if (['Enter', ' '].includes(event.key)) { event.preventDefault(); openSavings(); }
  });
  const banner = document.createElement('aside');
  banner.className = 'new-credit-banner new-only-widget';
  banner.innerHTML = '<div class="new-credit-banner__copy"><strong>Персональный<br>счетовод</strong><p>Посчитает деньги</p></div><img class="new-credit-banner__image" src="./assets/home/personal-accountant.png" width="192" height="145" loading="lazy" decoding="async" alt=""><button class="new-credit-banner__close" type="button" aria-label="Скрыть баннер"><img src="./assets/home/personal-accountant-close.svg" width="24" height="24" alt=""></button>';
  investments.before(banner);
  function rainConfetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'home-confetti';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10000';
    const context = canvas.getContext('2d');
    if (!context) return;
    document.body.append(canvas);
    const colors = ['#ffdd2d', '#428bf9', '#ff7a91', '#2ea866', '#ffb74c'];
    const particles = Array.from({length: 180}, () => ({
      x: Math.random(), y: -20 - Math.random() * innerHeight * .55,
      speed: 280 + Math.random() * 280, drift: (Math.random() - .5) * 100,
      rotation: Math.random() * Math.PI, spin: (Math.random() - .5) * 8,
      size: 5 + Math.random() * 5, color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const start = performance.now();
    let previous = start;
    function draw(now) {
      if (now - start >= 3200 || document.hidden) { canvas.remove(); return; }
      const dt = Math.min((now - previous) / 1000, .05);
      previous = now;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = innerWidth;
      const height = innerHeight;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.globalAlpha = Math.min(1, (3200 - (now - start)) / 500);
      particles.forEach(particle => {
        particle.y += particle.speed * dt;
        particle.rotation += particle.spin * dt;
        particle.x += particle.drift * dt / width;
        context.save();
        context.translate(particle.x * width, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;
        context.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2);
        context.restore();
      });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  document.addEventListener('prototype-confetti', rainConfetti);
  banner.querySelector('button').addEventListener('click', () => {
    banner.hidden = true;
    rainConfetti();
    document.dispatchEvent(new CustomEvent('account-layout-change'));
  });
  investments.after(savings);
  const buttons = [...document.querySelectorAll('button[data-account-layout]')];
  const brandImages = [...document.querySelectorAll('.brand-pill__logo')];
  const originalBrandSources = brandImages.map(image => image.getAttribute('src'));
  function setLayout(value) {
    if (value === 'kulich') {
      const url = new URL('./kulich.html?layout=kulich', location.href);
      const variant = document.querySelector('.home-operations')?.dataset.operationsFeedVariant;
      if (variant) url.searchParams.set('feed', variant === 'current' ? 'variant-1' : 'variant-2');
      location.assign(url);
      return;
    }
    if (value === 'future') {
      location.assign('./future/desktop-20260521d.html?layout=future');
      return;
    }
    const url = new URL(location.href);
    if (value !== 'new' && url.searchParams.get('from') === 'kulich') {
      url.searchParams.delete('from');
      url.searchParams.delete('page');
    }
    url.searchParams.set('layout', value);
    history.replaceState(null, '', url);
    dashboard.dataset.accountLayout = value;
    if (value !== 'new') { currencyIndex = 0; syncTotalCurrency(); }
    if (value === 'new') total.after(actions);
    else total.append(actions);
    closeHomeSearch();
    searchButton.setAttribute('aria-label', value === 'new' ? 'Настроить главную' : 'Открыть поиск');
    searchButton.innerHTML = value === 'new'
      ? '<img src="./future/assets/home/customize-roller.svg" width="24" height="24" alt="">'
      : '<span class="product-header__search-icon" aria-hidden="true"></span>';
    renderActions(value);
    brandImages.forEach((image, index) => {
      image.src = value === 'new'
        ? `./assets/topbar/studio-brand${image.classList.contains('brand-pill__logo--mark') ? '-mark' : ''}.svg`
        : originalBrandSources[index];
    });
    creditSetting.hidden = value !== 'new';
    creditSetting.style.display = value === 'new' ? '' : 'none';
    buttons.forEach(button => {
      const active = button.dataset.accountLayout === value;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.dispatchEvent(new CustomEvent('account-layout-change'));
  }
  buttons.forEach(button => button.addEventListener('click', () => setLayout(button.dataset.accountLayout)));
  setLayout(new URLSearchParams(location.search).get('layout') === 'old' ? 'old' : 'new');
})();
