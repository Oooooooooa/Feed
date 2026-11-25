(() => {
  const actions = document.querySelector('.home-quick-actions');
  const grid = document.querySelector('.home-right-products');
  const primaryActions = [...actions.children];
  const icons = {
    add: '<path d="M12 4v16M4 12h16"/>',
    role: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    background: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1"/><path d="m4 17 5-5 4 4 3-3 5 5"/>',
    settings: '<path d="M4 7h16M4 17h16"/><rect x="7" y="4" width="4" height="6" rx="2" fill="white"/><rect x="14" y="14" width="4" height="6" rx="2" fill="white"/>',
    done: '<path d="m5 12 4 4L19 6"/>',
  };
  const labelButton = (button, icon, label) => {
    if (icon === 'settings') { button.innerHTML = `<img class="home-edit-icon" src="./assets/home/customize-roller.svg" width="24" height="24" alt=""><span>${label}</span>`; return; }
    if (icon === 'done') { button.innerHTML = `<span>${label}</span>`; return; }
    button.innerHTML = `<svg class="home-edit-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#428bf9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[icon]}</svg><span>${label}</span>`;
  };
  const toggle = document.createElement('button');
  toggle.className = 'home-customize-toggle';
  toggle.type = 'button';
  labelButton(toggle, 'settings', 'Настроить главную');
  toggle.setAttribute('aria-pressed', 'false');
  actions.append(toggle);
  const add = document.createElement('button');
  add.className = 'home-widget-add';
  add.type = 'button';
  labelButton(add, 'add', 'Добавить виджет');
  add.hidden = true;
  toggle.before(add);
  const preferences = document.createElement('dialog');
  preferences.className = 'home-widget-picker';
  preferences.innerHTML = '<form method="dialog"><h2></h2><button aria-label="Закрыть">×</button></form><div class="home-widget-options"></div>';
  document.body.append(preferences);
  preferences.addEventListener('click', event => { if (event.target === preferences) preferences.close(); });
  const editButtons = [add];
  const resetDefaults = [];
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'home-customize-reset';
  reset.innerHTML = '<span>Сбросить</span>';
  reset.hidden = true;
  actions.prepend(reset);
  editButtons.push(reset);
  for (const [type, label, options] of [
    ['background', 'Сменить фон', [['#efefef', 'Светло-серый'], ['#f2eee8', 'Тёплый'], ['background-soft-light.png', 'Мягкий свет']]],
  ]) {
    const button = document.createElement('button');
    button.type = 'button';
    labelButton(button, type, label);
    button.hidden = true;
    button.className = 'home-edit-background';
    add.before(button);
    editButtons.push(button);
    const storageKey = `iteration2-home-${type}`;
    let selected = options[0][0];
    const apply = value => {
      selected = value;
      if (type === 'background') {
        const image = !value.startsWith('#');
        document.documentElement.style.setProperty('--home-custom-background', image ? '#efefef' : value);
        document.documentElement.style.setProperty('--home-custom-background-image', image ? `url("${new URL(`./assets/home/${value}`, location.href).href}")` : 'none');
      }
      else document.querySelector('.desktop-app').dataset.homeRole = value;
    };
    resetDefaults.push(() => apply(options[0][0]));
    try { const value = localStorage.getItem(storageKey); if (options.some(([id]) => id === value)) apply(value); } catch {}
    button.addEventListener('click', () => {
      preferences.querySelector('h2').textContent = label;
      const list = preferences.querySelector('.home-widget-options');
      list.replaceChildren();
      options.forEach(([value, title]) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.textContent = title;
        if (type === 'background') {
          option.classList.add('home-background-option');
          const preview = document.createElement('span');
          preview.className = 'home-background-preview';
          preview.setAttribute('aria-hidden', 'true');
          if (value.startsWith('#')) preview.style.backgroundColor = value;
          else preview.style.backgroundImage = `url("${new URL(`./assets/home/${value}`, location.href).href}")`;
          option.prepend(preview);
        }
        option.setAttribute('aria-pressed', String(value === selected));
        option.addEventListener('click', () => {
          apply(value);
          try { localStorage.setItem(storageKey, value); } catch {}
          preferences.close();
        });
        list.append(option);
      });
      preferences.showModal();
    });
  }
  const picker = document.createElement('dialog');
  picker.className = 'home-widget-picker';
  picker.innerHTML = '<form method="dialog"><h2>Добавить виджет</h2><button aria-label="Закрыть">×</button></form><p>Выберите виджет для главной</p><div class="home-widget-options"></div>';
  document.body.append(picker);
  const catalog = [
    {id: 'credits', title: 'Кредиты', description: 'Баланс и доступное финансирование'},
    {id: 'savings', title: 'Накопления и инвестиции', description: 'Доход и ближайшие выплаты'},
    {id: 'payment-acceptance', title: 'Прием платежей', description: 'Выручка и поступления от клиентов'},
    {id: 'seller', title: 'Селлер', description: 'Продажи и выплаты маркетплейсов'},
    {id: 'accounting', title: 'Бухгалтерия', description: 'Налоги и отчетность'},
    {id: 'payroll', title: 'Зарплатный проект', description: 'Выплаты сотрудникам'},
    {id: 'covenants', title: 'Ковенанты', description: 'Обязательства по кредитам'},
  ];
  let editing = false;
  let dragging = null;
  let dragSlots = [];
  let dragPreview = null;
  let previewFrame = 0;
  let previewPoint = null;
  let pendingDrag = null;
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const updatePreview = event => {
    if (!dragPreview || (!event.clientX && !event.clientY)) return;
    previewPoint.x = event.clientX;
    previewPoint.y = event.clientY;
    if (previewFrame) return;
    previewFrame = requestAnimationFrame(() => {
      previewFrame = 0;
      if (!dragPreview) return;
      const x = Math.round(previewPoint.x - previewPoint.offsetX);
      const y = Math.round(previewPoint.y - previewPoint.offsetY);
      const layout = getComputedStyle(grid).display === 'contents' ? grid.closest('.home-dashboard') : grid;
      const area = layout.getBoundingClientRect();
      const horizontal = Math.max(-1, Math.min(1, (previewPoint.x - area.left) / Math.max(1, area.width) * 2 - 1));
      const vertical = Math.max(-1, Math.min(1, previewPoint.y / innerHeight * 2 - 1));
      dragPreview.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      dragPreview.firstElementChild.style.transform = reducedMotion() ? 'none' : `perspective(1000px) rotateX(${vertical * 7}deg) rotateY(${-horizontal * 11}deg)`;
    });
  };
  function startPreview(shell, event) {
    shell.getAnimations().forEach(animation => animation.cancel());
    const rect = shell.getBoundingClientRect();
    const preview = document.createElement('div');
    preview.className = 'home-drag-preview home-dashboard home-right-products is-customizing';
    preview.dataset.widgetUi = grid.closest('.home-dashboard').dataset.widgetUi || 'future';
    const surface = shell.cloneNode(true);
    surface.classList.remove('is-dragging');
    surface.classList.add('home-drag-preview-surface');
    surface.querySelectorAll('.home-widget-controls, .home-widget-minimize').forEach(control => control.remove());
    [surface, ...surface.querySelectorAll('*')].forEach(element => {
      element.removeAttribute('id');
      element.removeAttribute('data-widget-id');
      element.removeAttribute('data-drag-ready');
      element.removeAttribute('draggable');
    });
    preview.append(surface);
    preview.setAttribute('aria-hidden', 'true');
    preview.inert = true;
    preview.style.width = `${rect.width}px`;
    preview.style.height = `${rect.height}px`;
    preview.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
    document.querySelector('.desktop-app').append(preview);
    dragPreview = preview;
    previewPoint = { x: event.clientX, y: event.clientY, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    updatePreview(event);
  }
  function finishPreview(shell) {
    cancelAnimationFrame(previewFrame);
    previewFrame = 0;
    const preview = dragPreview;
    dragPreview = null;
    previewPoint = null;
    if (!preview) { shell.classList.remove('is-dragging'); return; }
    const rect = shell.getBoundingClientRect();
    const finish = () => { preview.remove(); shell.classList.remove('is-dragging'); };
    if (reducedMotion()) return finish();
    const travel = preview.animate([
      { transform: preview.style.transform, opacity: 1 },
      { transform: `translate3d(${rect.left}px, ${rect.top}px, 0)`, opacity: 1 },
    ], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    const surface = preview.firstElementChild;
    const flatten = surface.animate([{ transform: getComputedStyle(surface).transform }, { transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)' }], { duration: 180, easing: 'ease-out', fill: 'forwards' });
    Promise.allSettled([travel.finished, flatten.finished]).then(finish);
  }
  document.addEventListener('pointermove', event => {
    if (!pendingDrag || pendingDrag.pointerId !== event.pointerId) return;
    if (!dragging) {
      if (Math.hypot(event.clientX - pendingDrag.x, event.clientY - pendingDrag.y) < 6) return;
      dragging = pendingDrag.shell;
      dragSlots = [...grid.querySelectorAll(':scope > [data-widget-id]:not([hidden])')].map(element => element.getBoundingClientRect());
      startPreview(dragging, { clientX: pendingDrag.x, clientY: pendingDrag.y });
      dragging.classList.add('is-dragging');
      showPlace(dragging.getBoundingClientRect());
      document.body.classList.add('is-widget-pointer-dragging');
    }
    event.preventDefault();
    updatePreview(event);
    reorderAt(event.clientX, event.clientY);
  }, { passive: false });
  const endPointerDrag = event => {
    if (!pendingDrag || pendingDrag.pointerId !== event.pointerId) return;
    const shell = pendingDrag.shell;
    pendingDrag = null;
    if (shell.hasPointerCapture(event.pointerId)) shell.releasePointerCapture(event.pointerId);
    if (!dragging) return;
    finishPreview(dragging);
    dragging = null;
    dragSlots = [];
    document.body.classList.remove('is-widget-pointer-dragging');
    clearPlaces();
    save();
  };
  document.addEventListener('pointerup', endPointerDrag);
  document.addEventListener('pointercancel', endPointerDrag);
  let places = [];
  const showPlace = rect => {
    const place = document.createElement('div');
    place.className = 'home-drag-place';
    place.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 ${rect.width} ${rect.height}" fill="none" aria-hidden="true"><rect x="1" y="1" width="${rect.width - 2}" height="${rect.height - 2}" rx="32" stroke="rgba(0,16,36,.07)" stroke-width="2" stroke-dasharray="10 10" stroke-linecap="round"/></svg>`;
    Object.assign(place.style, {left: `${rect.left + scrollX}px`, top: `${rect.top + scrollY}px`, width: `${rect.width}px`, height: `${rect.height}px`});
    document.body.append(place);
    places.push(place);
    return place;
  };
  const clearPlaces = () => {
    places.forEach(place => { place.classList.add('is-leaving'); setTimeout(() => place.remove(), 180); });
    places = [];
  };
  const key = 'iteration2-home-widgets-v1';
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify([...grid.querySelectorAll('[data-widget-id]:not([hidden])')].map(e => e.dataset.widgetId))); } catch {}
  };
  const animateMove = (change) => {
    const before = new Map([...grid.querySelectorAll('[data-widget-id]:not([hidden])')].map(e => [e, e.getBoundingClientRect()]));
    change();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      before.forEach((rect, e) => {
        if (e.hidden || e === dragging) return;
        e.getAnimations().forEach(animation => animation.cancel());
        const after = e.getBoundingClientRect();
        e.animate([{transform: `translate(${rect.x-after.x}px, ${rect.y-after.y}px)`}, {transform: 'translate(0,0)'}], {duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)'});
      });
    }
    save();
  };
  function decorate(shell, id) {
    shell.dataset.widgetId = id;
    if (shell.dataset.dragReady) return;
    shell.dataset.dragReady = 'true';
    const controls = document.createElement('div');
    controls.className = 'home-widget-controls';
    controls.innerHTML = '<button type="button" aria-label="Удалить виджет"><img src="./assets/home/widget-close.svg" width="16" height="16" alt=""></button>';
    const removable = !['accounts', 'operations'].includes(id);
    if (removable) shell.append(controls);
    controls.addEventListener('click', event => {
      if (!removable || !event.target.closest('button')) return;
      animateMove(() => { shell.hidden = true; });
      add.focus();
    });
    shell.tabIndex = 0;
    shell.addEventListener('keydown', event => {
      if (!editing || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const siblings = [...grid.querySelectorAll('[data-widget-id]:not([hidden])')];
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      const next = siblings[siblings.indexOf(shell) + direction];
      if (next) animateMove(() => direction < 0 ? next.before(shell) : next.after(shell));
      shell.focus();
    });
    shell.addEventListener('dragstart', event => event.preventDefault());
    shell.addEventListener('pointerdown', event => {
      if (!editing || !shell.dataset.widgetId || event.button !== 0 || event.target.closest('.home-widget-controls, .home-widget-minimize')) return;
      pendingDrag = { shell, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
      shell.setPointerCapture(event.pointerId);
    });
    // Editing never follows a product link underneath the drag surface.
    shell.addEventListener('click', event => {
      if (editing && !event.target.closest('.home-widget-controls, .home-widget-minimize')) { event.preventDefault(); event.stopImmediatePropagation(); }
    }, true);
    shell.draggable = false;
  }
  decorate(grid.querySelector('.home-finance').parentElement, 'credits');
  decorate(grid.querySelector('.home-investments').parentElement, 'savings');
  // Hit-test fixed grid slots, not moving cards, to avoid oscillating swaps.
  function reorderAt(x, y) {
    if (!editing || !dragging) return;
    const index = dragSlots.findIndex(rect => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom);
    const siblings = [...grid.querySelectorAll('[data-widget-id]:not([hidden])')];
    const from = siblings.indexOf(dragging);
    if (index < 0 || index === from) return;
    const source = dragging;
    animateMove(() => index > from ? siblings[index].after(source) : siblings[index].before(source));
    places.forEach(place => place.remove());
    places = [];
    showPlace(dragSlots[index]);
  }
  function insert(item) {
    const existing = grid.querySelector(`[data-widget-id="${item.id}"]`);
    if (existing) { existing.hidden = false; grid.append(existing); return; }
    const shell = document.createElement('div');
    shell.className = 'home-card-hover-shell';
    shell.innerHTML = `<article class="home-added-widget"><h2>${item.title}</h2><p>${item.description}</p><div class="home-widget-placeholder" aria-label="Демонстрационный контент"><i></i><i></i><i></i></div></article>`;
    grid.append(shell);
    decorate(shell, item.id);
  }
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) {
      grid.querySelectorAll('[data-widget-id]').forEach(e => { e.hidden = !saved.includes(e.dataset.widgetId); });
      saved.forEach(id => {
      const item = catalog.find(item => item.id === id);
      if (item) insert(item);
      const shell = [...grid.querySelectorAll('[data-widget-id]')].find(e => e.dataset.widgetId === id);
      if (shell) grid.append(shell);
    });
    }
  } catch {}
  toggle.addEventListener('click', () => {
    editing = !editing;
    grid.classList.toggle('is-customizing', editing);
    grid.closest('.home-dashboard').classList.toggle('is-home-editing', editing);
    labelButton(toggle, editing ? 'done' : 'settings', editing ? 'Готово' : 'Настроить главную');
    toggle.setAttribute('aria-pressed', String(editing));
    primaryActions.forEach(button => { button.hidden = editing; });
    editButtons.forEach(button => { button.hidden = !editing; });
    grid.querySelectorAll('[data-widget-id]').forEach(e => { e.draggable = false; });
    save();
  });
  add.addEventListener('click', () => {
    const options = picker.querySelector('.home-widget-options');
    options.replaceChildren();
    catalog.forEach(item => {
      const button = document.createElement('button');
      button.type = 'button';
      button.disabled = !!grid.querySelector(`[data-widget-id="${item.id}"]:not([hidden])`);
      button.innerHTML = `<strong>${item.title}</strong><span>${button.disabled ? 'Уже добавлен' : item.description}</span>`;
      button.addEventListener('click', () => { insert(item); save(); picker.close(); add.focus(); });
      options.append(button);
    });
    picker.showModal();
  });
  picker.addEventListener('click', event => { if (event.target === picker) picker.close(); });

  const accounts = document.querySelector('.home-accounts');
  const operations = document.querySelector('.home-operations');
  const external = document.querySelector('.home-external-accounts').parentElement;
  const compactSummary = document.createElement('div');
  compactSummary.className = 'home-operations-compact-summary';
  compactSummary.innerHTML = '<strong>+9 720 ₽</strong><p>Разница за сентябрь</p><div class="home-operation-bars" role="img" aria-label="За сентябрь пришло 50 350 рублей, ушло 40 630 рублей"><div class="home-operation-bar"><span>Пришло</span><strong>50 350 ₽</strong><i style="--bar-width: 100%; --bar-color: #2ea866"></i></div><div class="home-operation-bar"><span>Ушло</span><strong>40 630 ₽</strong><i style="--bar-width: 80.7%; --bar-color: #ffb74c"></i></div></div>';
  operations.append(compactSummary);
  for (const [card, id] of [[accounts, 'accounts'], [operations, 'operations']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'home-widget-minimize';
    let shell = card.parentElement;
    if (id === 'operations') {
      shell = document.createElement('div');
      shell.className = 'home-operations-shell';
      card.before(shell);
      shell.append(card);
    }
    shell.classList.add('home-minimize-shell');
    shell.append(button);
    const anchor = document.createComment(`${id}-expanded-position`);
    shell.before(anchor);
    const applyCompact = compact => {
      shell.hidden = false;
      card.classList.toggle('is-widget-minimized', compact);
      shell.classList.toggle('is-widget-minimized-shell', compact);
      if (compact) {
        if (shell.parentElement !== grid) {
          if (id === 'accounts') grid.prepend(shell);
          else grid.append(shell);
        }
        decorate(shell, id);
        shell.draggable = false;
      } else {
        delete shell.dataset.widgetId;
        shell.draggable = false;
        anchor.after(shell);
      }
      button.setAttribute('aria-expanded', String(!compact));
      button.setAttribute('aria-label', compact ? 'Развернуть виджет' : 'Свернуть виджет');
      button.innerHTML = `<img src="./assets/home/widget-${compact ? 'expand' : 'collapse'}.svg" width="16" height="16" alt=""><span>${compact ? 'Развернуть' : 'Сжать'}</span>`;
      if (id === 'accounts') {
        external.hidden = compact;
        grid.closest('.home-dashboard').classList.toggle('has-compact-accounts', compact);
      }
    };
    resetDefaults.push(() => applyCompact(false));
    let compact = false;
    try { compact = localStorage.getItem(`iteration2-compact-${id}`) === 'true'; } catch {}
    applyCompact(compact);
    button.addEventListener('click', () => {
      compact = !card.classList.contains('is-widget-minimized');
      applyCompact(compact);
      save();
      try { localStorage.setItem(`iteration2-compact-${id}`, String(compact)); } catch {}
    });
  }
  try {
    const order = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(order)) order.forEach(id => {
      const shell = grid.querySelector(`[data-widget-id="${id}"]`);
      if (shell) grid.append(shell);
    });
  } catch {}
  reset.addEventListener('click', () => {
    animateMove(() => {
      resetDefaults.forEach(restore => restore());
      grid.querySelectorAll('[data-widget-id]').forEach(shell => {
        if (!['credits', 'savings'].includes(shell.dataset.widgetId)) shell.remove();
      });
      for (const id of ['credits', 'savings']) {
        const shell = grid.querySelector(`[data-widget-id="${id}"]`);
        shell.hidden = false;
        grid.append(shell);
      }
    });
    for (const storageKey of [key, 'iteration2-home-background', 'iteration2-home-role', 'iteration2-compact-accounts', 'iteration2-compact-operations']) {
      try { localStorage.removeItem(storageKey); } catch {}
    }
    delete document.querySelector('.desktop-app').dataset.homeRole;
  });
})();
