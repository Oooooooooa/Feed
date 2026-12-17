(() => {
  const widget = document.querySelector('.home-accounts');
  const dashboard = document.querySelector('.home-dashboard');
  const header = widget?.querySelector('.home-card__header');
  const settings = document.querySelector('.prototype-settings');
  if (!header || !settings) return;

  const storageKey = 'prototype.account-appearance.v3';
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) saved = {};
  } catch { saved = {}; }
  let ui = saved.ui === 'tui' ? 'tui' : 'custom';
  let widgetUi = saved.widgetUi === 'future' ? 'future' : 'tui';
  let balance = saved.balance !== false;
  let topBalance = saved.topBalance === true;
  let bbdPosition = saved.bbdPosition === 'top' ? 'top' : 'bottom';
  let homeSearch = saved.homeSearch !== false;
  let preapproved = saved.preapproved !== false;
  let hasPage = saved.hasPage !== false;
  const app = document.querySelector('.desktop-app');
  const rows = [...widget.querySelectorAll('.home-account[data-product-page]')];
  const blockedAccount = rows.find(row => row.dataset.productPage === 'account-reserve');
  if (blockedAccount) {
    blockedAccount.dataset.accountBlocked = 'true';
    const lock = document.createElement('span');
    lock.className = 'home-account-lock';
    lock.setAttribute('role', 'img');
    lock.setAttribute('aria-label', 'Счёт заблокирован');
    const lockIcon = document.createElement('img');
    lockIcon.src = './assets/account/blocked-lock-exact.svg';
    lockIcon.alt = '';
    lock.append(lockIcon);
    blockedAccount.querySelector('.home-account__avatar').append(lock);
    const tag = document.createElement('span');
    tag.className = 'home-account-blocked-tag';
    tag.textContent = 'Заблокировано 780,45 ₽';
    blockedAccount.querySelector('.home-account__copy').append(tag);
  }
  const title = header.querySelector('h2');
  const originalTitle = title.textContent;
  const add = header.querySelector('.home-link');
  const all = widget.querySelector('.home-all-accounts');

  const summary = document.createElement('div');
  summary.className = 'accounts-header-balance';
  summary.hidden = true;
  summary.innerHTML = '<strong class="accounts-header-balance__amount"></strong><span class="accounts-header-balance__currencies"></span><span class="accounts-header-balance__updated"></span>';
  header.after(summary);

  const viewAll = document.createElement('button');
  viewAll.type = 'button';
  viewAll.className = 'home-link accounts-header-all';
  viewAll.hidden = true;
  viewAll.addEventListener('click', () => {
    if (hasPage) app.dispatchEvent(new CustomEvent('prototype-navigate', { detail: { page: 'accounts' } }));
    else all.click();
  });
  header.append(viewAll);
  const openAccountsPage = () => app.dispatchEvent(new CustomEvent('prototype-navigate', { detail: { page: 'accounts' } }));
  [header, summary].forEach(surface => {
    surface.addEventListener('click', event => {
      if (hasPage && !event.target.closest('button, a')) openAccountsPage();
    });
    surface.addEventListener('keydown', event => {
      if (hasPage && event.target === surface && ['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        openAccountsPage();
      }
    });
  });

  // Keep the original TUI cards and use a single accessory for Custom.
  rows.forEach(row => {
    const cards = row.querySelectorAll('.home-account-cards .home-bank-card');
    if (!cards.length) return;
    const thumbnail = document.createElement('span');
    thumbnail.className = 'account-tui-cards';
    thumbnail.setAttribute('aria-label', `${cards.length} карты`);
    thumbnail.innerHTML = '<img src="./assets/account/tui-card-thumbnail.png" width="48" height="32" alt=""><span></span>';
    thumbnail.lastElementChild.textContent = `${cards.length} карты`;
    row.append(thumbnail);
  });

  function createSetting(label, attribute, options, selected) {
    const group = document.createElement('div');
    group.className = 'prototype-mode-switch';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    group.dataset.settingLabel = label;
    options.forEach(([value, text]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'prototype-mode-pill';
      button.dataset[attribute] = value;
      button.textContent = text;
      button.addEventListener('click', () => {
        if (attribute === 'accountUi') ui = value;
        else if (attribute === 'widgetUi') widgetUi = value;
        else if (attribute === 'topBalance') topBalance = value === 'on';
        else if (attribute === 'bbdPosition') bbdPosition = value;
        else if (attribute === 'homeSearch') homeSearch = value === 'on';
        else if (attribute === 'accountPreapproved') preapproved = value === 'on';
        else balance = value === 'on';
        sync();
        save();
      });
      group.append(button);
    });
    selected.after(group);
    return group;
  }
  const size = settings.querySelector('[data-account-size]').closest('.prototype-mode-switch');
  const uiSetting = createSetting('UI счёта', 'accountUi', [['tui', 'TUI'], ['custom', 'Custom']], size);
  const widgetUiSetting = createSetting('UI', 'widgetUi', [['future', 'Future'], ['tui', 'TUI']], uiSetting);
  const topBalanceSetting = createSetting('Общий баланс', 'topBalance', [['on', 'Вкл'], ['off', 'Выкл']], widgetUiSetting);
  const bbdSetting = createSetting('ББД', 'bbdPosition', [['top', 'Сверху'], ['bottom', 'Снизу']], topBalanceSetting);
  const searchSetting = createSetting('Поиск', 'homeSearch', [['on', 'Вкл'], ['off', 'Выкл']], bbdSetting);
  const balanceSetting = createSetting('Баланс в карточке', 'accountsBalance', [['on', 'Вкл'], ['off', 'Выкл']], searchSetting);
  const preapprovedSetting = createSetting('Предодоб', 'accountPreapproved', [['on', 'Вкл'], ['off', 'Выкл']], balanceSetting);
  const pageButtons = [...settings.querySelectorAll('button[data-accounts-page]')];
  pageButtons.forEach(button => button.addEventListener('click', () => {
    hasPage = button.dataset.accountsPage === 'on';
    sync();
    save();
    if (!hasPage && app.dataset.currentPage === 'accounts') app.dispatchEvent(new CustomEvent('prototype-navigate', { detail: { page: 'home' } }));
  }));

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({ ui, widgetUi, balance, topBalance, bbdPosition, homeSearch, hasPage, preapproved })); } catch { /* Optional persistence. */ }
  }

  const page = document.createElement('section');
  page.className = 'accounts-dashboard';
  page.setAttribute('aria-label', 'Все расчётные счета');
  page.hidden = true;
  page.innerHTML = '<div class="accounts-page-list"></div><button type="button" class="accounts-page-hidden-toggle" aria-expanded="false"></button><div class="accounts-page-list accounts-page-hidden-list" hidden></div>';
  dashboard.after(page);
  const approvedRow = dashboard.querySelector('.new-credit-accounts .new-credit-account');
  const approvedCard = document.createElement('article');
  approvedCard.className = 'home-card home-preapproved';
  approvedCard.setAttribute('aria-label', 'Предодобренный кредит');
  const approvedButton = approvedRow.cloneNode(true);
  approvedButton.addEventListener('click', () => approvedRow.click());
  approvedCard.append(approvedButton);
  widget.before(approvedCard);

  function syncPreapproved() {
    dashboard.dataset.preapproved = preapproved ? 'on' : 'off';
    const active = preapproved && dashboard.dataset.accountLayout === 'new';
    approvedRow.hidden = active;
    approvedCard.hidden = !active;
    widget.before(approvedCard);
  }
  let hiddenAccountsExpanded = false;
  const hiddenPageToggle = page.querySelector('.accounts-page-hidden-toggle');
  hiddenPageToggle.addEventListener('click', () => {
    hiddenAccountsExpanded = !hiddenAccountsExpanded;
    renderAccountsPage();
  });

  function renderAccountsPage() {
    const request = new CustomEvent('accounts-page-render', { cancelable: true, detail: { page, rows } });
    if (!document.dispatchEvent(request)) return;
    const actions = document.querySelector('.accounts-overview-actions');
    actions.replaceChildren();
    dashboard.querySelectorAll('.home-primary-actions > button').forEach(source => {
      const button = source.cloneNode(true);
      button.classList.remove('bbd-money-action--shine');
      button.addEventListener('click', () => source.click());
      actions.append(button);
    });
    const list = page.querySelector('.accounts-page-list');
    const hiddenList = page.querySelector('.accounts-page-hidden-list');
    list.replaceChildren();
    hiddenList.replaceChildren();
    const hiddenCount = rows.filter(row => row.dataset.accountConcealed === 'true').length;
    hiddenPageToggle.hidden = hiddenCount === 0;
    hiddenPageToggle.textContent = hiddenAccountsExpanded ? 'Скрыть скрытые счета' : `Скрытые счета · ${hiddenCount}`;
    hiddenPageToggle.setAttribute('aria-expanded', String(hiddenAccountsExpanded));
    hiddenList.hidden = !hiddenAccountsExpanded;
    rows.forEach(source => {
      const row = source.cloneNode(true);
      row.hidden = false;
      row.classList.remove('is-menu-open');
      const more = row.querySelector('.home-account-kebab');
      more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', event => {
        event.stopPropagation();
        app.dispatchEvent(new CustomEvent('account-options-open', { detail: { source, anchor: more } }));
      });
      more.addEventListener('keydown', event => {
        event.stopPropagation();
        if (event.key === 'ArrowDown') { event.preventDefault(); more.click(); }
      });
      row.addEventListener('click', () => source.click());
      row.addEventListener('keydown', event => {
        if (event.target === row && ['Enter', ' '].includes(event.key)) { event.preventDefault(); source.click(); }
      });
      row.querySelector('.home-account-number button')?.addEventListener('click', event => {
        event.stopPropagation();
        source.querySelector('.home-account-number button').click();
      });
      const card = document.createElement('article');
      card.className = 'home-card home-accounts accounts-page-card';
      card.dataset.accountUi = ui;
      card.dataset.accountSize = widget.dataset.accountSize;
      card.addEventListener('click', event => {
        if (event.target === card) source.click();
      });
      card.append(row);
      if (source.dataset.productPage === 'account-rub') {
        const overdraft = document.createElement('span');
        overdraft.className = 'accounts-page-overdraft';
        overdraft.textContent = 'Овердрафт';
        overdraft.addEventListener('click', () => source.click());
        card.append(overdraft);
      }
      (source.dataset.accountConcealed === 'true' ? hiddenList : list).append(card);
    });
  }
  document.addEventListener('account-visibility-change', () => {
    if (app.dataset.currentPage === 'accounts') renderAccountsPage();
  });
  app.addEventListener('account-rename', () => {
    if (app.dataset.currentPage === 'accounts') renderAccountsPage();
  });
  new MutationObserver(() => {
    syncPreapproved();
    if (app.dataset.currentPage === 'accounts') renderAccountsPage();
  }).observe(app, { attributes: true, attributeFilter: ['data-current-page'] });
  new MutationObserver(() => {
    page.querySelectorAll('.home-accounts').forEach(card => { card.dataset.accountSize = widget.dataset.accountSize; });
  }).observe(widget, { attributes: true, attributeFilter: ['data-account-size'] });

  function updateTotals() {
    const totals = { '₽': 0, '$': 0, '¥': 0 };
    rows.forEach(row => {
      const text = row.querySelector('.home-account__copy strong').textContent;
      const currency = text.match(/[₽$¥]/)?.[0] || '₽';
      const amount = Number(text.replace(/[^\d,.-]/g, '').replace(',', '.'));
      if (Number.isFinite(amount)) totals[currency] += Math.round(amount * 100);
    });
    const format = value => (value / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    summary.querySelector('strong').textContent = `${format(totals['₽'])} ₽`;
    document.querySelectorAll('[data-accounts-total]').forEach(element => { element.textContent = `${format(totals['₽'])} ₽`; });
    const currencies = summary.querySelector('.accounts-header-balance__currencies');
    currencies.textContent = ['$', '¥'].filter(symbol => totals[symbol] !== 0).map(symbol => `${format(totals[symbol])} ${symbol}`).join(' · ');
    currencies.hidden = !currencies.textContent;
    summary.querySelector('.accounts-header-balance__updated').textContent = `Баланс актуален на ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
  }

  function syncAllLabel() {
    const expanded = all.getAttribute('aria-expanded') === 'true';
    viewAll.textContent = hasPage ? `Все ${rows.length}` : expanded ? 'Свернуть' : `Все ${rows.length}`;
    if (hasPage) viewAll.removeAttribute('aria-expanded');
    else viewAll.setAttribute('aria-expanded', String(expanded));
  }

  function sync() {
    dashboard.dataset.topBalance = String(topBalance);
    app.dataset.homeSearch = String(homeSearch);
    searchSetting.querySelectorAll('button').forEach(button => {
      const active = button.dataset.homeSearch === (homeSearch ? 'on' : 'off');
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    dashboard.dataset.bbdPosition = bbdPosition;
    bbdSetting.querySelectorAll('button').forEach(button => {
      const active = button.dataset.bbdPosition === bbdPosition;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    topBalanceSetting.querySelectorAll('button').forEach(button => {
      const active = button.dataset.topBalance === (topBalance ? 'on' : 'off');
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const enabled = dashboard.dataset.accountLayout !== 'old';
    dashboard.dataset.widgetUi = enabled ? widgetUi : 'future';
    widgetUiSetting.hidden = !enabled;
    widgetUiSetting.style.display = enabled ? '' : 'none';
    widgetUiSetting.querySelectorAll('button').forEach(button => {
      const active = button.dataset.widgetUi === widgetUi;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    widget.dataset.accountUi = enabled ? ui : 'tui';
    widget.dataset.accountsPage = String(hasPage);
    if (hasPage && all.getAttribute('aria-expanded') === 'true') all.click();
    widget.dataset.accountsBalance = String(enabled && balance);
    summary.hidden = !(enabled && balance);
    viewAll.hidden = !hasPage;
    add.hidden = hasPage;
    [header, summary].forEach(surface => {
      if (hasPage) {
        surface.setAttribute('role', 'link');
        surface.setAttribute('tabindex', '0');
        surface.setAttribute('aria-label', 'Все счета');
      } else {
        surface.removeAttribute('role');
        surface.removeAttribute('tabindex');
        surface.removeAttribute('aria-label');
      }
    });
    title.textContent = enabled && balance ? 'На счетах' : originalTitle;
    pageButtons.forEach(button => {
      const active = (button.dataset.accountsPage === 'on') === hasPage;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    uiSetting.hidden = balanceSetting.hidden = preapprovedSetting.hidden = !enabled;
    [uiSetting, balanceSetting, preapprovedSetting].forEach(group => {
      group.style.display = enabled ? '' : 'none';
      group.querySelectorAll('button').forEach(button => {
        const active = button.dataset.accountUi ? button.dataset.accountUi === ui : button.dataset.accountPreapproved ? button.dataset.accountPreapproved === (preapproved ? 'on' : 'off') : button.dataset.accountsBalance === (balance ? 'on' : 'off');
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    });
    syncAllLabel();
    syncPreapproved();
    if (app.dataset.currentPage === 'accounts') renderAccountsPage();
  }

  new MutationObserver(syncAllLabel).observe(all, { attributes: true, attributeFilter: ['aria-expanded'] });
  const amounts = new MutationObserver(updateTotals);
  rows.forEach(row => amounts.observe(row.querySelector('.home-account__copy strong'), { subtree: true, childList: true, characterData: true }));
  document.addEventListener('account-layout-change', sync);
  updateTotals();
  sync();
})();
