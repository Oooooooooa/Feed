(() => {
  const dashboard = document.querySelector('.home-dashboard');
  const accounts = dashboard?.querySelector('.home-accounts');
  const settings = document.querySelector('.prototype-settings');
  if (!accounts || !settings) return;
  const key = 'prototype.future-widget-options.v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch { /* Optional persistence. */ }
  const state = { ui: saved.ui === 'custom' ? 'custom' : 'tui', widgetUi: saved.widgetUi === 'tui' ? 'tui' : 'future', balance: saved.balance !== false, preapproved: saved.preapproved === true, crossSell: saved.crossSell !== false };
  const crossSell = document.createElement('div');
  crossSell.className = 'future-savings-cross-sell';
  crossSell.innerHTML = '<button type="button" class="bento-card future-cross-sell-payroll"><span>Платить<br>зарплаты</span><img src="./assets/home/cross-sell-payroll.png" width="238" height="99" alt=""></button><button type="button" class="bento-card future-cross-sell-payments"><span>Принимать<br>оплату</span><img src="./assets/home/cross-sell-payments.png" width="153" height="134" alt=""></button>';
  crossSell.draggable = false;
  crossSell.addEventListener('dragstart', event => event.preventDefault());
  const currencyOffer = document.createElement('button');
  currencyOffer.type = 'button';
  currencyOffer.className = 'bento-card future-cross-sell-currency';
  currencyOffer.innerHTML = '<span>Переводить<br>валюту</span><img src="./assets/home/cross-sell-currency.png" width="94" height="89" alt="">';
  currencyOffer.addEventListener('click', () => document.querySelector('[data-page="payments"]').click());
  crossSell.append(currencyOffer);
  crossSell.querySelectorAll('img').forEach(image => { image.draggable = false; });
  crossSell.querySelectorAll('button').forEach(button => {
    const item = document.createElement('div');
    item.className = 'future-cross-sell-item';
    button.before(item);
    item.append(button);
  });
  const productGrid = dashboard.querySelector('.home-right-products');
  const crossSellSlot = document.createElement('div');
  crossSellSlot.className = 'future-cross-sell-slot';
  crossSellSlot.draggable = false;
  let placementFrame = 0;
  const measuredWidgets = new WeakSet();
  const schedulePlacement = () => {
    if (placementFrame) return;
    placementFrame = requestAnimationFrame(() => { placementFrame = 0; placeCrossSell(); });
  };
  const widgetSizes = new ResizeObserver(schedulePlacement);
  function placeCrossSell() {
    if (dashboard.hidden) return;
    const widgets = [...productGrid.querySelectorAll(':scope > [data-widget-id]')].filter(widget => {
      if (!measuredWidgets.has(widget)) { measuredWidgets.add(widget); widgetSizes.observe(widget); }
      return !widget.hidden && widget.offsetWidth > 0 && widget.offsetHeight > 0;
    });
    const layout = getComputedStyle(productGrid).display === 'contents' ? dashboard : productGrid;
    const columns = getComputedStyle(layout).gridTemplateColumns.split(/\s+/).filter(Boolean).length;
    const columnGap = parseFloat(getComputedStyle(layout).columnGap) || 24;
    const trackWidth = (layout.clientWidth - columnGap * (columns - 1)) / columns;
    const occupied = widgets.reduce((sum, widget) => sum + Math.max(1, Math.round((widget.offsetWidth + columnGap) / (trackWidth + columnGap))), 0);
    const beside = columns > 1 && occupied > 0 && occupied % columns !== 0;
    const compact = !beside;
    if (crossSell.classList.contains('future-savings-cross-sell--compact') !== compact) crossSell.classList.toggle('future-savings-cross-sell--compact', compact);
    if (crossSell.hidden === state.crossSell) crossSell.hidden = !state.crossSell;
    if (currencyOffer.parentElement.hidden === compact) currencyOffer.parentElement.hidden = !compact;
    if (beside) {
      if (crossSell.parentElement !== crossSellSlot) crossSellSlot.append(crossSell);
      if (productGrid.lastElementChild !== crossSellSlot) productGrid.append(crossSellSlot);
      if (crossSellSlot.hidden === state.crossSell) crossSellSlot.hidden = !state.crossSell;
      const height = `${widgets.at(-1).offsetHeight}px`;
      if (crossSell.style.getPropertyValue('--cross-sell-height') !== height) crossSell.style.setProperty('--cross-sell-height', height);
    } else {
      if (!crossSellSlot.hidden) crossSellSlot.hidden = true;
      if (productGrid.nextElementSibling !== crossSell) productGrid.after(crossSell);
    }
    for (const [name, width, height] of [['payroll', compact ? 175 : 238, compact ? 73 : 99], ['payments', compact ? 99 : 153, compact ? 87 : 134]]) {
      const image = crossSell.querySelector(`.future-cross-sell-${name} img`);
      const src = `./assets/home/cross-sell-${name}${compact ? '-compact' : ''}.png`;
      if (image.getAttribute('src') !== src) image.src = src;
      image.width = width;
      image.height = height;
    }
  }
  new MutationObserver(schedulePlacement).observe(dashboard, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  widgetSizes.observe(productGrid);
  widgetSizes.observe(dashboard);
  window.addEventListener('resize', schedulePlacement);
  crossSell.querySelector('.future-cross-sell-payroll').addEventListener('click', () => document.querySelector('[data-page="payroll"]').click());
  crossSell.querySelector('.future-cross-sell-payments').addEventListener('click', () => document.querySelector('[data-page="acceptance"]').click());
  const rows = [...accounts.querySelectorAll('.home-account[data-product-page]')];
  const external = dashboard.querySelector('.home-external-accounts');
  if (external) {
    const title = external.querySelector('h2');
    const header = document.createElement('header');
    header.className = 'home-card__header';
    title.before(header);
    header.append(title);
    external.querySelectorAll('.external-account p').forEach(description => {
      const [name, number] = description.textContent.split(' · ');
      description.textContent = name;
      if (number) {
        const suffix = document.createElement('span');
        suffix.textContent = ` · ${number}`;
        description.append(suffix);
      }
    });
  }
  rows.forEach(row => {
    const cards = row.querySelectorAll('.home-account-cards .home-bank-card');
    if (!cards.length) return;
    const thumbnail = document.createElement('span');
    thumbnail.className = 'future-account-thumbnail';
    thumbnail.innerHTML = '<img src="../assets/account/tui-card-thumbnail.png" width="48" height="32" alt=""><span></span>';
    thumbnail.lastElementChild.textContent = `${cards.length} карты`;
    row.append(thumbnail);
  });

  const total = document.createElement('section');
  total.className = 'future-total-balance';
  total.setAttribute('aria-label', 'Общий баланс');
  total.innerHTML = '<p>Денег всего</p><strong></strong>';
  const actions = document.querySelector('.home-quick-actions');
  actions.before(total);
  function updateTotal() {
    const cents = rows.reduce((sum, row) => {
      const amount = row.querySelector('.home-account__copy strong').textContent;
      if (!amount.includes('₽')) return sum;
      const value = Number(amount.replace(/[^\d,.-]/g, '').replace(',', '.'));
      return Number.isFinite(value) ? sum + Math.round(value * 100) : sum;
    }, 0);
    total.querySelector('strong').textContent = `${(cents / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽`;
  }
  const amounts = new MutationObserver(updateTotal);
  rows.forEach(row => amounts.observe(row.querySelector('.home-account__copy strong'), { childList: true, subtree: true, characterData: true }));
  updateTotal();

  const preapproved = document.createElement('article');
  preapproved.className = 'home-card future-preapproved';
  preapproved.innerHTML = '<button type="button" class="future-preapproved-offer"><img src="../assets/home/preapproved-coin.png" width="56" height="56" alt=""><span><strong>Одобрили 2 000 000 ₽</strong><small>На развитие вашего дела</small></span></button><button type="button" class="future-preapproved-close" aria-label="Скрыть предодоб"><img src="../assets/home/preapproved-close-icon.svg" width="24" height="24" alt=""></button>';
  accounts.closest('.home-card-hover-shell').before(preapproved);
  preapproved.querySelector('.future-preapproved-offer').addEventListener('click', () => dashboard.querySelector('.home-credit-summary').click());
  let dismissed = false;
  preapproved.querySelector('.future-preapproved-close').addEventListener('click', () => { dismissed = true; sync(); });

  const groups = [];
  function addSetting(label, property, options) {
    const group = document.createElement('div');
    group.className = 'prototype-mode-switch';
    group.dataset.settingLabel = label;
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    options.forEach(([value, text]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'prototype-mode-pill';
      button.dataset.futureWidgetOption = property;
      button.dataset.value = value;
      button.textContent = text;
      button.addEventListener('click', () => {
        state[property] = ['ui', 'widgetUi'].includes(property) ? value : value === 'on';
        if (property === 'preapproved') dismissed = false;
        sync();
        try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Optional persistence. */ }
      });
      group.append(button);
    });
    groups.push({ group, property });
    settings.append(group);
  }
  addSetting('UI счёта', 'ui', [['tui', 'TUI'], ['custom', 'Custom']]);
  addSetting('UI', 'widgetUi', [['future', 'Future'], ['tui', 'TUI']]);
  addSetting('Общий баланс', 'balance', [['on', 'Вкл'], ['off', 'Выкл']]);
  addSetting('Предодоб', 'preapproved', [['on', 'Вкл'], ['off', 'Выкл']]);
  addSetting('XS', 'crossSell', [['on', 'Вкл'], ['off', 'Выкл']]);
  function sync() {
    dashboard.dataset.widgetUi = state.widgetUi;
    accounts.dataset.accountUi = state.ui;
    if (external) external.dataset.accountUi = state.ui;
    total.hidden = !state.balance;
    preapproved.hidden = !state.preapproved || dismissed;
    placeCrossSell();
    groups.forEach(({ group, property }) => group.querySelectorAll('button').forEach(button => {
      const active = button.dataset.value === (['ui', 'widgetUi'].includes(property) ? state[property] : state[property] ? 'on' : 'off');
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }));
  }
  sync();
})();
