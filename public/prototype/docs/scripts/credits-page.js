(() => {
  const app = document.querySelector('.desktop-app');
  const assets = new URL('../assets/credits/', document.currentScript.src);
  const image = (name, className = '') => `<img class="${className}" src="${new URL(name, assets)}" loading="lazy" decoding="async" alt="">`;
  const navigate = page => app.dispatchEvent(new CustomEvent('prototype-navigate', { detail: { page } }));
  const row = (title, description, avatar, action = '') => `<div class="credits-row">${avatar}<div class="credits-row__copy"><strong>${title}</strong><small>${description}</small></div>${action}</div>`;
  const avatar = name => `<span class="credits-avatar">${image(name)}</span>`;
  const header = title => `<header class="credits-card__header"><h2>${title}</h2></header>`;
  const activeCredits = [
    ['−306 000,00 ₽', 'Оборотный кредит'],
    ['−2 760 000,04 ₽', 'Кредит на длительный срок'],
    ['−1 200 000,00 ₽', 'Инвестиционный кредит'],
    ['−780 000,00 ₽', 'Кредитная линия'],
  ];
  const payments = Array.from({ length: 3 }, () => row('215 500 ₽', 'Оборотный кредит', '<span class="credits-date"><strong>24</strong><small>июн</small></span>', '<button class="credits-pay" type="button">Внести</button>')).join('');
  const faqs = ['Как улучшить условия', 'Как улучшить условия по кредиту', 'Как работает кредитный лимит'];
  const details = ['Документы', 'Залоги', 'Дополнительная информация'];
  const groups = [
    { title: 'Одобрили для вас', approved: true, items: [
      { title: 'Кредитная линия на госконтракт', description: 'До 5 лет · Без залога', amount: '10 000 000 ₽', asset: 'approved-contract.png', x: 24, y: 164, w: 277, h: 212 },
      { title: 'Возобновляемая кредитная линия', description: 'До 5 лет · Без залога', amount: '5 000 000 ₽', asset: 'approved-line.png', x: 24, y: 176, w: 276, h: 212 },
    ] },
    { title: 'Пополнение оборотов', items: [
      { title: 'Кредитная карта', description: 'Платите, только когда берете деньги', asset: 'credit-card.png', x: 0, y: 149, w: 325, h: 345 },
      { title: 'Факторинг', description: 'Получите деньги за поставленные товары или услуги до оплаты от клиентов', asset: 'factoring.png', x: 0, y: 162, w: 324, h: 237, crop: 'factoring' },
    ] },
    { title: 'Инвестиции', items: [
      { title: 'Кредит на длительный срок', description: 'Для крупных трат: строительства, открытия новых точек или закупки оборудования', asset: 'long-term.png', x: 16, y: 160, w: 330, h: 242 },
      { title: 'Лизинг', description: 'Авто, спецтехники, оборудования и недвижимости', asset: 'leasing.png', x: 26.5, y: 172, w: 276, h: 212 },
    ] },
    { title: 'Целевые продукты', items: [
      { title: 'Кредитная линия на госконтракт', description: 'По 44-ФЗ и 223-ФЗ', asset: 'government.png', x: 16, y: 151, w: 292, h: 225 },
      { title: 'Кредитная линия под строительство', description: 'Финансируем поэтапно — деньги на счет по мере готовности работ', asset: 'construction.png', x: 23, y: 170, w: 279, h: 214 },
    ] },
    { title: 'Гарантии', items: [
      { title: 'Банковские гарантии', description: 'Выдадим за 24 часа — даже при срочных тендерах', asset: 'guarantee.png', x: 1, y: 152, w: 323, h: 238, crop: 'guarantee' },
      { title: 'Страхование', description: 'Подберем программу под ваш вид деятельности', asset: 'insurance.png', x: -12, y: 157, w: 349, h: 245, crop: 'insurance' },
    ] },
  ];
  const page = document.createElement('section');
  page.className = 'credits-page';
  page.setAttribute('aria-label', 'Все кредиты');
  page.hidden = true;
  page.innerHTML = `<div class="credits-columns" data-column-scroll hidden>
    <div class="credits-left" data-scroll-column>
      <article class="credits-card credits-payments"><header class="credits-card__header"><h2>Ближайшие платежи</h2><button type="button" class="credits-link" data-credits-payments>Все</button></header><div class="credits-rows">${payments}</div></article>
      <article class="credits-card credits-applications">${header('Заявки')}<button type="button" class="credits-disclosure" data-credits-application="sign">${avatar('sign.svg')}<span class="credits-row__copy"><strong>К подписанию</strong><small>Оборотный кредит</small></span></button><button type="button" class="credits-disclosure" data-credits-application="processing">${avatar('processing.svg')}<span class="credits-row__copy"><strong>В обработке</strong><small>Кредитная линия под госконтракт</small></span></button></article>
      <article class="credits-card credits-faq">${header('Ответы на вопросы')}${faqs.map((text, i) => `<button type="button" class="credits-disclosure" data-credits-faq="${i}">${avatar('question.svg')}<span>${text}</span>${image('chevron.svg', 'credits-chevron')}</button>`).join('')}</article>
      <article class="credits-card credits-details">${header('Детали')}${details.map((text, i) => `<button type="button" class="credits-disclosure" data-credits-details="${i}"><span>${text}</span>${image('chevron.svg', 'credits-chevron')}</button>`).join('')}</article>
    </div>
    <div class="credits-right" data-scroll-column><article class="credits-card credits-active">${header('Ваши кредиты')}${activeCredits.map(([amount, name]) => `<button type="button" class="credits-disclosure" data-credits-active>${row(amount, name, `<span class="credits-avatar credits-avatar--blue">${image('cash.svg')}</span>`)}</button>`).join('')}</article></div>
    </div>`;
  document.querySelector('[data-other-content]').before(page);
  const right = page.querySelector('.credits-right');
  groups.forEach((group, groupIndex) => {
    if (groupIndex === 1) {
      const heading = document.createElement('h2');
      heading.className = 'credits-available';
      heading.textContent = 'Еще доступно';
      right.append(heading);
    }
    const section = document.createElement('section');
    section.className = `credits-offers${group.approved ? ' credits-offers--approved' : ''}`;
    section.innerHTML = `<h2>${group.title}</h2><div class="credits-offer-grid"></div>`;
    group.items.forEach(product => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'credits-offer';
      const displayTitle = group.approved ? product.title.replace(product.asset === 'approved-contract.png' ? ' на госконтракт' : ' кредитная линия', product.asset === 'approved-contract.png' ? '<br>на госконтракт' : '<br>кредитная линия') : product.title;
      tile.innerHTML = `<span class="credits-offer__copy"><strong>${displayTitle}</strong><span>${product.description}</span>${product.amount ? `<b>${product.amount}</b>` : ''}</span><span class="credits-offer__picture${product.crop ? ` credits-offer__picture--${product.crop}` : ''}" style="--picture-x:${product.x / 324 * 100}%;--picture-y:${product.y}px;--picture-width:${product.w / 324 * 100}%;--picture-ratio:${product.w} / ${product.h}">${image(product.asset)}</span>`;
      tile.addEventListener('click', () => showInfo(product.title, `${product.description}${product.amount ? `. Одобренный лимит: ${product.amount}` : ''}.`, true));
      section.querySelector('.credits-offer-grid').append(tile);
    });
    right.append(section);
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'savings-dialog credits-dialog';
  dialog.innerHTML = '<button type="button" class="savings-dialog__close" aria-label="Закрыть">×</button><h2></h2><div class="credits-dialog__body"></div>';
  document.body.append(dialog);
  dialog.querySelector('.savings-dialog__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.documentElement.classList.remove('credits-dialog-open'));
  const outside = event => { const r = dialog.getBoundingClientRect(); return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom; };
  let outsideDown = false;
  dialog.addEventListener('pointerdown', event => { outsideDown = event.target === dialog && outside(event); });
  dialog.addEventListener('click', event => { if (outsideDown && event.target === dialog && outside(event)) dialog.close(); });
  function showInfo(title, text, more = false) {
    dialog.querySelector('h2').textContent = title;
    const body = dialog.querySelector('.credits-dialog__body');
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    body.replaceChildren(paragraph);
    if (more) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'savings-primary';
      button.textContent = 'Подробнее';
      button.addEventListener('click', () => { dialog.close(); navigate('financing'); });
      body.append(button);
    }
    document.documentElement.classList.add('credits-dialog-open');
    dialog.showModal();
  }
  page.querySelectorAll('.credits-pay').forEach(button => button.addEventListener('click', () => {
    const form = document.createElement('form');
    form.innerHTML = '<label>Сумма платежа<input type="number" min="1" step="0.01" value="215500" required></label><p>В прототипе платёж не отправляется.</p><button type="submit" class="savings-primary">Готово</button>';
    form.addEventListener('submit', event => { event.preventDefault(); dialog.close(); });
    dialog.querySelector('h2').textContent = 'Внести платёж';
    dialog.querySelector('.credits-dialog__body').replaceChildren(form);
    document.documentElement.classList.add('credits-dialog-open');
    dialog.showModal();
  }));
  page.querySelector('[data-credits-payments]').addEventListener('click', () => showInfo('Ближайшие платежи', '24 июня — 215 500 ₽ по каждому из трёх оборотных кредитов.'));
  page.querySelectorAll('[data-credits-application]').forEach(button => button.addEventListener('click', () => showInfo(button.querySelector('strong').textContent, button.dataset.creditsApplication === 'sign' ? 'Заявка на оборотный кредит готова к подписанию. Подписание в прототипе не подключено.' : 'Заявка на кредитную линию под госконтракт находится в обработке.')));
  page.querySelectorAll('[data-credits-faq]').forEach(button => button.addEventListener('click', () => showInfo(faqs[Number(button.dataset.creditsFaq)], ['Условия зависят от оборотов компании и истории погашения. Обсудить индивидуальное предложение можно с менеджером.', 'Доступные условия можно посмотреть в предложении банка. Изменения оформляются после согласования с менеджером.', 'Доступный кредитный лимит отображается на странице кредита. Использованная сумма и погашения учитываются отдельно.'][Number(button.dataset.creditsFaq)])));
  page.querySelectorAll('[data-credits-details]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.creditsDetails);
    if (index === 0) navigate('financing-documents');
    else showInfo(details[index], index === 1 ? 'Сведения об обеспечении содержатся в документах по кредиту.' : 'Подробные условия доступны в документах по кредиту и у вашего менеджера.');
  }));
  page.querySelectorAll('[data-credits-active]').forEach(button => button.addEventListener('click', () => navigate('financing')));
  const columns = page.querySelector('.credits-columns');
  let headingFrame = 0;
  function syncHeading() {
    headingFrame = 0;
    const compact = !page.hidden && columns.getBoundingClientRect().top <= document.querySelector('.app-topbar').getBoundingClientRect().bottom;
    app.dataset.creditsHeaderCompact = String(compact);
  }
  function scheduleHeading() {
    if (!headingFrame) headingFrame = requestAnimationFrame(syncHeading);
  }
  document.addEventListener('scroll', scheduleHeading, { passive: true, capture: true });
  window.addEventListener('resize', scheduleHeading, { passive: true });
  function sync() {
    const active = app.dataset.currentPage === 'credits';
    app.dataset.creditsPage = String(active);
    page.hidden = !active;
    columns.hidden = !active;
    scheduleHeading();
    if (!active && dialog.open) dialog.close();
  }
  new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ['data-current-page'] });
  sync();
  document.dispatchEvent(new CustomEvent('prototype-column-scroll-connect', { detail: { stage: columns } }));
})();
