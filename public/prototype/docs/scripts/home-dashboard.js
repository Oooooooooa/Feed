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
  const defaultStatusId = status;
  let workStatus = 'signature';
  let section = 'operations';
  let isOld = dashboard.dataset.accountLayout === 'old';
  const isNew = () => !isOld && operationsWidget.dataset.operationFeedLayout !== 'future';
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

  const dayAmountFormatter = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const monthSummary = document.createElement('section');
  monthSummary.className = 'operations-month-summary';
  monthSummary.hidden = true;
  const monthHeading = document.createElement('h3');
  const monthTitle = document.createElement('span');
  monthTitle.className = 'operations-medium-text';
  monthHeading.className = 'operations-month-heading';
  const monthToggle = document.createElement('button');
  monthToggle.type = 'button';
  monthToggle.className = 'operations-month-toggle';
  monthToggle.setAttribute('aria-expanded', 'true');
  monthHeading.append(monthTitle, monthToggle);
  monthSummary.append(monthHeading);
  (groups[0] ?? empty).before(monthSummary);

  const monthNames = [
    'январе', 'феврале', 'марте', 'апреле', 'мае', 'июне',
    'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре',
  ];

  function updateTotals(heading, visibleRows, period) {
    let totals = heading.querySelector('.operations-day-totals');
    if (!totals) {
      totals = document.createElement('span');
      totals.className = 'operations-day-totals';
      heading.append(totals);
    }

    const kopecks = {expense: 0, income: 0};
    for (const row of visibleRows) {
      const kind = row.dataset.operationKind;
      const amount = Number(row.dataset.operationAmountValue);
      if ((kind === 'expense' || kind === 'income') && Number.isFinite(amount)) {
        kopecks[kind] += Math.round(amount * 100);
      }
    }

    const expenses = document.createElement('span');
    const income = document.createElement('span');
    expenses.textContent = `−${dayAmountFormatter.format(kopecks.expense / 100)} ₽`;
    income.textContent = `+${dayAmountFormatter.format(kopecks.income / 100)} ₽`;
    expenses.setAttribute('aria-label', `Списания за ${period}: ${expenses.textContent}`);
    income.setAttribute('aria-label', `Поступления за ${period}: ${income.textContent}`);
    income.dataset.amountTone = 'positive';
    totals.replaceChildren(expenses, income);
  }

  function holdOperationsLayout(hold) {
    if (hold && !reservedHeight) {
      // Keep the dashboard's sticky and grid measurements stable as results disappear.
      reservedHeight = operationsWidget.offsetHeight;
      if (reservedHeight) {
        operationsWidget.style.setProperty('--operations-layout-height', `${reservedHeight}px`);
        operationsWidget.classList.add('operations-layout-held');
      }
    } else if (!hold && reservedHeight) {
      reservedHeight = 0;
      operationsWidget.classList.remove('operations-layout-held');
      operationsWidget.style.removeProperty('--operations-layout-height');
      operationsWidget.style.removeProperty('--operations-surface-height');
    }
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
    const newStatuses = facets.statuses ?? [];
    const statusChanged = isNew()
      ? newStatuses.length > 0
      : !isOld && status !== defaultStatusId;
    const newDirections = facets.directions ?? ['expense', 'income'];
    const kindChanged = isNew() ? newDirections.length !== 2 : kind !== 'all';
    const filtered = !!query || onlyFavorites || statusChanged
      || section !== 'operations' || kindChanged
      || !!facets.from || accounts.length > 0 || facets.counterparties.length > 0
      || categories.length > 0 || minAmount !== null || maxAmount !== null;
    holdOperationsLayout(filtered || (!isOld && operationsWidget.classList.contains('operations-days-only')));

    statusTabs.hidden = isOld;
    favorite.hidden = isOld;
    searchToolbar.hidden = !showOperationFilters;
    filters.hidden = isOldDrafts;
    typeFilters.hidden = isOldWork;
    extraFilters.hidden = isOldWork;
    workFilters.hidden = !isOldWork;
    const oldSectionStatuses = {operations: 'completed', draft: 'draft', work: workStatus};
    const activeStatus = isOld ? oldSectionStatuses[section]
      : isNew() ? newStatuses[0] : status;
    const byStatus = new Map();
    let totalForKind = 0;
    let hasRowsWithStatus = false;

    for (const row of rows) {
      const rowStatus = row.dataset.operationState ?? 'completed';
      const rowKind = row.dataset.operationKind;
      const searchText = row.textContent.toLocaleLowerCase('ru');
      const matchesSearch = !query || searchText.includes(query)
        || row.dataset.operationAccountNumber?.includes(query)
        || (isNew() && row.dataset.operationDocument?.includes(query));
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
      const matchesStatus = isNew()
        ? !newStatuses.length || newStatuses.includes(rowStatus)
        : activeStatus === 'all' || rowStatus === activeStatus;
      hasRowsWithStatus ||= matchesStatus;
      const matchesKind = isNew() ? newDirections.includes(rowKind) : kind === 'all' || rowKind === kind;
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
    const today = new Date();
    const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const monthRows = [];
    for (const group of groups) {
      const visibleRows = group.querySelectorAll('.home-operation:not([hidden])');
      const emptyDemoDay = !isOld && !filtered && !group.querySelector('.home-operation');
      group.hidden = !visibleRows.length && !emptyDemoDay;
      if (!isOld && !group.hidden) {
        const heading = group.querySelector(':scope > h3');
        updateTotals(heading, visibleRows, 'день');
        const title = heading.firstElementChild;
        let badge = title.querySelector('.operations-day-count');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'operations-day-count';
          title.append(badge);
        }
        badge.textContent = visibleRows.length;
        badge.setAttribute('aria-label', `Число операций: ${visibleRows.length}`);
        if (group.dataset.operationDate?.slice(0, 7) === month) monthRows.push(...visibleRows);
      }
    }
    empty.hidden = rows.some(row => !row.hidden);
    monthSummary.hidden = isOld || !empty.hidden;
    if (!monthSummary.hidden) {
      monthTitle.textContent = `В ${monthNames[today.getMonth()]}`;
      updateTotals(monthHeading, monthRows, 'месяц');
      updateMonthToggle();
    }
    if (!empty.hidden) {
      let message = 'Операции не найдены';
      if (isNew()) {
        message = 'Нет таких платежей';
      } else if (isOldDrafts) {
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
    schedulePinnedDay();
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
    if (!event.target.matches('input[type="search"], input[tuiInput]')) return;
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

  const pinnedDay = document.createElement('div');
  pinnedDay.className = 'operations-pinned-day';
  pinnedDay.setAttribute('popover', 'manual');
  pinnedDay.setAttribute('aria-hidden', 'true');
  const pinnedDayContent = document.createElement('div');
  pinnedDayContent.className = 'operations-pinned-day-content';
  pinnedDay.append(pinnedDayContent);
  operationsWidget.append(pinnedDay);
  let frame = 0;
  let pinnedContent = '';
  let coveredHeadings = [];

  function updateMonthToggle() {
    const collapsed = operationsWidget.classList.contains('operations-days-only');
    monthToggle.setAttribute('aria-expanded', String(!collapsed));
    monthToggle.setAttribute('aria-label', `${monthTitle.textContent}. ${collapsed ? 'Показать' : 'Свернуть'} операции`);
  }

  function toggleMonth() {
    const headings = groups.filter(group => !group.hidden).map(group => group.firstElementChild);
    const previousTops = headings.map(heading => heading.getBoundingClientRect().top);
    if (!operationsWidget.classList.contains('operations-days-only')) holdOperationsLayout(true);
    operationsWidget.classList.toggle('operations-days-only');
    filterOperations();
    const nextTops = headings.map(heading => {
      heading.getAnimations().forEach(animation => animation.cancel());
      return heading.getBoundingClientRect().top;
    });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      headings.forEach((heading, index) => {
        const offset = previousTops[index] - nextTops[index];
        if (index > 0 && offset) heading.animate([{translate: `0 ${offset}px`}, {translate: '0 0'}], {
          duration: 260,
          easing: 'cubic-bezier(.2, .75, .25, 1)',
        });
      });
    }
  }

  monthToggle.addEventListener('click', toggleMonth);

  function updatePinnedDay() {
    frame = 0;
    const headings = groups.filter(group => !group.hidden)
      .map(group => group.querySelector(':scope > h3'));
    const first = headings[0];
    const inset = first ? parseFloat(getComputedStyle(first).insetBlockStart) : NaN;
    const heading = headings.find(item => {
      const bounds = item.getBoundingClientRect();
      return bounds.top <= inset + 0.5 && bounds.bottom > inset;
    });

    if (isOld || !heading || !pinnedDay.showPopover) {
      if (pinnedDay.matches(':popover-open')) pinnedDay.hidePopover();
      coveredHeadings.forEach(item => item.classList.remove('operations-day-covered'));
      coveredHeadings = [];
      return;
    }

    const bounds = heading.getBoundingClientRect();
    const next = headings[headings.indexOf(heading) + 1];
    const nextBounds = next?.getBoundingClientRect();
    const showNext = nextBounds?.top < inset + bounds.height;
    const visibleHeadings = showNext ? [heading, next] : [heading];
    const content = visibleHeadings.map(item => item.innerHTML).join('');
    if (content !== pinnedContent || visibleHeadings.length !== coveredHeadings.length
      || visibleHeadings.some((item, index) => item !== coveredHeadings[index])) {
      pinnedContent = content;
      coveredHeadings.forEach(item => item.classList.remove('operations-day-covered'));
      pinnedDayContent.replaceChildren(...visibleHeadings.map(item => item.cloneNode(true)));
      coveredHeadings = visibleHeadings;
      coveredHeadings.forEach(item => item.classList.add('operations-day-covered'));
    }

    const card = operationsWidget.getBoundingClientRect();
    const topbarBottom = parseFloat(operationsWidget.style.getPropertyValue('--operations-sticky-top')) || 80;
    const bottomPadding = 4;
    const topGap = inset - topbarBottom;
    const height = showNext ? Math.max(bounds.height, nextBounds.bottom - inset) : bounds.height;
    Object.assign(pinnedDay.style, {
      top: `${topbarBottom}px`,
      left: `${card.left}px`,
      width: `${card.width}px`,
      height: `${topGap + height + bottomPadding}px`,
    });
    Object.assign(pinnedDayContent.style, {
      top: `${topGap}px`,
      left: `${bounds.left - card.left}px`,
      width: `${bounds.width}px`,
      height: `${height}px`,
    });
    pinnedDayContent.children[0].style.top = `${bounds.top - inset}px`;
    if (showNext) pinnedDayContent.children[1].style.top = `${nextBounds.top - inset}px`;
    if (!pinnedDay.matches(':popover-open')) pinnedDay.showPopover();
  }

  function schedulePinnedDay() {
    if (!frame) frame = requestAnimationFrame(updatePinnedDay);
  }

  window.addEventListener('scroll', schedulePinnedDay, {capture: true, passive: true});
  window.addEventListener('resize', schedulePinnedDay);

  const topbar = document.querySelector('.app-topbar');
  if (topbar) {
    const topbarObserver = new ResizeObserver(() => {
      const inset = parseFloat(getComputedStyle(topbar).top) || 0;
      const height = topbar.getBoundingClientRect().height;
      operationsWidget.style.setProperty('--operations-sticky-top', `${inset + height}px`);
      schedulePinnedDay();
    });
    topbarObserver.observe(topbar);
  }

  const surfaceObserver = new ResizeObserver(() => {
    requestAnimationFrame(updateCardSurface);
    schedulePinnedDay();
  });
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
