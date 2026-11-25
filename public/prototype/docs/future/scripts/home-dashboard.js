(() => {
  const operationsWidget = document.querySelector('[data-home-content] .home-operations');
  if (!operationsWidget) return;

  const searchToolbar = document.createElement('div');
  searchToolbar.className = 'home-search-toolbar';
  const operationSearch = operationsWidget.querySelector('.home-operation-search');
  operationSearch.before(searchToolbar);
  searchToolbar.append(operationSearch);
  const operationsHeading = operationsWidget.querySelector('.home-card__header');
  const statusTabs = operationsWidget.querySelector('.home-status-tabs');
  const toolbar = document.createElement('div');
  toolbar.className = 'home-pinned-toolbar';
  operationsHeading.before(toolbar);
  toolbar.append(operationsHeading, statusTabs, searchToolbar);

  const empty = operationsWidget.querySelector('.home-empty');
  let groups = [...operationsWidget.querySelectorAll(':scope > .home-day')];
  let rows = groups.flatMap(group => [...group.querySelectorAll('.home-operation')]);
  for (const row of rows) {
    const description = row.querySelector('.home-operation__copy small').textContent.trim();
    const amount = row.querySelector('.home-operation__amount p').textContent;
    row.dataset.operationCategory = description.split(' · ', 1)[0];
    row.dataset.operationAmountValue = amount.replace(/[^\d,.]/g, '').replace(',', '.');
  }
  const typeButtons = [...operationsWidget.querySelectorAll('[data-operation-filter]')];
  const statusButtons = [...statusTabs.querySelectorAll('[data-operation-status]')];
  const defaultStatus = statusButtons.find(button => button.getAttribute('aria-pressed') === 'true');
  const dashboard = operationsWidget.closest('.home-dashboard');
  const favorite = operationsWidget.querySelector('.home-favorite');
  const filters = operationsWidget.querySelector('.home-operation-filters');
  const typeFilters = typeButtons[0].closest('.home-segmented');
  const extraFilters = filters.querySelector('.operations-extra-filters');
  const workFilters = filters.querySelector('[data-operation-work-filters]');
  const workStatusButtons = [...workFilters.querySelectorAll('[data-operation-work-status]')];
  let kind = 'all';
  let status = defaultStatus.dataset.operationStatus;
  let workStatus = 'signature';
  let section = 'operations';
  let isOld = dashboard.dataset.accountLayout === 'old';
  let query = '';
  let facets = {
    from: '', to: '', accounts: [], counterparties: [], categories: [],
    minAmount: null, maxAmount: null, favoriteOnly: false,
  };
  let reservedHeight = 0;

  function updateCount(button, value) {
    const count = button.querySelector('[data-operation-count]');
    count.textContent = String(value);
    count.hidden = value === 0;
  }

  function updateCardSurface() {
    if (!reservedHeight || operationsWidget.classList.contains('is-widget-minimized')) return;
    const last = groups.findLast(group => !group.hidden) ?? empty;
    const end = last.getBoundingClientRect().bottom - operationsWidget.getBoundingClientRect().top;
    const padding = parseFloat(getComputedStyle(operationsWidget).paddingBottom);
    operationsWidget.style.setProperty('--operations-surface-height', `${end + padding}px`);
  }

  function filterOperations() {
    const isOldDrafts = isOld && section === 'draft';
    const isOldWork = isOld && section === 'work';
    const showOperationFilters = !isOldDrafts && !isOldWork;
    const onlyFavorites = isOld ? facets.favoriteOnly : favorite.getAttribute('aria-pressed') === 'true';
    const accounts = isOld ? [] : facets.accounts;
    const categories = isOld ? facets.categories : [];
    const minAmount = isOld ? facets.minAmount : null;
    const maxAmount = isOld ? facets.maxAmount : null;
    const statusChanged = !isOld && status !== defaultStatus.dataset.operationStatus;
    const filtered = !!query || onlyFavorites || statusChanged
      || section !== 'operations' || kind !== 'all'
      || !!facets.from || accounts.length > 0 || facets.counterparties.length > 0
      || categories.length > 0 || minAmount !== null || maxAmount !== null;
    if (filtered && !reservedHeight) {
      // Keep the dashboard's sticky and grid measurements stable as results disappear.
      reservedHeight = operationsWidget.offsetHeight;
      if (reservedHeight) {
        operationsWidget.style.setProperty('--operations-layout-height', `${reservedHeight}px`);
        operationsWidget.classList.add('operations-layout-held');
      }
    } else if (!filtered && reservedHeight) {
      reservedHeight = 0;
      operationsWidget.classList.remove('operations-layout-held');
      operationsWidget.style.removeProperty('--operations-layout-height');
      operationsWidget.style.removeProperty('--operations-surface-height');
    }

    statusTabs.hidden = isOld;
    favorite.hidden = isOld;
    searchToolbar.hidden = !showOperationFilters;
    filters.hidden = isOldDrafts;
    typeFilters.hidden = isOldWork;
    extraFilters.hidden = isOldWork;
    workFilters.hidden = !isOldWork;
    const oldSectionStatuses = {operations: 'completed', draft: 'draft', work: workStatus};
    const activeStatus = isOld ? oldSectionStatuses[section] : status;
    const byStatus = new Map();
    let totalForKind = 0;
    let hasRowsWithStatus = false;

    for (const row of rows) {
      const rowStatus = row.dataset.operationState ?? 'completed';
      const rowKind = row.dataset.operationKind;
      const matchesSearch = row.textContent.toLocaleLowerCase('ru').includes(query)
        || row.dataset.operationAccountNumber?.includes(query);
      const matchesFavorite = !onlyFavorites || row.dataset.operationFavorite === 'true';
      const date = row.closest('.home-day').dataset.operationDate;
      const matchesDate = !facets.from || (date >= facets.from && date <= facets.to);
      const matchesAccount = !accounts.length || accounts.includes(row.dataset.operationAccountNumber);
      const matchesCounterparty = !facets.counterparties.length || facets.counterparties.includes(row.dataset.operationCounterparty);
      const matchesCategory = !categories.length || categories.includes(row.dataset.operationCategory);
      const amount = Number(row.dataset.operationAmountValue);
      const matchesAmount = (minAmount === null || amount >= minAmount) && (maxAmount === null || amount <= maxAmount);
      const eligible = matchesSearch && matchesFavorite && matchesDate && matchesAccount && matchesCounterparty
        && matchesCategory && matchesAmount;
      const matchesStatus = activeStatus === 'all' || rowStatus === activeStatus;
      hasRowsWithStatus ||= matchesStatus;
      const matchesKind = kind === 'all' || rowKind === kind;
      const matchesFilters = !showOperationFilters || (eligible && matchesKind);

      if (matchesFilters) {
        byStatus.set(rowStatus, (byStatus.get(rowStatus) ?? 0) + 1);
        totalForKind++;
      }
      row.hidden = !(matchesFilters && matchesStatus);
    }

    for (const button of statusButtons) {
      const key = button.dataset.operationStatus;
      updateCount(button, key === 'all' ? totalForKind : (byStatus.get(key) ?? 0));
    }
    for (const group of groups) {
      group.hidden = !group.querySelector('.home-operation:not([hidden])');
    }
    empty.hidden = rows.some(row => !row.hidden);
    if (!empty.hidden) {
      let message = 'Операции не найдены';
      if (isOldDrafts) {
        message = 'Здесь будут черновики';
      } else if (activeStatus === 'signature' && !hasRowsWithStatus) {
        message = 'Здесь будут платежи на подпись';
      } else if (isOldWork && activeStatus === 'queued') {
        message = 'Здесь будут платежи в очереди';
      }
      if (empty.dataset.operationEmptyMessage !== message) {
        empty.dataset.operationEmptyMessage = message;
        empty.dispatchEvent(new CustomEvent('operations-empty-message', {detail: message}));
      }
    }
    updateCardSurface();
  }

  function bindSelection(buttons, select) {
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
        select(button);
        filterOperations();
      });
    }
  }

  bindSelection(typeButtons, button => { kind = button.dataset.operationFilter; });
  bindSelection(statusButtons, button => { status = button.dataset.operationStatus; });
  bindSelection(workStatusButtons, button => { workStatus = button.dataset.operationWorkStatus; });
  document.addEventListener('account-layout-change', () => {
    const oldLayout = dashboard.dataset.accountLayout === 'old';
    if (isOld === oldLayout) return;
    isOld = oldLayout;
    section = 'operations';
    filters.scrollLeft = 0;
    filterOperations();
  });
  operationsWidget.addEventListener('operations-section', event => {
    if (!isOld) return;
    section = event.detail;
    filterOperations();
  });
  operationSearch.addEventListener('input', event => {
    if (event.target.type !== 'search') return;
    query = event.target.value.trim().toLocaleLowerCase('ru');
    filterOperations();
  });
  operationsWidget.addEventListener('operations-facets', event => {
    facets = event.detail;
    filterOperations();
  });
  favorite.addEventListener('click', () => {
    favorite.setAttribute('aria-pressed', String(favorite.getAttribute('aria-pressed') !== 'true'));
    filterOperations();
  });

  let drag = null;
  let dragged = false;
  filters.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    if (isOld || event.pointerType === 'touch' || filters.scrollWidth <= filters.clientWidth) return;
    drag = {id: event.pointerId, x: event.clientX, scroll: filters.scrollLeft};
  });
  window.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!(event.buttons & 1)) {
      stopDrag(event);
      return;
    }
    const distance = event.clientX - drag.x;
    if (!dragged && Math.abs(distance) < 5) return;
    if (!dragged) {
      dragged = true;
      filters.classList.add('operations-filters-dragging');
    }
    filters.scrollLeft = drag.scroll - distance;
  });
  function stopDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    filters.classList.remove('operations-filters-dragging');
  }
  window.addEventListener('pointerup', stopDrag);
  window.addEventListener('pointercancel', stopDrag);
  filters.addEventListener('dragstart', event => event.preventDefault());
  filters.addEventListener('click', event => {
    if (!dragged || event.detail === 0) return;
    dragged = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  const surfaceObserver = new ResizeObserver(() => requestAnimationFrame(updateCardSurface));
  for (const element of [operationsWidget, filters, ...groups, empty]) surfaceObserver.observe(element);
  operationsWidget.addEventListener('operations-feed-change', () => {
    groups.forEach(group => surfaceObserver.unobserve(group));
    groups = [...operationsWidget.querySelectorAll(':scope > .home-day')];
    rows = groups.flatMap(group => [...group.querySelectorAll('.home-operation')]);
    groups.forEach(group => surfaceObserver.observe(group));
    filterOperations();
  });
  filterOperations();
})();
