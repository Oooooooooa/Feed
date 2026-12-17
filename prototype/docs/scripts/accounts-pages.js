(() => {
  const app = document.querySelector('.desktop-app');
  const widget = document.querySelector('.home-accounts');
  const directory = document.querySelector('.accounts-dashboard');
  const model = widget?.accountModel;
  if (!model || !directory) return;
  [['.product-header__back-icon', './assets/product/back.svg'], ['.product-header__search-icon', './assets/search/search-magnifier-mask.svg']].forEach(([selector, src]) => {
    document.querySelectorAll(selector).forEach(surface => {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.className = 'accounts-page-native-icon';
      surface.append(img);
    });
  });
  const icon = (name, folder = 'accounts-pages') => {
    const img = document.createElement('img');
    img.src = `./assets/${folder}/${name}.svg`;
    img.alt = '';
    return img;
  };
  const button = (label, onClick, name, folder) => {
    const element = document.createElement('button');
    element.type = 'button';
    element.setAttribute('aria-label', label);
    element.title = label;
    if (name) element.append(icon(name, folder));
    else element.textContent = label;
    element.addEventListener('click', event => { event.stopPropagation(); onClick(element); });
    return element;
  };
  const hero = document.querySelector('.accounts-overview-expanded');
  const summary = hero.querySelector('.product-header__finance-summary');
  const amountRow = document.createElement('div');
  amountRow.className = 'accounts-overview-amount-row';
  const amount = summary.querySelector('[data-accounts-total]');
  amount.before(amountRow);
  const balanceSettings = button('Настроить общий баланс', () => document.querySelector('.home-total-balance-trigger').click(), 'balance-settings');
  balanceSettings.className = 'accounts-overview-balance-settings';
  balanceSettings.querySelector('img').src = './assets/accounts-pages/settings-solid.svg';
  balanceSettings.setAttribute('aria-haspopup', 'dialog');
  amountRow.append(amount);
  document.querySelector('.product-header').append(balanceSettings);
  const timestamp = document.createElement('p');
  timestamp.className = 'accounts-overview-updated';
  timestamp.textContent = 'Баланс актуален на 17:23';
  summary.append(timestamp);
  const actions = hero.querySelector('.accounts-overview-actions');
  const download = button('Скачать все счета', () => {
    const csv = ['Счёт;Номер;Сумма', ...model.snapshot().map(({ source }) => [source.querySelector('.home-account__copy p').textContent, source.querySelector('.home-account-number > span').textContent, source.querySelector('.home-account__copy strong').textContent].join(';'))].join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'accounts.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  download.prepend(icon('download'));
  const open = button('Открыть счёт', () => widget.querySelector('.home-link').click());
  open.className = 'accounts-overview-open';
  actions.replaceChildren(download, open);
  const scrollContent = document.createElement('div');
  scrollContent.className = 'accounts-overview-scroll-content';
  scrollContent.append(timestamp, actions);
  hero.after(scrollContent);

  directory.classList.add('accounts-directory');
  directory.replaceChildren();
  const filters = document.createElement('div');
  filters.className = 'accounts-directory-filters';
  const search = document.createElement('label');
  search.append(icon('filter-search'));
  const input = document.createElement('input');
  input.type = 'search';
  input.placeholder = 'Название, номер счета, номер карты';
  input.setAttribute('aria-label', 'Найти счёт');
  search.append(input);
  const sorting = document.createElement('select');
  sorting.setAttribute('aria-label', 'Порядок счетов');
  sorting.innerHTML = '<option value="manual">Ручная сортировка</option><option value="date">По дате открытия</option><option value="amount">По сумме</option>';
  const balanceFilter = document.createElement('select');
  balanceFilter.setAttribute('aria-label', 'Баланс счетов');
  balanceFilter.innerHTML = '<option value="available">Доступный баланс</option><option value="statement">Баланс по выписке</option>';
  function filterControl(select, startIcon) {
    const wrapper = document.createElement('div');
    wrapper.className = 'accounts-directory-filter';
    if (startIcon) wrapper.append(icon(startIcon));
    const label = document.createElement('span');
    label.className = 'accounts-directory-filter-label';
    wrapper.append(label, icon('filter-chevron'), select);
    const sync = () => {
      label.replaceChildren();
      [...select.options].forEach(option => {
        const text = document.createElement('span');
        text.textContent = option.textContent;
        const selected = option.value === select.value;
        text.style.visibility = selected ? 'visible' : 'hidden';
        text.setAttribute('aria-hidden', String(!selected));
        label.append(text);
      });
      label.title = select.selectedOptions[0].textContent;
    };
    select.addEventListener('change', sync);
    select.syncLabel = sync;
    sync();
    return wrapper;
  }
  function dropdownControl(select, startIcon) {
  const control = filterControl(select, startIcon);
  select.hidden = true;
  const trigger = button(select.getAttribute('aria-label'), () => {
    const rect = control.getBoundingClientRect();
    menu.style.width = `${Math.max(216, rect.width)}px`;
    menu.style.left = `${Math.min(rect.left, window.innerWidth - Math.max(216, rect.width) - 8)}px`;
    menu.style.top = `${rect.bottom + 4}px`;
    menu.togglePopover();
  });
  trigger.className = 'accounts-balance-trigger';
  trigger.textContent = '';
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  control.append(trigger);
  const menu = document.createElement('div');
  menu.className = 'accounts-balance-menu';
  menu.id = select === sorting ? 'accounts-sorting-menu' : 'accounts-balance-menu';
  menu.setAttribute('popover', 'auto');
  menu.setAttribute('role', 'menu');
  trigger.setAttribute('aria-controls', menu.id);
  [...select.options].forEach(option => {
    const item = button(option.textContent, () => {
      select.value = option.value;
      select.dispatchEvent(new Event('change'));
      syncMenu();
      menu.hidePopover();
      trigger.focus({ preventScroll: true });
    });
    item.dataset.value = option.value;
    item.setAttribute('role', 'menuitemradio');
    item.append(icon('filter-check'));
    menu.append(item);
  });
  function syncMenu() {
    trigger.setAttribute('aria-label', select.selectedOptions[0].textContent);
    menu.querySelectorAll('button').forEach(item => item.setAttribute('aria-checked', String(item.dataset.value === select.value)));
  }
  menu.addEventListener('toggle', event => {
    const open = event.newState === 'open';
    control.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const items = [...menu.querySelectorAll('button')];
    const current = items.indexOf(document.activeElement);
    items[(current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  });
  document.body.append(menu);
  syncMenu();
  return control;
  }
  filters.append(search, dropdownControl(sorting, 'manual-sort'), dropdownControl(balanceFilter));
  const list = document.createElement('div');
  list.className = 'accounts-directory-list';
  const hiddenGroup = document.createElement('div');
  hiddenGroup.className = 'accounts-directory-hidden';
  const live = document.createElement('p');
  live.className = 'accounts-directory-live';
  live.setAttribute('aria-live', 'polite');
  directory.append(filters, list, hiddenGroup, live);
  let hiddenExpanded = false;
  const expandHiddenAccounts = () => {
    if (hiddenExpanded) return;
    hiddenExpanded = true;
    render();
  };
  hiddenGroup.addEventListener('click', expandHiddenAccounts);
  hiddenGroup.addEventListener('keydown', event => {
    if (event.target === hiddenGroup && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      expandHiddenAccounts();
      hiddenGroup.querySelector('header button')?.focus({ preventScroll: true });
    }
  });
  let drag = null;
  let renderPending = false;
  const valueOf = source => Number(source.querySelector('.home-account__copy strong').textContent.replace(/[^\d,.-]/g, '').replace(',', '.')) || 0;

  function makeRow(item) {
    const { source, id, group } = item;
    const row = document.createElement('article');
    row.className = 'accounts-directory-row';
    row.dataset.accountId = id;
    row.dataset.group = group;
    row.dataset.status = source.dataset.accountStatus || 'active';
    row.tabIndex = 0;
    row.setAttribute('role', 'link');
    row.setAttribute('aria-label', `Открыть: ${source.querySelector('.home-account__copy p').textContent}`);
    row.addEventListener('click', event => { if (!event.target.closest('button')) source.click(); });
    row.addEventListener('keydown', event => {
      if (event.target === row && ['Enter', ' '].includes(event.key)) { event.preventDefault(); source.click(); }
    });
    const avatar = source.querySelector('.home-account__avatar').cloneNode(true);
    if (source.dataset.accountStatus === 'closed') {
      const badge = document.createElement('span');
      badge.className = 'home-account-lock';
      badge.setAttribute('aria-label', 'Счёт закрыт');
      badge.append(icon('blocked-lock-exact', 'account'));
      avatar.append(badge);
    }
    const main = document.createElement('div');
    main.className = 'accounts-directory-main';
    const sum = document.createElement('strong');
    sum.textContent = balanceFilter.value === 'statement' && source.dataset.statementBalance
      ? source.dataset.statementBalance : source.querySelector('.home-account__copy strong').textContent;
    const name = document.createElement('small');
    name.textContent = source.querySelector('.home-account__copy p').firstChild.textContent.trim();
    main.append(sum, name);
    const details = document.createElement('div');
    details.className = 'accounts-directory-number';
    const numberLine = document.createElement('div');
    const number = document.createElement('span');
    number.textContent = source.querySelector('.home-account-number > span').textContent;
    const copy = button('Скопировать номер счёта', () => source.querySelector('.home-account-number button').click(), 'copy');
    numberLine.append(number, copy);
    const date = document.createElement('small');
    date.textContent = source.dataset.accountStatus === 'closed' ? 'Закрыт 24.04.2025' : 'Открыт 24.04.2025';
    details.append(numberLine, date);
    if (source.dataset.accountStatus === 'opening') {
      numberLine.replaceChildren(document.createTextNode('В процессе открытия'));
      date.textContent = 'Пришлём уведомление в чат и СМС';
    }
    const extra = document.createElement('div');
    extra.className = 'accounts-directory-extra';
    if (source.dataset.accountBlocked === 'true') extra.innerHTML = '<span class="is-negative">Заблокировано 780,45 ₽</span><small>Ограничение операций</small>';
    else if (id === 'account-rub') extra.innerHTML = '<span>1 000 000,00 ₽</span><small>Овердрафт</small>';
    else if (id === 'account-digital') extra.innerHTML = '<span>Баланс на 20:09</span><small>1 декабря</small>';
    else if (id === 'account-savings') {
      const offer = button('Подключить овердрафт', () => app.dispatchEvent(new CustomEvent('prototype-navigate', { detail: { page: 'financing' } })));
      extra.innerHTML = '<span>Ещё 1 000 000,00 ₽</span>';
      extra.append(offer);
    } else if (id === 'account-cny' || id === 'account-usd' || id === 'account-business') {
      const equivalent = id === 'account-cny' ? Number(source.dataset.accountEquivalent) : valueOf(source) * (id === 'account-usd' ? 77.76 : .54);
      const rubles = document.createElement('span');
      rubles.textContent = `${equivalent.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽`;
      const caption = document.createElement('small'); caption.textContent = 'По курсу ЦБ';
      extra.append(rubles, caption);
    }
    const cards = document.createElement('div');
    cards.className = 'accounts-directory-cards';
    const thumbnail = source.querySelector('.account-tui-cards') || source.querySelector('.home-account-cards');
    if (thumbnail) cards.append(thumbnail.cloneNode(true));
    const tools = document.createElement('div');
    tools.className = 'accounts-directory-actions';
    [['rename', 'Переименовать', 'menu-pencil-exact'], ['details', 'Реквизиты', 'menu-doc-exact'], ['hide', group === 'hidden' ? 'Показать счёт' : 'Скрыть', group === 'hidden' ? 'eye-exact' : 'menu-hide-exact'], ['access', 'Настроить доступ', 'menu-lock-exact']].forEach(([action, label, asset]) => {
      const control = button(label, anchor => {
        if (action === 'hide' && group === 'hidden') model.move(id, 'other');
        else model.action(source, action, anchor);
      }, asset, 'account');
      tools.append(control);
    });
    const handle = button('Переместить счёт', () => {}, 'drag');
    handle.className = 'accounts-directory-drag';
    handle.setAttribute('aria-describedby', 'accounts-drag-help');
    handle.addEventListener('pointerdown', event => beginDrag(event, row, item));
    handle.addEventListener('keydown', event => {
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const peers = model.snapshot().filter(entry => entry.group === group);
      const index = peers.findIndex(entry => entry.id === id);
      if (event.key === 'ArrowUp' && index > 0) model.move(id, group, peers[index - 1].id);
      else if (event.key === 'ArrowDown' && index < peers.length - 1) model.move(id, group, peers[index + 2]?.id);
      else if (event.key === 'ArrowLeft') model.move(id, 'home');
      else if (event.key === 'ArrowRight') model.move(id, 'other');
      directory.querySelector(`[data-account-id="${id}"] .accounts-directory-drag`)?.focus({ preventScroll: true });
      live.textContent = 'Порядок счетов обновлён';
    });
    row.append(avatar, main, details, extra, cards, tools);
    if (group !== 'hidden') row.append(handle);
    row.addEventListener('dragstart', event => event.preventDefault());
    row.querySelectorAll('img').forEach(img => { img.draggable = false; });
    return row;
  }

  function render() {
    if (drag) { renderPending = true; return; }
    // Filtering must not shorten the document and clamp its current scroll position.
    const filtering = input.value.trim();
    directory.style.minHeight = filtering ? `${Math.max(directory.offsetHeight, parseFloat(directory.style.minHeight) || 0)}px` : '';
    list.replaceChildren();
    hiddenGroup.replaceChildren();
    hiddenGroup.dataset.expanded = String(hiddenExpanded);
    hiddenGroup.tabIndex = hiddenExpanded ? -1 : 0;
    if (hiddenExpanded) {
      hiddenGroup.removeAttribute('role');
      hiddenGroup.removeAttribute('aria-expanded');
    } else {
      hiddenGroup.setAttribute('role', 'button');
      hiddenGroup.setAttribute('aria-expanded', 'false');
      hiddenGroup.setAttribute('aria-label', 'Показать скрытые счета');
    }
    const query = input.value.toLocaleLowerCase('ru').trim();
    let items = model.snapshot().filter(({ source }) => !query || source.textContent.toLocaleLowerCase('ru').includes(query));
    if (sorting.value === 'amount') items = [...items].sort((a, b) => valueOf(b.source) - valueOf(a.source));
    ['home', 'other', 'hidden'].forEach(group => {
      const section = document.createElement('section');
      section.className = 'accounts-directory-group';
      section.dataset.dropGroup = group;
      const header = document.createElement('header');
      const title = document.createElement('h2');
      title.textContent = { home: 'Счета на главной', other: 'Остальные счета', hidden: 'Скрытые' }[group];
      header.append(title);
      const body = document.createElement('div');
      body.className = 'accounts-directory-rows';
      body.dataset.dropGroup = group;
      const entries = items.filter(item => item.group === group);
      if (group === 'hidden') {
        if (hiddenExpanded) {
          const toggle = button('Скрыть', () => { hiddenExpanded = false; render(); });
          toggle.setAttribute('aria-expanded', 'true');
          header.append(toggle);
        }
        body.hidden = !hiddenExpanded;
      }
      entries.forEach(item => body.append(makeRow(item)));
      if (!entries.length) {
        const empty = document.createElement('p');
        empty.className = 'accounts-directory-empty';
        empty.textContent = query ? 'Счета не найдены' : 'Перетащите сюда счёт';
        body.append(empty);
      }
      section.append(header, body);
      (group === 'hidden' ? hiddenGroup : list).append(section);
    });
  }

  const dragHelp = document.createElement('span');
  dragHelp.id = 'accounts-drag-help';
  dragHelp.className = 'accounts-directory-live';
  dragHelp.textContent = 'Перетащите счёт за ручку. Стрелки вверх и вниз меняют порядок, влево и вправо — группу.';
  directory.append(dragHelp);
  function beginDrag(event, row, item) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = row.getBoundingClientRect();
    drag = { row, item, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, rect, target: null, preview: null, place: null, pointerId: event.pointerId, handle: event.currentTarget, parent: row.parentElement, next: row.nextSibling, autoFrame: 0 };
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function animateRows(change) {
    const rows = [...directory.querySelectorAll('.accounts-directory-row')].filter(row => !row.hidden && row.offsetHeight);
    const before = new Map(rows.map(row => [row, row.getBoundingClientRect()]));
    rows.forEach(row => row.getAnimations().forEach(animation => animation.cancel()));
    change();
    if (reducedMotion.matches) return;
    rows.forEach(row => {
      const previous = before.get(row);
      const after = row.getBoundingClientRect();
      const delta = previous.top - after.top;
      if (Math.abs(delta) > .5) row.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  }
  function updateDrag() {
    if (!drag?.preview) return;
    drag.preview.style.left = `${drag.rect.left + drag.lastX - drag.x}px`;
    drag.preview.style.top = `${drag.rect.top + drag.lastY - drag.y}px`;
    const target = [...directory.querySelectorAll('.accounts-directory-group')].find(section => {
      const rect = section.getBoundingClientRect();
      return drag.lastX >= rect.left && drag.lastX <= rect.right && drag.lastY >= rect.top && drag.lastY <= rect.bottom;
    });
    if (!target || target.dataset.dropGroup === 'hidden') { drag.target = null; return; }
    const group = target.dataset.dropGroup;
    const body = directory.querySelector(`.accounts-directory-rows[data-drop-group="${group}"]`);
    const bodyTop = body.getBoundingClientRect().top;
    const siblings = [...body.querySelectorAll('.accounts-directory-row')].filter(row => !row.hidden);
    const index = Math.max(0, Math.min(siblings.length, Math.floor((drag.lastY - bodyTop) / (drag.rect.height + 4))));
    const next = siblings[index];
    drag.target = { group, beforeId: next?.dataset.accountId };
    let nextContent = drag.place.nextElementSibling;
    while (nextContent?.hidden) nextContent = nextContent.nextElementSibling;
    if (drag.place.parentElement !== body || nextContent !== (next || null)) {
      animateRows(() => body.insertBefore(drag.place, next || null));
    }
  }
  function autoScroll() {
    if (!drag?.preview) return;
    const delta = drag.lastY < 120 ? -Math.min(18, (120 - drag.lastY) / 4) : drag.lastY > innerHeight - 90 ? Math.min(18, (drag.lastY - innerHeight + 90) / 4) : 0;
    if (delta) { window.scrollBy(0, delta); updateDrag(); }
    drag.autoFrame = requestAnimationFrame(autoScroll);
  }
  document.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    if (!drag.preview && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
    if (!drag.preview) {
      drag.preview = drag.row.cloneNode(true);
      drag.preview.classList.add('accounts-directory-drag-preview');
      drag.preview.style.width = `${drag.rect.width}px`;
      drag.preview.style.gridTemplateColumns = getComputedStyle(drag.row).gridTemplateColumns;
      [...drag.row.children].forEach((child, index) => {
        const style = getComputedStyle(child);
        const clone = drag.preview.children[index];
        ['display', 'grid-column', 'grid-row', 'padding', 'justify-self'].forEach(property => clone.style.setProperty(property, style.getPropertyValue(property)));
      });
      drag.preview.inert = true;
      drag.preview.setAttribute('aria-hidden', 'true');
      document.body.append(drag.preview);
      drag.place = document.createElement('div');
      drag.place.className = 'accounts-directory-drop-place';
      drag.place.style.height = `${drag.rect.height}px`;
      drag.place.setAttribute('aria-hidden', 'true');
      drag.place.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 ${drag.rect.width} ${drag.rect.height}" preserveAspectRatio="none"><rect x="1" y="1" width="${drag.rect.width - 2}" height="${drag.rect.height - 2}" rx="24" fill="none" stroke="rgba(0,16,36,.12)" stroke-width="2" stroke-dasharray="10 10" stroke-linecap="round"/></svg>`;
      drag.row.before(drag.place);
      drag.row.hidden = true;
      document.body.classList.add('is-account-reordering');
      drag.autoFrame = requestAnimationFrame(autoScroll);
    }
    updateDrag();
  }, { passive: true });
  function finishDrag(cancelled) {
    if (!drag) return;
    const current = drag;
    drag = null;
    cancelAnimationFrame(current.autoFrame);
    if (current.handle.hasPointerCapture(current.pointerId)) current.handle.releasePointerCapture(current.pointerId);
    if (current.preview && current.place && !cancelled && !reducedMotion.matches) {
      const from = current.preview.getBoundingClientRect();
      const to = current.place.getBoundingClientRect();
      const settling = current.preview.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px)`, opacity: 0 }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
      settling.finished.catch(() => {}).finally(() => current.preview.remove());
    } else current.preview?.remove();
    current.place?.remove();
    current.row.hidden = false;
    document.body.classList.remove('is-account-reordering');
    if (!cancelled && current.target) {
      sorting.value = 'manual';
      sorting.syncLabel();
      model.move(current.item.id, current.target.group, current.target.beforeId);
      live.textContent = 'Порядок и группа счёта обновлены';
    }
    if (renderPending || current.preview) { renderPending = false; render(); }
  }
  document.addEventListener('pointerup', () => finishDrag(false));
  document.addEventListener('pointercancel', () => finishDrag(true));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') finishDrag(true); });
  [input, sorting, balanceFilter].forEach(control => control.addEventListener(control === input ? 'input' : 'change', render));
  document.addEventListener('accounts-page-render', event => { event.preventDefault(); render(); });
  document.addEventListener('account-visibility-change', render);
  app.addEventListener('account-rename', () => queueMicrotask(render));
  new MutationObserver(() => { if (!directory.hidden) render(); }).observe(directory, { attributes: true, attributeFilter: ['hidden'] });

  let scrollFrame = 0;
  function paintHero() {
    scrollFrame = 0;
    if (app.dataset.accountsOverview !== 'true') return;
    const progress = Math.min(1, Math.max(0, window.scrollY / 116));
    app.style.setProperty('--accounts-progress', String(progress));
    const settingsHidden = progress >= 1;
    balanceSettings.inert = settingsHidden;
    balanceSettings.setAttribute('aria-hidden', String(settingsHidden));
    balanceSettings.tabIndex = settingsHidden ? -1 : 0;
    app.style.setProperty('--accounts-scroll', `${window.scrollY}px`);
    const actionsOpacity = Math.min(1, Math.max(0, (96 - window.scrollY) / 32));
    app.style.setProperty('--accounts-actions-opacity', String(actionsOpacity));
    app.style.setProperty('--accounts-updated-opacity', String(Math.min(1, Math.max(0, (78 - window.scrollY) / 24))));
    const amountRect = amount.getBoundingClientRect();
    balanceSettings.style.left = `${amountRect.right + 8}px`;
    balanceSettings.style.top = `${amountRect.top + amountRect.height / 2}px`;
    actions.inert = actionsOpacity < .05;
    hero.inert = false;
  }
  const scheduleHero = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(paintHero); };
  window.addEventListener('scroll', scheduleHero, { passive: true });
  window.addEventListener('resize', scheduleHero, { passive: true });
  document.addEventListener('balance-total-change', scheduleHero);
  new MutationObserver(scheduleHero).observe(app, { attributes: true, attributeFilter: ['data-current-page'] });
  render();
  paintHero();

  // The detailed account redesign is optional; keep the existing page intact.
  let detailUi = 'new';
  try { detailUi = localStorage.getItem('prototype.account-detail-ui.v2') === 'old' ? 'old' : 'new'; } catch { /* Optional storage. */ }
  const setting = document.createElement('div');
  setting.className = 'prototype-mode-switch';
  setting.dataset.settingLabel = 'Стр. счёта';
  setting.setAttribute('role', 'group');
  setting.setAttribute('aria-label', 'Страница счёта');
  ['old', 'new'].forEach(value => {
    const control = button(value === 'new' ? 'Старая' : 'Новая', () => {
      detailUi = value;
      try { localStorage.setItem('prototype.account-detail-ui.v2', value); } catch { /* Optional storage. */ }
      syncDetail();
    });
    control.className = 'prototype-mode-pill';
    control.dataset.accountDetailUi = value;
    setting.append(control);
  });
  document.querySelector('button[data-accounts-page]').closest('.prototype-mode-switch').after(setting);
  const detail = document.createElement('section');
  detail.className = 'account-detail-new';
  detail.hidden = true;
  detail.innerHTML = `
    <header class="account-detail-new__header"><div><div class="account-detail-new__title"><h1></h1><button type="button" aria-label="Переименовать счёт"><img src="./assets/accounts-pages/edit.svg" alt=""></button></div><p class="account-detail-new__number"></p></div><nav aria-label="Разделы счёта" role="tablist">${['Счёт', 'Овердрафт', 'Карты', 'Аналитика', 'Настройки'].map((text, i) => `<button type="button" role="tab" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${text}</button>`).join('')}</nav></header>
    <div class="account-detail-new__body">
    <section class="account-detail-infopanel" aria-label="Баланс и операции по счёту">
      <div class="account-detail-available"><span class="account-detail-marker"><img src="./assets/accounts-pages/rub.svg" alt=""></span><div><small>Доступно</small><p class="account-detail-available__amount"></p></div><img class="account-detail-help" src="./assets/accounts-pages/help.svg" alt="Информация о балансе"></div>
      <div class="account-detail-stats"><div><small>Списано в июле</small><strong>1 234,56 ₽</strong></div><div><small>Поступило в июле</small><strong>950 350,00 ₽</strong></div></div>
      <div class="account-detail-panel-actions"><button type="button" data-detail-action="create">Создать <span>⌄</span></button><button type="button" data-detail-action="topup">Пополнить <span>⌄</span></button><button type="button" data-detail-action="details">Реквизиты</button></div>
      <div class="account-detail-panel-cards"><div><span class="account-detail-plastic"><img src="./assets/accounts-pages/card-background.svg" alt=""><img src="./assets/accounts-pages/card-logo.svg" alt=""><strong>4572</strong><img src="./assets/accounts-pages/mastercard.svg" alt="Mastercard"></span><small>Alexan...</small></div><button type="button" aria-label="Добавить карту"><img src="./assets/accounts-pages/card-add.svg" alt=""></button></div>
    </section>
    <section class="account-detail-operations"><nav class="account-detail-operation-tabs" role="tablist" aria-label="Операции по счёту"><button type="button" role="tab" aria-selected="true">Операции</button><button type="button" role="tab" aria-selected="false">В работе <small>4</small></button><button type="button" role="tab" aria-selected="false">Черновики <small>19</small></button></nav><label class="account-detail-search"><img src="./assets/product/search.svg" alt=""><input type="search" placeholder="Контрагент, назначение, счёт или сумма" aria-label="Поиск операций"></label><div class="account-detail-filters"><div role="group" aria-label="Направление операции"><button type="button" aria-pressed="true" data-flow="all">Все</button><button type="button" aria-pressed="false" data-flow="out">Списания</button><button type="button" aria-pressed="false" data-flow="in">Поступления</button></div><select aria-label="Период"><option>За всё время</option><option>Июль</option></select><select aria-label="Категория"><option>Категория</option><option>Переводы</option></select><button type="button" class="account-detail-remember" aria-pressed="false">♡ Запомнить</button></div><div class="account-detail-analytics"><div><small>Операции</small><p>В июле</p></div><div><small>Списания и поступления</small><p>−40 630,00 ₽ <span>+950 350,00 ₽</span></p></div></div><div class="account-detail-feed"></div></section>
    <section class="account-detail-tab-panel" hidden></section>
    </div>`;
  document.querySelector('[data-account-dashboard]').after(detail);
  detail.querySelector('.account-detail-marker img').src = './assets/accounts-pages/rub-exact.svg';
  detail.querySelector('.account-detail-new__title img').src = './assets/accounts-pages/edit-exact.svg';
  const feed = detail.querySelector('.account-detail-feed');
  const operationSources = [...document.querySelectorAll('.home-operations .home-operation')].slice(0, 5);
  ['28 июля', '18 июля', '11 июля', '4 июля', '4 июля'].forEach((date, index) => {
    const day = document.createElement('div');
    day.className = 'account-detail-day';
    const heading = document.createElement('p'); heading.textContent = date;
    const operation = operationSources[index % operationSources.length]?.cloneNode(true);
    if (operation) {
      operation.removeAttribute('id');
      operation.classList.add('account-detail-operation');
      operation.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
      day.append(heading, operation);
    }
    feed.append(day);
  });
  const end = document.createElement('p'); end.className = 'account-detail-feed-end'; end.textContent = 'Это все операции'; feed.append(end);
  let flow = 'all';
  let operationTab = 0;
  function filterFeed() {
    const query = detail.querySelector('.account-detail-search input').value.toLocaleLowerCase('ru');
    feed.querySelectorAll('.account-detail-day').forEach((day, index) => {
      const text = day.textContent.toLocaleLowerCase('ru');
      const incoming = !!day.querySelector('.home-positive') || /\+\s?\d/.test(text);
      day.hidden = !text.includes(query) || (flow === 'in' && !incoming) || (flow === 'out' && incoming) || (operationTab === 1 && index > 0) || (operationTab === 2 && index < 2);
    });
  }
  detail.querySelector('.account-detail-search input').addEventListener('input', filterFeed);
  detail.querySelectorAll('[data-flow]').forEach(control => control.addEventListener('click', () => {
    flow = control.dataset.flow;
    detail.querySelectorAll('[data-flow]').forEach(button => button.setAttribute('aria-pressed', String(button === control)));
    filterFeed();
  }));
  detail.querySelectorAll('.account-detail-operation-tabs button').forEach((control, index) => control.addEventListener('click', () => {
    operationTab = index;
    detail.querySelectorAll('.account-detail-operation-tabs button').forEach(button => button.setAttribute('aria-selected', String(button === control)));
    filterFeed();
  }));
  detail.querySelector('.account-detail-remember').addEventListener('click', event => {
    const control = event.currentTarget;
    control.setAttribute('aria-pressed', String(control.getAttribute('aria-pressed') !== 'true'));
  });
  const detailTabs = [...detail.querySelectorAll('.account-detail-new__header [role="tab"]')];
  function selectDetailTab(index) {
    detailTabs.forEach((control, position) => { control.setAttribute('aria-selected', String(index === position)); control.tabIndex = index === position ? 0 : -1; });
    detail.querySelector('.account-detail-infopanel').hidden = index !== 0;
    detail.querySelector('.account-detail-operations').hidden = index !== 0;
    const panel = detail.querySelector('.account-detail-tab-panel');
    panel.hidden = index === 0;
    panel.replaceChildren();
    if (index) {
      const source = document.querySelector(`[data-account-dashboard] .account-card--${['', 'overdraft', 'business', 'operations', 'settings'][index]}`);
      if (source) panel.append(source.cloneNode(true));
    }
  }
  detailTabs.forEach((control, index) => {
    control.addEventListener('click', () => selectDetailTab(index));
    control.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? detailTabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + detailTabs.length) % detailTabs.length;
      selectDetailTab(next); detailTabs[next].focus();
    });
  });
  const currentSource = () => model.snapshot().find(item => item.id === app.dataset.currentPage)?.source;
  detail.querySelector('.account-detail-new__title button').addEventListener('click', event => { const source = currentSource(); if (source) model.action(source, 'rename', event.currentTarget); });
  detail.querySelectorAll('[data-detail-action]').forEach(control => control.addEventListener('click', () => {
    const source = currentSource();
    if (control.dataset.detailAction === 'details' && source) model.action(source, 'details', control);
    else document.querySelectorAll('.account-actions button')[control.dataset.detailAction === 'create' ? 1 : 0]?.click();
  }));
  detail.querySelector('.account-detail-panel-cards > button').addEventListener('click', () => selectDetailTab(2));
  function syncDetail() {
    app.dataset.accountDetailUi = detailUi;
    setting.querySelectorAll('button').forEach(control => {
      const selected = control.dataset.accountDetailUi === detailUi;
      control.classList.toggle('is-active', selected);
      control.setAttribute('aria-pressed', String(selected));
    });
    const active = detailUi === 'new' && app.dataset.currentPage?.startsWith('account-');
    detail.hidden = !active;
    if (!active) return;
    const source = currentSource();
    if (source) {
      detail.querySelector('h1').textContent = source.querySelector('.home-account__copy p').firstChild.textContent.trim();
      detail.querySelector('.account-detail-new__number').textContent = source.querySelector('.home-account-number > span').textContent;
      detail.querySelector('.account-detail-available__amount').textContent = source.querySelector('.home-account__copy strong').textContent;
      detail.querySelectorAll('.account-detail-operation .home-operation__amount small').forEach(label => {
        label.textContent = source.querySelector('.home-account__copy p').firstChild.textContent.trim();
      });
    }
  }
  new MutationObserver(() => { selectDetailTab(0); syncDetail(); }).observe(app, { attributes: true, attributeFilter: ['data-current-page'] });
  app.addEventListener('account-rename', () => queueMicrotask(syncDetail));
  syncDetail();
})();
