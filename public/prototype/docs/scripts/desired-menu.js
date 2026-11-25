(() => {
  const nav = document.querySelector('.site-nav');
  const assets = new URL('../assets/nav/', document.currentScript.src);
  const menu = document.createElement('div');
  menu.className = 'desired-menu';
  const items = [
    ['home', 'Главная', 'home', 'home'],
    ['payments', 'Платежи', 'payments', 'payments'],
    ['tariffs', 'Тарифы', 'tariffs', 'services'],
    ['reputation', 'Репутация', 'reputation', 'services'],
    ['counterparties', 'Контрагенты', 'counterparties', 'services'],
    ['credits', 'Кредиты', 'credits', 'finance'],
    ['acceptance', 'Торговый эквайринг', 'acquiring', 'acceptance'],
    ['investments', 'Инвестиции', 'investments', 'deposits'],
    ['payroll', 'Зарплатный проект', 'payroll', 'services'],
    ['all-services', 'Все сервисы', 'services', 'services'],
  ];
  for (const [page, title, icon, tone] of items) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `nav-item nav-item--tone-${tone}`;
    button.dataset.page = page;
    // Load both variants once; CSS switches them in the same frame as selection.
    button.innerHTML = `<span class="nav-item__icon" aria-hidden="true"><img class="nav-icon--default" src="${new URL(`desired-${icon}.svg`, assets)}" width="24" height="24" alt=""><img class="nav-icon--primary" src="${new URL(`desired-${icon}-primary.svg`, assets)}" width="24" height="24" alt=""></span><span class="nav-item__label">${title}</span>`;
    menu.append(button);
  }
  nav.append(menu);
})();
