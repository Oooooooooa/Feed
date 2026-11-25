(() => {
  const assets = new URL('../assets/acquiring/', document.currentScript.src);
  const image = (name, className = '') => `<img class="${className}" src="${new URL(name, assets)}" alt="" width="24" height="24">`;
  const avatar = (name, tone = '') => `<span class="acquiring-avatar ${tone}">${image(name)}</span>`;
  const row = (icon, title, description, end = '', tone = '') => `<div class="acquiring-row">${avatar(icon, tone)}<div class="acquiring-row__copy"><p>${title}</p><small>${description}</small></div>${end}</div>`;
  const card = (title, content, className = '', all = false) => `<article class="acquiring-card ${className}"><header><h2>${title}</h2>${all ? '<button type="button" class="acquiring-link" data-acquiring-all>Все</button>' : ''}</header>${content}</article>`;
  const section = document.createElement('section');
  section.className = 'acquiring-dashboard';
  section.setAttribute('aria-label', 'Торговый эквайринг');
  section.hidden = true;
  const periods = ['1–4', '5–8', '9–12', '13–17', '18–21', '22–25', '26–30'];
  const values = [487480, 438550, 242146, 74747, 583291, 601002, 133134];
  const metrics = [
    ['income.svg', '+39%', '482 731', 'Поступления'],
    ['refund.svg', '+19%', '39 512', 'Возвраты'],
    ['crown.svg', '+56%', '8 309', 'Средний чек'],
    ['percent.svg', '+72%', '56', 'Доля рынка'],
  ];
  section.innerHTML = `
    <nav class="acquiring-tabs" role="tablist" aria-label="Разделы торгового эквайринга">
      ${['Главное', 'Операции', 'Устройства', 'Тарифы'].map((label, index) => `<button type="button" role="tab" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}" data-acquiring-tab="${index}">${label}</button>`).join('')}
    </nav>
    <article class="acquiring-card acquiring-revenue" data-acquiring-section="0">
      <div class="acquiring-revenue__heading"><div><p class="acquiring-revenue__amount">2 560 350 ₽</p><p>Выручка за период</p></div><span class="acquiring-period">Месяц · Все магазины</span></div>
      <div class="acquiring-chart" role="img" aria-label="Выручка за месяц по периодам: ${values.map((value, index) => `${periods[index]}: ${value.toLocaleString('ru-RU')} рублей`).join('; ')}">
        <span class="acquiring-chart__axis acquiring-chart__axis--top">800 000 ₽</span><span class="acquiring-chart__axis">400 000 ₽</span>
        ${values.map((value, index) => `<div class="acquiring-chart__column"><span style="--bar-height:${value / 800000 * 100}%" title="${value.toLocaleString('ru-RU')} ₽"></span><small>${periods[index]}</small></div>`).join('')}
      </div>
      <div class="acquiring-metrics">${metrics.map(([icon, change, amount, title], index) => `<div class="acquiring-metric"><div>${avatar(icon)}<span class="acquiring-badge ${index === 1 ? 'acquiring-badge--warm' : ''}">${change}</span></div><strong>${amount}</strong><p>${title}</p></div>`).join('')}</div>
    </article>
    ${card('Операции за сегодня', `<div class="acquiring-flows"><span>−128 866 ₽</span><span>+164 339 ₽</span></div><div class="acquiring-flow-bar"></div><div class="acquiring-rows">
      ${row('briefcase.svg', 'ИП Борисов Логистика и Сервис', 'Рублевый счет · Перевод собственных средств на счет. НДС не облагается', '<div class="acquiring-row__end"><p>−35 000 ₽</p><small>2 декабря</small></div>', 'acquiring-avatar--teal')}
      ${row('briefcase.svg', 'ИП Сорокина Дизайн и Реклама', 'Рублевый счет · Перевод собственных средств на счет. НДС не облагается', '<div class="acquiring-row__end"><p class="acquiring-positive">+58 000 ₽</p><small>29 ноября</small></div>', 'acquiring-avatar--rose')}
      ${row('briefcase.svg', 'ИП Крылов Торговые Решения', 'Рублевый счет · Перевод собственных средств на счет. НДС не облагается', '<div class="acquiring-row__end"><p class="acquiring-positive">+16 000 ₽</p><small>24 ноября</small></div>', 'acquiring-avatar--slate')}
    </div>`, 'acquiring-operations', true)}
    <div class="acquiring-pair">
      ${card('Пакетная схема', '<p>В нее входит комиссия за операции<br>по карте и через Pay-сервисы<br>на терминалах</p><div class="acquiring-package__remaining"><span>Осталось 1 479,65 ₽</span><span>из 1500 ₽</span></div><div class="acquiring-package__bar"><span></span></div>', 'acquiring-package')}
      ${card('Марина Иванова', `${image('manager.png', 'acquiring-manager__photo')}<p class="acquiring-secondary">Ваш менеджер уже на связи,<br>ответит за минуту</p><div class="acquiring-rows">${row('chat.svg', 'Написать в чат', 'Ответит за минуту')}${row('phone.svg', 'Заказать звонок', 'Перезвонит в течение 10 минут')}</div>`, 'acquiring-manager')}
    </div>
    ${card('Комиссии за операции', `<div class="acquiring-rows">${row('sbp.svg', '0,8%–1,2%', 'Через СБП', '<span class="acquiring-chevron">›</span>')}${row('phone.svg', '3,79%', 'Через Pay to phone', '<span class="acquiring-chevron">›</span>')}${row('paypass.svg', '1,79%', 'Через T-Pay не на терминалах', '<span class="acquiring-chevron">›</span>')}</div>`, 'acquiring-fees')}
    <div class="acquiring-pair">
      ${card('Онлайн-магазины', `<div class="acquiring-rows">${row('market.png', 'Яндекс–маркет', 'market.yandex.ru', '', 'acquiring-avatar--logo')}${row('food.png', 'Яндекс Еда', 'lavka.yandex.ru', '', 'acquiring-avatar--logo')}${row('ozon.png', 'Озон', 'ozon.ru', '', 'acquiring-avatar--logo')}</div>`, 'acquiring-shops', true)}
      ${card('Точки и устройства', `<div class="acquiring-rows">${row('pin.svg', 'Технопарк на Ленина 24', '6 устройств')}${row('pin.svg', 'Цифровой Мастер на Пушкина', '2 устройства')}${row('pin.svg', 'Гаджет Хаб на Садовой 12', '1 устройство')}</div>`, 'acquiring-devices', true)}
    </div>`;
  document.querySelector('[data-other-content]').before(section);
  const app = document.querySelector('.desktop-app');
  const description = document.createElement('p');
  description.className = 'acquiring-header-description';
  description.textContent = 'Главное';
  document.querySelector('.product-header__title').after(description);
  const tabs = [...section.querySelectorAll('[data-acquiring-tab]')];
  const groups = [null, ['acquiring-operations'], ['acquiring-shops', 'acquiring-devices'], ['acquiring-package', 'acquiring-fees']];
  function selectTab(index) {
    tabs.forEach((tab, position) => {
      tab.setAttribute('aria-selected', String(position === index));
      tab.tabIndex = position === index ? 0 : -1;
    });
    description.textContent = tabs[index].textContent;
    section.querySelectorAll('.acquiring-card').forEach(card => {
      card.hidden = index !== 0 && !groups[index].some(name => card.classList.contains(name));
    });
    section.querySelectorAll('.acquiring-pair').forEach(pair => {
      pair.hidden = [...pair.children].every(card => card.hidden);
    });
  }
  tabs.forEach((button, index) => {
    button.addEventListener('click', () => selectTab(index));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectTab(next);
      tabs[next].focus();
    });
  });
  const control = section.querySelector('.acquiring-tabs');
  const header = document.querySelector('.app-topbar');
  let scrollFrame = 0;
  function syncControlVisibility() {
    scrollFrame = 0;
    const obscured = !section.hidden && control.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom;
    const value = String(obscured);
    if (app.dataset.acquiringControlHidden !== value) app.dataset.acquiringControlHidden = value;
  }
  function scheduleControlVisibility() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(syncControlVisibility);
  }
  document.addEventListener('scroll', scheduleControlVisibility, {passive: true, capture: true});
  window.addEventListener('resize', scheduleControlVisibility, {passive: true});
  new ResizeObserver(scheduleControlVisibility).observe(control);
  const syncPage = () => {
    app.dataset.acquiringPage = String(!section.hidden);
    scheduleControlVisibility();
  };
  new MutationObserver(syncPage).observe(section, {attributes: true, attributeFilter: ['hidden']});
  syncPage();
  section.querySelectorAll('[data-acquiring-all]').forEach(button => button.addEventListener('click', () => {
    const target = button.closest('.acquiring-card');
    target.scrollIntoView({behavior: 'smooth', block: 'start'});
  }));
})();
