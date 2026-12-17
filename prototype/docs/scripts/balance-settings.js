(() => {
  const total = document.querySelector('.home-total');
  const balance = total?.querySelector('.home-balance');
  if (!balance) return;
  const trigger = document.createElement('div');
  trigger.className = 'home-total-balance-trigger';
  const title = total.querySelector('.home-card__header');
  const amountRow = total.querySelector('.home-total-currency-row');
  title.before(trigger);
  trigger.append(title, amountRow);

  const accounts = [...document.querySelectorAll('.home-accounts .home-account[data-product-page]')];
  const checkingAccounts = [...accounts];
  const storageKey = 'prototype.balance-accounts.v1';
  let selected = new Set(accounts.map(row => row.dataset.productPage));
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(stored)) selected = new Set(stored);
  } catch { /* Storage may be unavailable in a private browsing session. */ }

  // These demo savings accounts are optional and excluded on first use.
  [
    ['balance-savings-reserve', 'Финансовая подушка', '6240', '450 000,00 ₽'],
    ['balance-savings-tax', 'На налоги', '8307', '180 000,00 ₽'],
    ['balance-savings-growth', 'На развитие', '9152', '1 200 000,00 ₽'],
  ].forEach(([id, name, number, amount]) => {
    const account = document.createElement('div');
    account.dataset.productPage = id;
    account.innerHTML = '<span class="home-account__avatar"><img src="./assets/account/avatar-savings.svg" alt=""></span><div class="home-account__copy"><strong></strong><p></p></div>';
    account.querySelector('strong').textContent = amount;
    const description = account.querySelector('p');
    description.append(`Накопительный · ${name} `);
    const suffix = document.createElement('span');
    suffix.textContent = `· ${number}`;
    description.append(suffix);
    accounts.push(account);
    account.dataset.balanceGroup = 'savings';
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'balance-settings';
  dialog.setAttribute('aria-labelledby', 'balance-settings-title');
  dialog.setAttribute('aria-describedby', 'balance-settings-description');
  dialog.innerHTML = '<button class="balance-settings__close" type="button" aria-label="Закрыть"><span aria-hidden="true">×</span></button><header class="balance-settings__header"><h2 id="balance-settings-title">Общий баланс</h2><p id="balance-settings-description">В одном месте суммируем ваши деньги.<br>Выберите, какие счета учитывать.</p></header><section class="balance-settings__accounts" aria-labelledby="balance-settings-accounts-title"><h3 id="balance-settings-accounts-title">Какие счета учитываем</h3><div class="balance-settings__list"></div></section>';
  const accountSection = dialog.querySelector('.balance-settings__accounts');
  accountSection.removeAttribute('aria-labelledby');
  accountSection.setAttribute('aria-label', 'Счета общего баланса');
  accountSection.querySelector('h3').remove();
  document.body.append(dialog);
  const totalPreview = document.createElement('div');
  totalPreview.className = 'balance-settings__total';
  totalPreview.setAttribute('role', 'status');
  totalPreview.setAttribute('aria-live', 'polite');
  totalPreview.setAttribute('aria-atomic', 'true');
  totalPreview.innerHTML = '<strong class="balance-settings__amount"></strong><span class="balance-settings__other-currencies"></span>';
  dialog.querySelector('h2').after(totalPreview);
  const list = dialog.querySelector('.balance-settings__list');
  let closingTimer;
  let restoreFocus;

  const currencyOf = row => row.querySelector('.home-account__copy strong').textContent.match(/[₽$¥]/)?.[0] || '₽';
  const minorUnitsOf = row => Math.round(Number(row.querySelector('.home-account__copy strong').textContent.replace(/[^\d,.-]/g, '').replace(',', '.')) * 100);
  const format = (minorUnits, currency) => `${(minorUnits / 100).toLocaleString('ru-RU', {minimumFractionDigits: currency === '₽' ? 2 : 0, maximumFractionDigits: 2})} ${currency}`;

  function syncBalance() {
    // Keep currency totals separate: this prototype does not invent exchange rates.
    const sums = new Map([['₽', 0], ['$', 0], ['¥', 0]]);
    accounts.filter(row => selected.has(row.dataset.productPage)).forEach(row => {
      const currency = currencyOf(row);
      sums.set(currency, (sums.get(currency) || 0) + minorUnitsOf(row));
    });
    const checkingSums = new Map([['₽', 0], ['$', 0], ['¥', 0]]);
    checkingAccounts.filter(row => selected.has(row.dataset.productPage)).forEach(row => {
      const currency = currencyOf(row);
      checkingSums.set(currency, checkingSums.get(currency) + minorUnitsOf(row));
    });
    document.querySelectorAll('[data-accounts-total]').forEach(element => { element.textContent = format(checkingSums.get('₽'), '₽'); });
    document.dispatchEvent(new CustomEvent('balance-total-change', {
      detail: {rubles: format(sums.get('₽'), '₽'), yuan: format(sums.get('¥'), '¥'), dollars: format(sums.get('$'), '$')}
    }));
    const checkingOnly = dialog.dataset.accountScope === 'checking';
    const previewSums = checkingOnly ? checkingSums : sums;
    const activeCurrency = checkingOnly ? '₽' : balance.dataset.currency || '₽';
    totalPreview.querySelector('strong').textContent = format(previewSums.get(activeCurrency), activeCurrency);
    const currencyTags = totalPreview.querySelector('.balance-settings__other-currencies');
    currencyTags.replaceChildren();
    [...previewSums].filter(([currency, value]) => currency !== activeCurrency && value !== 0).forEach(([currency, value]) => {
      const tag = document.createElement('span');
      tag.className = 'balance-settings__currency-tag';
      tag.textContent = format(value, currency);
      tag.setAttribute('aria-label', `${currency === '$' ? 'Доллары' : currency === '¥' ? 'Юани' : 'Рубли'}: ${tag.textContent}`);
      currencyTags.append(tag);
    });
    balance.querySelectorAll('.home-balance__foreign').forEach(line => {
      const currency = line.textContent.match(/[$¥]/)?.[0];
      if (currency) line.textContent = format(sums.get(currency), currency);
    });
  }

  function renderAccounts() {
    list.replaceChildren();
    let group;
    let previousGroup;
    const visibleAccounts = dialog.dataset.accountScope === 'checking' ? checkingAccounts : accounts;
    visibleAccounts.forEach((account, index) => {
      const groupType = account.dataset.balanceGroup || 'checking';
      if (groupType !== previousGroup) {
        previousGroup = groupType;
        group = document.createElement('section');
        group.className = 'balance-settings__group';
        const heading = document.createElement('h3');
        heading.id = `balance-settings-group-${index}`;
        heading.className = 'balance-settings__group-title';
        heading.textContent = `${groupType === 'checking' ? 'Расчётные счета' : 'Накопления и инвестиции'} · ${visibleAccounts.filter(row => (row.dataset.balanceGroup || 'checking') === groupType).length}`;
        group.setAttribute('aria-labelledby', heading.id);
        group.append(heading);
        list.append(group);
      }
      const id = account.dataset.productPage;
      const row = document.createElement('label');
      row.className = 'balance-settings__row';
      row.dataset.accountId = id;
      const avatar = account.querySelector('.home-account__avatar').cloneNode(true);
      avatar.className = 'balance-settings__avatar';
      const copy = document.createElement('span');
      copy.className = 'balance-settings__copy';
      const amount = document.createElement('strong');
      amount.textContent = account.querySelector('.home-account__copy strong').textContent;
      const description = account.querySelector('.home-account__copy p').cloneNode(true);
      description.querySelectorAll('span').forEach(suffix => suffix.removeAttribute('class'));
      copy.append(amount, description);
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('role', 'switch');
      input.setAttribute('aria-label', `Учитывать: ${description.textContent}`);
      input.checked = selected.has(id);
      input.addEventListener('change', () => {
        if (input.checked) selected.add(id); else selected.delete(id);
        try { localStorage.setItem(storageKey, JSON.stringify([...selected])); } catch { /* Optional persistence. */ }
        syncBalance();
      });
      const toggle = document.createElement('span');
      toggle.className = 'balance-settings__switch';
      toggle.setAttribute('aria-hidden', 'true');
      row.append(avatar, copy, input, toggle);
      group.append(row);
    });
  }

  function close() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    closingTimer = setTimeout(() => {
      dialog.close();
      dialog.classList.remove('is-closing');
      restoreFocus?.focus({preventScroll: true});
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160);
  }
  function open() {
    clearTimeout(closingTimer);
    dialog.classList.remove('is-closing');
    restoreFocus = document.activeElement;
    dialog.dataset.accountScope = document.querySelector('.desktop-app').dataset.currentPage === 'accounts' ? 'checking' : 'all';
    renderAccounts();
    syncBalance();
    if (!dialog.open) {
      document.documentElement.classList.add('balance-settings-open');
      dialog.showModal();
    }
  }
  balance.setAttribute('role', 'button');
  balance.setAttribute('tabindex', '0');
  balance.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.target.closest('button, a, input, select, textarea')) return;
    open();
  });
  balance.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
  });
  dialog.querySelector('.balance-settings__close').addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('balance-settings-open');
  });
  let outsideDown = false;
  const outside = event => {
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
  };
  dialog.addEventListener('pointerdown', event => { outsideDown = outside(event); });
  dialog.addEventListener('click', event => { if (outsideDown && outside(event)) close(); outsideDown = false; });
  syncBalance();
})();
