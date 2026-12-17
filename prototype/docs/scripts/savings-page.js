(() => {
  const app = document.querySelector('.desktop-app');
  const assets = new URL('../assets/savings/', document.currentScript.src);
  const image = (name, className = '') => name === 'invest'
    ? '<span class="savings-invest-icon" aria-hidden="true"></span>'
    : `<img class="${className}" src="${new URL(`${name}.svg`, assets)}" alt="">`;
  const products = [
    { amount: 22000000, name: 'Накопительный инвестсчет', icon: 'invest', type: 'savings', profit: 280000, tags: ['% на счет', 'До востребования', 'С выводом, пополнением'], withdraw: true, replenish: true },
    { amount: 0, name: 'Овернайт', icon: 'overnight', type: 'overnight', profit: 280000, tags: ['Пополнение до 21:00, возврат в 04:00 мск', 'Счет № 4210 3810 0975 0000 0001'], replenish: true },
    { amount: 1000000, name: 'Рублевый депозит', icon: 'deposit', type: 'deposit', profit: 280000, tags: ['% на счет', 'До 23 декабря', 'С выводом, без пополнения', 'Счет № 4210 3810 0975 0000 0001'], withdraw: true },
    { amount: 8000000, name: 'Рублевый депозит • Ставка 17,2%', icon: 'deposit', type: 'deposit', profit: 0, tags: ['% на счет', 'До 23 декабря', 'С выводом, без пополнения', 'Счет № 4210 3810 0975 0000 0001'], withdraw: true, compact: true },
    { amount: 1000000, name: 'Биржевой овернайт • Ставка 11,3%', icon: 'exchange', type: 'overnight', profit: 0, tags: [] },
    { amount: 0, name: 'Рублевый депозит • Ставка 9,8%', icon: 'deposit', type: 'deposit', profit: 0, tags: ['% на депозит', '191 день', 'С пополнением и выводом'], withdraw: true, replenish: true, compact: true },
  ];
  const money = value => `${value.toLocaleString('ru-RU')} ₽`;
  const page = document.createElement('section');
  page.className = 'savings-page';
  page.hidden = true;
  page.setAttribute('aria-label', 'Накопления и инвестиции');
  page.innerHTML = `
    <header class="savings-page__header"><h1>Накопления и инвестиции</h1><button type="button" class="savings-primary" data-savings-choose>Выбрать продукт</button></header>
    <div class="savings-stats">
      <div class="savings-stat"><div><strong>9 318 783,56 ₽</strong><p>Ваши накопления</p></div><button type="button" class="savings-hint" aria-label="О сумме накоплений" title="Сумма накоплений из макета, демонстрационные данные">${image('help')}</button></div>
      <div class="savings-stat"><div><strong class="savings-positive">+1 013 675 ₽</strong><p>Вы заработали</p></div><button type="button" class="savings-hint" aria-label="О заработанном доходе" title="Доход по накоплениям за всё время">${image('help')}</button></div>
      <div class="savings-rating"><strong>Как вам <br>раздел?</strong>${['bad', 'neutral', 'good'].map((mood, i) => `<button type="button" aria-label="${['Не нравится', 'Нейтрально', 'Нравится'][i]}" aria-pressed="false">${image(`rating-${mood}`)}</button>`).join('')}</div>
    </div>
    <div class="savings-toolbar"><div class="savings-filters"></div><div class="savings-views" role="group" aria-label="Вид списка"><button type="button" aria-label="Карточки" aria-pressed="true" data-savings-view="cards">${image('cards-view')}</button><button type="button" aria-label="Список" aria-pressed="false" data-savings-view="list">${image('list-view')}</button></div></div>
    <div class="savings-products"></div><p class="savings-empty" hidden>Нет продуктов с такими условиями</p><p class="savings-feedback" role="status" aria-live="polite"></p>`;
  document.querySelector('[data-other-content]').before(page);
  const list = page.querySelector('.savings-products');
  const state = { sort: 'profit', conditions: 'all', status: 'open', type: 'all' };
  const menus = [];
  let activeProductTrigger;
  function filter(key, options, icon) {
    const wrapper = document.createElement('div');
    wrapper.className = 'savings-filter';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    const menu = document.createElement('div');
    menu.className = 'savings-dropdown';
    menu.id = `savings-filter-${key}`;
    menu.setAttribute('popover', 'auto');
    menu.setAttribute('role', 'menu');
    trigger.setAttribute('aria-controls', menu.id);
    const sync = () => {
      trigger.innerHTML = `<span>${options.find(([value]) => value === state[key])[1]}</span>${image(icon)}`;
      menu.querySelectorAll('button').forEach(item => item.setAttribute('aria-checked', String(item.dataset.value === state[key])));
    };
    options.forEach(([value, label]) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.dataset.value = value;
      item.setAttribute('role', 'menuitemradio');
      item.textContent = label;
      item.addEventListener('click', () => { state[key] = value; sync(); render(); menu.hidePopover(); trigger.focus({ preventScroll: true }); });
      menu.append(item);
    });
    trigger.addEventListener('click', () => {
      const rect = trigger.getBoundingClientRect();
      menu.style.left = `${Math.min(rect.left, innerWidth - 248)}px`;
      menu.style.top = `${rect.bottom + 4}px`;
      menu.togglePopover();
    });
    menu.addEventListener('toggle', event => trigger.setAttribute('aria-expanded', String(event.newState === 'open')));
    menu.addEventListener('keydown', event => {
      if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const items = [...menu.querySelectorAll('button')];
      items[(items.indexOf(document.activeElement) + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    });
    wrapper.append(trigger);
    document.body.append(menu);
    menus.push(menu);
    page.querySelector('.savings-filters').append(wrapper);
    sync();
  }
  filter('sort', [['profit', 'По прибыли'], ['amount', 'По сумме'], ['name', 'По названию']], 'sort');
  filter('conditions', [['all', 'Условия'], ['withdraw', 'С выводом'], ['replenish', 'С пополнением']], 'chevron');
  filter('status', [['open', 'Открытые'], ['closed', 'Закрытые'], ['all', 'Все статусы']], 'chevron');
  filter('type', [['all', 'Все'], ['savings', 'Накопительные счета'], ['deposit', 'Депозиты'], ['overnight', 'Овернайт']], 'chevron');

  const dialog = document.createElement('dialog');
  dialog.className = 'savings-dialog';
  dialog.innerHTML = '<button type="button" class="savings-dialog__close" aria-label="Закрыть">×</button><h2></h2><div class="savings-dialog__content"></div>';
  document.body.append(dialog);
  dialog.querySelector('.savings-dialog__close').addEventListener('click', () => dialog.close());
  let outsideDown = false;
  const outside = event => { const rect = dialog.getBoundingClientRect(); return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom; };
  dialog.addEventListener('pointerdown', event => { outsideDown = event.target === dialog && outside(event); });
  dialog.addEventListener('click', event => { if (outsideDown && event.target === dialog && outside(event)) dialog.close(); });
  dialog.addEventListener('close', () => document.documentElement.classList.remove('savings-dialog-open'));
  function showDialog(title, content) {
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('.savings-dialog__content').replaceChildren(content);
    document.documentElement.classList.add('savings-dialog-open');
    dialog.showModal();
  }
  function productInfo(product, action) {
    const content = document.createElement('div');
    if (action === 'rename') {
      const form = document.createElement('form');
      const label = document.createElement('label');
      label.textContent = 'Название продукта';
      const input = document.createElement('input');
      input.value = product.name;
      input.required = true;
      input.maxLength = 100;
      label.append(input);
      const save = document.createElement('button');
      save.className = 'savings-primary';
      save.textContent = 'Сохранить';
      form.append(label, save);
      form.addEventListener('submit', event => { event.preventDefault(); product.name = input.value.trim() || product.name; render(); dialog.close(); });
      content.append(form);
    } else {
      const text = document.createElement('p');
      text.textContent = action === 'details' ? 'Счет № 4210 3810 0975 0000 0001' : product.tags.join(' · ') || product.name;
      content.append(text);
    }
    showDialog(action === 'rename' ? 'Переименовать продукт' : action === 'details' ? 'Реквизиты' : product.name, content);
  }
  function render() {
    list.replaceChildren();
    const visible = products.filter(product => state.status !== 'closed' && (state.conditions === 'all' || product[state.conditions]) && (state.type === 'all' || product.type === state.type));
    visible.sort((a, b) => state.sort === 'amount' ? b.amount - a.amount : state.sort === 'name' ? a.name.localeCompare(b.name, 'ru') : b.profit - a.profit);
    visible.forEach(product => {
      const card = document.createElement('article');
      card.className = `savings-product${product.compact ? ' savings-product--compact-type' : ''}`;
      card.innerHTML = `<div class="savings-product__row"><span class="savings-product__avatar">${image(product.icon)}</span><div class="savings-product__copy"><strong>${money(product.amount)}</strong><p></p></div>${product.profit ? `<span class="savings-profit">+${money(product.profit)}</span>` : ''}<button type="button" class="savings-more" aria-label="Действия с продуктом" aria-haspopup="menu" aria-expanded="false">${image('more')}</button></div>${product.tags.length ? `<div class="savings-tags">${product.tags.map(tag => `<span>${tag}</span>`).join('')}</div>` : ''}`;
      card.querySelector('.savings-product__copy p').textContent = product.name;
      card.querySelector('.savings-more').addEventListener('click', event => {
        const trigger = event.currentTarget;
        activeProductTrigger?.setAttribute('aria-expanded', 'false');
        activeProductTrigger = trigger;
        productMenu.replaceChildren();
        [['rename', 'Переименовать'], ['details', 'Реквизиты'], ['conditions', 'Условия продукта']].forEach(([action, label]) => {
          const item = document.createElement('button');
          item.type = 'button';
          item.textContent = label;
          item.setAttribute('role', 'menuitem');
          item.addEventListener('click', () => { productMenu.hidePopover(); productInfo(product, action); });
          productMenu.append(item);
        });
        const rect = trigger.getBoundingClientRect();
        productMenu.style.left = `${Math.max(8, rect.right - 240)}px`;
        productMenu.style.top = `${rect.bottom + 4}px`;
        productMenu.showPopover();
        trigger.setAttribute('aria-expanded', 'true');
      });
      list.append(card);
    });
    page.querySelector('.savings-empty').hidden = !!visible.length;
  }
  const productMenu = document.createElement('div');
  productMenu.className = 'savings-dropdown';
  productMenu.setAttribute('popover', 'auto');
  productMenu.setAttribute('role', 'menu');
  productMenu.addEventListener('toggle', event => {
    if (event.newState === 'closed') activeProductTrigger?.setAttribute('aria-expanded', 'false');
  });
  document.body.append(productMenu);
  menus.push(productMenu);
  page.querySelector('[data-savings-choose]').addEventListener('click', () => {
    const content = document.createElement('div');
    content.className = 'savings-product-choice';
    [['invest', 'Накопительный инвестсчет', 'До востребования, с выводом и пополнением'], ['overnight', 'Овернайт', 'Размещение свободных средств на ночь'], ['deposit', 'Рублевый депозит', 'Размещение средств на выбранный срок']].forEach(([icon, title, subtitle]) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.innerHTML = `<span class="savings-product__avatar">${image(icon)}</span><span><strong>${title}</strong><small>${subtitle}</small></span>`;
      item.addEventListener('click', () => {
        const description = document.createElement('p');
        description.textContent = `${subtitle}. Открытие продукта в этом прототипе не подключено.`;
        showDialog(title, description);
      });
      content.append(item);
    });
    showDialog('Выбрать продукт', content);
  });
  page.querySelectorAll('[data-savings-view]').forEach(control => control.addEventListener('click', () => {
    page.dataset.view = control.dataset.savingsView;
    page.querySelectorAll('[data-savings-view]').forEach(button => button.setAttribute('aria-pressed', String(button === control)));
  }));
  page.querySelectorAll('.savings-rating button').forEach(control => control.addEventListener('click', () => {
    page.querySelectorAll('.savings-rating button').forEach(button => button.setAttribute('aria-pressed', String(button === control)));
    page.querySelector('.savings-feedback').textContent = 'Спасибо за оценку!';
  }));
  function sync() {
    const active = app.dataset.currentPage === 'deposits';
    app.dataset.savingsPage = String(active);
    page.hidden = !active;
    if (!active) {
      menus.forEach(menu => { if (menu.matches(':popover-open')) menu.hidePopover(); });
      if (dialog.open) dialog.close();
    }
  }
  new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ['data-current-page'] });
  render();
  sync();
})();
