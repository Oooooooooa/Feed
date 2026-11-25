(() => {
  const widget = document.querySelector('.home-accounts');
  if (!widget) return;
  widget.dataset.accountSize = 'ml';
  const sizeButtons = [...document.querySelectorAll('[data-account-size]')].filter(element => element.tagName === 'BUTTON');
  sizeButtons.forEach(button => button.addEventListener('click', () => {
    widget.dataset.accountSize = button.dataset.accountSize;
    sizeButtons.forEach(option => {
      const selected = option === button;
      option.classList.toggle('is-active', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
  }));
  const menu = document.createElement('div');
  menu.className = 'account-menu';
  menu.id = 'account-options';
  menu.setAttribute('popover', 'auto');
  menu.setAttribute('role', 'menu');
  const options = [['rename', 'Переименовать', 'menu-pencil-exact'], ['details', 'Реквизиты', 'menu-doc-exact'], ['hide', 'Скрыть', 'menu-hide-exact'], ['access', 'Настроить доступ к счету', 'menu-lock-exact']];
  options.forEach(([action, label, icon]) => {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.action = action; button.setAttribute('role', 'menuitem');
    button.innerHTML = `<img src="./assets/account/${icon}.svg" alt=""><span></span>`;
    button.querySelector('span').textContent = label;
    menu.append(button);
  });
  document.body.append(menu);
  const dialog = document.createElement('dialog');
  dialog.className = 'account-options-dialog';
  dialog.innerHTML = '<form method="dialog"><h2 id="account-options-title"></h2><div class="account-options-body"></div><footer><button value="cancel" formnovalidate>Закрыть</button><button value="save" hidden>Сохранить</button></footer></form>';
  dialog.setAttribute('aria-labelledby', 'account-options-title');
  document.body.append(dialog);
  widget.querySelector('.home-link').addEventListener('click', () => {
    dialog.dataset.action = 'add';
    dialog.querySelector('h2').textContent = 'Добавить счет';
    dialog.querySelector('.account-options-body').textContent = 'В прототипе используются 10 демонстрационных счетов. Открытие нового счета не подключено.';
    dialog.querySelector('[value="save"]').hidden = true;
    dialog.showModal();
  });
  let active = null;
  let trigger = null;
  const rows = [...widget.querySelectorAll('.home-account')];
  const allButton = widget.querySelector('.home-all-accounts');
  const hiddenToggle = document.createElement('button');
  hiddenToggle.type = 'button';
  hiddenToggle.className = 'home-hidden-accounts';
  hiddenToggle.setAttribute('aria-expanded', 'false');
  allButton.before(hiddenToggle);
  let expanded = false;
  let showHidden = false;
  const concealed = new Set(rows.filter(row => row.dataset.productPage === 'account-savings'));
  const orderKey = 'prototype.account-order.v2';
  try {
    const saved = JSON.parse(localStorage.getItem(orderKey));
    if (saved && Array.isArray(saved.order) && Array.isArray(saved.home) && Array.isArray(saved.hidden)) {
      const original = [...rows];
      const sorted = saved.order.map(id => original.find(row => row.dataset.productPage === id)).filter(Boolean);
      rows.splice(0, rows.length, ...new Set([...sorted, ...original]));
      concealed.clear();
      rows.filter(row => saved.hidden.includes(row.dataset.productPage)).forEach(row => concealed.add(row));
    }
  } catch { /* Use the initial order when storage is unavailable. */ }
  // Each page load starts with five accounts; subsequent edits keep their slots.
  let homeRows = new Set(rows.filter(row => !concealed.has(row)).slice(0, 5));
  const saveOrder = () => {
    try { localStorage.setItem(orderKey, JSON.stringify({ order: rows.map(row => row.dataset.productPage), home: [...homeRows].map(row => row.dataset.productPage), hidden: [...concealed].map(row => row.dataset.productPage) })); } catch { /* Optional persistence. */ }
  };
  concealed.forEach(row => hiddenToggle.after(row));
  const syncRows = () => {
    const ungrouped = document.querySelector('.home-dashboard').dataset.accountLayout === 'old';
    rows.forEach(row => {
      row.dataset.accountConcealed = String(concealed.has(row));
      row.dataset.accountHome = String(homeRows.has(row) && !concealed.has(row));
      row.hidden = concealed.has(row) ? !((expanded || ungrouped) && showHidden) : !ungrouped && !expanded && !homeRows.has(row);
    });
    rows.filter(row => !concealed.has(row)).forEach(row => hiddenToggle.before(row));
    rows.filter(row => concealed.has(row)).forEach(row => allButton.before(row));
    hiddenToggle.hidden = (!expanded && !ungrouped) || !concealed.size;
    hiddenToggle.innerHTML = `<img src="./assets/account/${showHidden ? 'eye-off-exact' : 'eye-exact'}.svg" alt=""><span>${showHidden ? 'Скрыть' : concealed.size === 1 ? 'Скрытый счет' : `Скрытые счета · ${concealed.size}`}</span>`;
    hiddenToggle.setAttribute('aria-expanded', String(showHidden));
    allButton.setAttribute('aria-expanded', String(expanded));
    allButton.textContent = expanded ? 'Свернуть' : `Все ${rows.length}`;
    document.dispatchEvent(new CustomEvent('account-visibility-change'));
  };
  hiddenToggle.addEventListener('click', () => {showHidden = !showHidden;syncRows();});
  document.addEventListener('account-layout-change', syncRows);
  rows.forEach(row => {
    const copy = row.querySelector('.home-account__copy');
    const name = copy.querySelector('p');
    const suffix = name.querySelector('span');
    const lastDigits = suffix?.textContent.replace(/\D/g, '') || '0000';
    suffix?.remove();
    const maskedNumber = document.createElement('span');
    maskedNumber.className = 'home-account-masked-number';
    maskedNumber.textContent = ` · ${lastDigits}`;
    name.append(maskedNumber);
    const number = document.createElement('div');
    number.className = 'home-account-number';
    const fullNumber = `40702.810.4.1000206${lastDigits}`;
    number.innerHTML = '<span></span><button type="button" aria-label="Скопировать номер счета"><img src="./assets/account/copy.svg" alt=""></button>';
    number.firstChild.textContent = fullNumber;
    number.querySelector('button').addEventListener('keydown', event => event.stopPropagation());
    number.querySelector('button').addEventListener('click', async event => {
      event.stopPropagation();
      try {await navigator.clipboard.writeText(fullNumber.replace(/\./g, ''));number.querySelector('button').setAttribute('aria-label', 'Номер скопирован');}
      catch {number.querySelector('button').setAttribute('aria-label', 'Не удалось скопировать номер');}
    });
    name.after(number);
    const amountLine = document.createElement('div');
    amountLine.className = 'home-account-amount';
    copy.prepend(amountLine);
    amountLine.append(copy.querySelector('strong'));
    const badge = copy.querySelector('.home-badge');
    if (badge) {
      badge.innerHTML = '<img src="./assets/account/badge-lifebuoy.svg" alt=""><span>750 000 ₽</span>';
      amountLine.append(badge);
    }
    if (row.dataset.productPage === 'account-usd' && !row.querySelector('.home-bank-card')) {
      row.append(rows.find(account => account.dataset.productPage === 'account-rub').querySelector('.home-bank-card').cloneNode(true));
    }
    const card = row.querySelector('.home-bank-card');
    if (card) {
      const cards = document.createElement('div');
      cards.className = 'home-account-cards';
      card.querySelector('img').src = './assets/account/card-bg.png';
      card.querySelector('.home-icon').src = './assets/account/card-mir.svg';
      const count = row.dataset.productPage === 'account-usd' ? 2 : 3;
      cards.append(card, ...Array.from({ length: count - 1 }, () => card.cloneNode(true)));
      copy.append(cards);
    }
    if (row.dataset.productPage === 'account-digital') {
      const timestamp = document.createElement('span');
      timestamp.className = 'home-account-timestamp';
      timestamp.textContent = 'Баланс на 20:09, 1 декабря';
      copy.append(timestamp);
    }
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'home-account-kebab';
    button.setAttribute('aria-label', `Опции: ${copy.querySelector('p').textContent}`);
    button.setAttribute('aria-haspopup', 'menu'); button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', menu.id);
    button.innerHTML = '<img src="./assets/account/menu-more-horizontal.svg" alt="">';
    button.addEventListener('keydown', event => {event.stopPropagation();if(event.key === 'ArrowDown') {event.preventDefault();button.click();}});
    button.addEventListener('click', event => { event.stopPropagation(); openOptions(row, button); });
    row.append(button);
  });
  function openOptions(row, button) {
    const same = trigger === button && menu.matches(':popover-open');
    menu.hidePopover();
    if (same) return;
    active = row;
    trigger = button;
    const rect = button.getBoundingClientRect();
    menu.style.width = `${Math.min(308, innerWidth - 24)}px`;
    menu.style.left = `${Math.max(12, Math.min(rect.left, innerWidth - Math.min(308, innerWidth - 24) - 12))}px`;
    menu.showPopover();
    const menuHeight = menu.getBoundingClientRect().height;
    menu.style.top = `${rect.bottom + 4 + menuHeight <= innerHeight - 12 ? rect.bottom + 4 : rect.top - 4 - menuHeight}px`;
    button.setAttribute('aria-expanded', 'true');
    button.closest('.home-account')?.classList.add('is-menu-open');
    menu.querySelector('button').focus({ preventScroll: true });
  }
  document.querySelector('.desktop-app').addEventListener('account-options-open', event => {
    const { source, anchor } = event.detail || {};
    if (rows.includes(source) && anchor?.isConnected) openOptions(source, anchor);
  });
  menu.addEventListener('beforetoggle', event => {
    if(event.newState === 'closed') [...rows, ...document.querySelectorAll('.accounts-dashboard .home-account')].forEach(row => {row.classList.remove('is-menu-open');row.querySelector('.home-account-kebab')?.setAttribute('aria-expanded','false');});
  });
  menu.addEventListener('keydown', event => {
    const buttons = [...menu.querySelectorAll('button')];
    if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault();const index = buttons.indexOf(document.activeElement);
      buttons[event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
    }
    if(event.key === 'Escape') {menu.hidePopover();trigger?.focus({preventScroll: true});}
  });
  menu.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if(!action || !active) return;
    menu.hidePopover();
    if(action === 'hide') {concealed.add(active);hiddenToggle.after(active);showHidden = false;syncRows();saveOrder();return;}
    dialog.dataset.action = action;
    dialog.querySelector('h2').textContent = options.find(item => item[0] === action)[1];
    const body = dialog.querySelector('.account-options-body');body.replaceChildren();
    dialog.querySelector('[value="save"]').hidden = action !== 'rename';
    const label = active.querySelector('.home-account__copy p').firstChild.textContent.trim();
    if(action === 'rename') {
      const input = document.createElement('input');input.value = label;input.required = true;input.maxLength = 40;input.setAttribute('aria-label','Название счета');body.append(input);
    } else {
      body.textContent = action === 'details' ? `${active.querySelector('.home-account__copy p').textContent}. Полные банковские реквизиты в прототипе не заданы.` : 'Доступ есть у всех сотрудников. Изменение прав в прототипе не выполняется.';
    }
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    if(dialog.returnValue === 'save' && dialog.dataset.action === 'rename') {
      const title = dialog.querySelector('input').value.trim();
      if(title) document.querySelector('.desktop-app').dispatchEvent(new CustomEvent('account-rename', {detail:{id:active.dataset.productPage,title}}));
    }
    trigger?.focus({preventScroll: true});
  });
  allButton.addEventListener('click', () => {
    expanded = !expanded;
    if (!expanded) showHidden = false;
    syncRows();
  });
  widget.accountModel = {
    snapshot: () => rows.map(source => ({ source, id: source.dataset.productPage, group: concealed.has(source) ? 'hidden' : homeRows.has(source) ? 'home' : 'other' })),
    move(id, group, beforeId = null) {
      const source = rows.find(row => row.dataset.productPage === id);
      if (!source || !['home', 'other', 'hidden'].includes(group) || id === beforeId) return;
      rows.splice(rows.indexOf(source), 1);
      const before = rows.findIndex(row => row.dataset.productPage === beforeId);
      rows.splice(before < 0 ? rows.length : before, 0, source);
      concealed.delete(source);
      homeRows.delete(source);
      if (group === 'hidden') concealed.add(source);
      if (group === 'home') homeRows.add(source);
      syncRows();
      saveOrder();
    },
    action(source, action, anchor) {
      if (!rows.includes(source)) return;
      openOptions(source, anchor);
      menu.querySelector(`[data-action="${action}"]`)?.click();
    }
  };
  syncRows();
  window.addEventListener('scroll', () => menu.hidePopover(), {passive:true});
  window.addEventListener('resize', () => menu.hidePopover());
})();
