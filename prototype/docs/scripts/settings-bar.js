(() => {
  const bar = document.querySelector('.display-settings-bar');
  if (!bar) return;
  bar.hidden = true;

  const labels = [
    ['data-account-layout', 'Главная'],
    ['data-credit-layout', 'Кредиты'],
    ['data-nav-structure-mode', 'Меню'],
    ['data-account-size', 'Номер счета'],
    ['data-header-alignment', 'Заголовок'],
    ['data-accounts-page', 'Страница счетов'],
  ];

  bar.querySelectorAll('.prototype-iteration-label').forEach(label => label.remove());
  labels.forEach(([attribute, label]) => {
    const group = bar.querySelector(`[${attribute}]`)?.closest('.prototype-mode-switch');
    if (group) group.dataset.settingLabel = label;
  });
  bar.querySelectorAll('.prototype-mode-switch').forEach(group => {
    const buttons = [...group.querySelectorAll('button.prototype-mode-pill')];
    if (!buttons.length) return;
    const select = document.createElement('select');
    select.className = 'prototype-setting-select';
    group.style.setProperty('--setting-label-width', `${Math.max(76, (group.dataset.settingLabel || '').length * 6 + 8)}px`);
    select.setAttribute('aria-label', group.dataset.settingLabel || group.getAttribute('aria-label') || 'Настройка');
    buttons.forEach((button, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = button.textContent.trim();
      select.append(option);
      button.setAttribute('tabindex', '-1');
    });
    const syncSelect = () => {
      const index = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
      if (index >= 0) select.value = String(index);
    };
    select.addEventListener('change', () => {
      buttons[Number(select.value)].click();
      syncSelect();
    });
    group.append(select);
    group.classList.add('prototype-setting-dropdown');
    syncSelect();
    new MutationObserver(syncSelect).observe(group, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  });
  const toggles = document.createElement('div');
  toggles.className = 'prototype-setting-toggles';
  toggles.dataset.settingLabel = 'Дополнительно';
  const checkboxes = bar.querySelectorAll('.prototype-checkbox');
  if (checkboxes.length) {
    checkboxes[0].before(toggles);
    toggles.append(...checkboxes);
  }

  const assets = new URL('../assets/topbar/', document.currentScript.src);
  bar.id = 'prototype-settings-bar';
  const dock = document.createElement('div');
  dock.className = 'prototype-floating-actions';
  dock.setAttribute('role', 'group');
  dock.setAttribute('aria-label', 'Чат и настройки');
  const settingsButton = document.createElement('button');
  settingsButton.type = 'button';
  settingsButton.className = 'prototype-floating-button prototype-floating-button--settings';
  settingsButton.setAttribute('aria-label', 'Показать настройки');
  settingsButton.setAttribute('aria-controls', bar.id);
  settingsButton.setAttribute('aria-expanded', 'false');
  settingsButton.title = 'Показать настройки';
  settingsButton.hidden = false;
  settingsButton.innerHTML = '<img width="24" height="24" alt="">';
  settingsButton.firstElementChild.src = new URL('flicky-settings.svg', assets).href;
  const chat = document.createElement('button');
  chat.type = 'button';
  chat.className = 'prototype-floating-button prototype-floating-button--chat';
  chat.setAttribute('aria-label', 'Чат');
  chat.title = 'Чат';
  chat.innerHTML = '<img width="24" height="24" alt="">';
  chat.firstElementChild.src = new URL('flicky-chat.svg', assets).href;
  dock.append(settingsButton, chat);
  document.body.append(dock);

  const hide = document.createElement('button');
  hide.type = 'button';
  hide.className = 'settings-visibility-button';
  hide.setAttribute('aria-label', 'Скрыть настройки');
  hide.title = 'Скрыть настройки';
  hide.innerHTML = '<img width="24" height="24" alt="">';
  hide.firstElementChild.src = new URL('../account/eye-exact.svg', assets).href;
  bar.append(hide);
  new ResizeObserver(() => {
    const space = bar.hidden ? 32 : bar.offsetHeight + 32;
    document.documentElement.style.setProperty('--settings-panel-space', `${space}px`);
  }).observe(bar);
  hide.addEventListener('click', () => {
    bar.hidden = true;
    settingsButton.hidden = false;
    settingsButton.setAttribute('aria-expanded', 'false');
    settingsButton.focus({ preventScroll: true });
  });
  settingsButton.addEventListener('click', () => {
    bar.hidden = false;
    settingsButton.hidden = true;
    settingsButton.setAttribute('aria-expanded', 'true');
    hide.focus({ preventScroll: true });
  });
})();
