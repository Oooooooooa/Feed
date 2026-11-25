(() => {
  const home = document.querySelector('.site-nav__cluster > [data-page="home"]');
  const branch = document.createElement('div');
  branch.className = 'nav-branch new-home-branch';
  home.before(branch);
  branch.append(home);
  const submenu = document.createElement('div');
  submenu.className = 'nav-submenu new-home-submenu';
  for (const [page, title] of [
    ['payments', 'Платежи'], ['tariffs', 'Тарифы'], ['reputation', 'Репутация'],
    ['counterparties', 'Контрагенты'], ['foreign-trade', 'ВЭД'], ['limits', 'Лимиты'],
  ]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'nav-item nav-item--sub';
    button.dataset.page = page;
    const label = document.createElement('span');
    label.className = 'nav-item__label';
    label.textContent = title;
    button.append(label);
    submenu.append(button);
  }
  branch.append(submenu);
})();
