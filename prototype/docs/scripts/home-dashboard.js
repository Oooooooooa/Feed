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
  const app = dashboard.closest('.desktop-app');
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
  const isCurrentFeed = () => isNew() && operationsWidget.dataset.operationsFeedVariant === 'current';
  const feedSetting = document.querySelector('[data-operations-feed-setting]');
  const feedOptions = [...(feedSetting?.querySelectorAll('[data-operations-feed-option]') ?? [])];
  const feedStorageKey = 'prototype.operations-feed-variant';
  const launchParams = new URLSearchParams(location.search);
  const feedUrlValues = {current: 'variant-1', future: 'variant-2', statuses: 'variant-3'};
  const requestedFeed = launchParams.get('feed');
  const requestedVariant = feedOptions.find(option => {
    const variant = option.dataset.operationsFeedOption;
    return feedUrlValues[variant] === requestedFeed || variant === requestedFeed;
  })?.dataset.operationsFeedOption;
  let hasFeedLink = !!requestedVariant;
  let feedVariant = requestedVariant ?? 'future';
  if (!requestedVariant) {
    try {
      const saved = localStorage.getItem(feedStorageKey);
      if (feedOptions.some(option => option.dataset.operationsFeedOption === saved)) feedVariant = saved;
    } catch {}
  }

  function syncFeedUrl() {
    if (!hasFeedLink || !isNew()) return;
    const url = new URL(location.href);
    url.searchParams.set('feed', feedUrlValues[feedVariant]);
    if (app.dataset.currentPage === 'payments') {
      url.searchParams.set('page', 'payments');
    } else if (url.searchParams.get('page') === 'payments') {
      url.searchParams.delete('page');
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function syncFeedVariant() {
    if (feedSetting) feedSetting.hidden = !isNew();
    operationsWidget.dataset.operationsFeedVariant = feedVariant;
    for (const option of feedOptions) {
      option.setAttribute('aria-pressed', String(option.dataset.operationsFeedOption === feedVariant));
    }
  }

  syncFeedVariant();
  let query = '';
  const defaultFacets = {
    from: '', to: '', accounts: [], counterparties: [], categories: [],
    minAmount: null, maxAmount: null, favoriteOnly: false,
  };
  let toolbarFacets = defaultFacets;
  let tableFacets = null;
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
  // Keep the month summary static until collapsing by day is available again.
  const monthToggleEnabled = false;
  const monthToggle = document.createElement('button');
  monthToggle.hidden = !monthToggleEnabled;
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
    const payments = isNew() && operationsWidget.parentElement.matches('.payments-content');
    const statusVariant = feedVariant === 'statuses' && (!payments || operationsWidget.hasAttribute('data-payments-directions'));
    const current = statusVariant || (!payments && isCurrentFeed());
    const facets = payments ? tableFacets ?? defaultFacets : toolbarFacets;
    const isOldDrafts = isOld && section === 'draft';
    const isOldWork = isOld && section === 'work';
    const showOperationFilters = !isOldDrafts && !isOldWork;
    const onlyFavorites = !payments && (isOld ? facets.favoriteOnly : favorite.getAttribute('aria-pressed') === 'true');
    const accounts = isOld ? [] : facets.accounts;
    const categories = isOld || isNew() ? facets.categories : [];
    const paymentTypes = isNew() ? facets.paymentTypes ?? [] : [];
    const minAmount = isOld || isNew() ? facets.minAmount : null;
    const maxAmount = isOld || isNew() ? facets.maxAmount : null;
    const newStatuses = statusVariant ? toolbarFacets.chipStatuses?.[kind] ?? []
      : current ? (kind === 'income' ? [] : facets.currentStatuses ?? [])
      : facets.statuses ?? [];
    const outgoingStatuses = current ? [] : facets.outgoingStatuses ?? [];
    const statusChanged = isNew()
      ? newStatuses.length > 0 || outgoingStatuses.length > 0
      : !isOld && status !== defaultStatusId;
    const newDirections = facets.directions ?? ['expense', 'income'];
    const useDirectionTabs = current || !isNew();
    const kindChanged = useDirectionTabs ? kind !== 'all' : newDirections.length !== 2;
    const purposes = payments ? facets.purposes ?? [] : [];
    const creators = payments ? facets.creators ?? [] : [];
    const creationMethods = payments ? facets.creationMethods ?? [] : [];
    const filtered = !!query || onlyFavorites || statusChanged
      || (!payments && section !== 'operations') || kindChanged
      || !!facets.from || accounts.length > 0 || facets.counterparties.length > 0
      || categories.length > 0 || paymentTypes.length > 0 || purposes.length > 0 || creators.length > 0 || creationMethods.length > 0
      || minAmount !== null || maxAmount !== null;
    holdOperationsLayout(!payments && (filtered || (!isOld && operationsWidget.classList.contains('operations-days-only'))));

    statusTabs.hidden = isOld;
    favorite.hidden = isOld;
    searchToolbar.hidden = !showOperationFilters;
    filters.hidden = isOldDrafts || (payments && !statusVariant);
    typeFilters.hidden = isOldWork;
    if (extraFilters) extraFilters.hidden = isOldWork;
    workFilters.hidden = !isOldWork;
    const oldSectionStatuses = {operations: 'completed', draft: 'draft', work: workStatus};
    const activeStatus = isOld ? oldSectionStatuses[section]
      : isNew() ? newStatuses[0] : status;
    const byStatus = new Map();
    const outgoingByStatus = new Map();
    const countDirections = isNew();
    const directionCounts = {income: 0, expense: 0};
    let totalForKind = 0;
    let totalForDirections = 0;
    let hasRowsWithStatus = false;

    const today = new Date();
    const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const monthRows = [];
    const currentPaymentCreators = new Set();

    for (const row of rows) {
      const rowStatus = row.dataset.operationState ?? 'completed';
      const rowKind = row.dataset.operationKind;
      const searchText = (row.classList.contains('payments-table-row')
        ? [row.textContent, row.dataset.operationCounterparty, row.dataset.operationCategory, row.dataset.paymentCompany,
          row.dataset.paymentPurpose, row.dataset.paymentCreator, row.dataset.paymentCreationMethod,
          row.dataset.operationAccountName, row.dataset.operationAmount].join(' ')
        : row.textContent).toLocaleLowerCase('ru');
      const matchesSearch = !query || searchText.includes(query)
        || row.dataset.operationAccountNumber?.includes(query)
        || (isNew() && (row.dataset.operationDocument?.includes(query)
          || row.dataset.operationStatusLabel?.toLocaleLowerCase('ru').includes(query)));
      const matchesFavorite = !onlyFavorites || row.dataset.operationFavorite === 'true';
      const date = row.dataset.operationDate ?? row.closest('.home-day').dataset.operationDate;
      const matchesDate = !facets.from || (date >= facets.from && date <= facets.to);
      const matchesAccount = !accounts.length || accounts.includes(row.dataset.operationAccountNumber);
      const counterparty = payments ? row.dataset.paymentCompany : row.dataset.operationCounterparty;
      const category = payments ? row.dataset.paymentType : row.dataset.operationCategory;
      const matchesCounterparty = !facets.counterparties.length || facets.counterparties.includes(counterparty);
      const matchesCategory = !categories.length || categories.includes(category);
      const matchesPaymentType = !paymentTypes.length || paymentTypes.includes(row.dataset.operationPaymentType);
      const amount = Number(row.dataset.operationAmountValue);
      const matchesAmount = (minAmount === null || amount >= minAmount) && (maxAmount === null || amount <= maxAmount);
      const matchesPurpose = !purposes.length || purposes.includes(row.dataset.paymentPurpose);
      const creator = row.dataset.paymentCreator;
      const matchesCreator = !creators.length || creators.includes(creator);
      const matchesCreationMethod = !creationMethods.length || creationMethods.includes(row.dataset.paymentCreationMethod);
      const eligibleForCreator = matchesSearch && matchesFavorite && matchesDate && matchesAccount && matchesCounterparty
        && matchesCategory && matchesPaymentType && matchesAmount && matchesPurpose && matchesCreationMethod;
      const eligible = eligibleForCreator && matchesCreator;
      const matchesStatus = isNew()
        ? (!newStatuses.length || newStatuses.includes(rowStatus))
          && (rowKind !== 'expense' || !outgoingStatuses.length || outgoingStatuses.includes(rowStatus))
        : activeStatus === 'all' || rowStatus === activeStatus;
      hasRowsWithStatus ||= matchesStatus;
      const matchesKind = useDirectionTabs ? kind === 'all' || rowKind === kind : newDirections.includes(rowKind);
      const matchesFilters = !showOperationFilters || (eligible && matchesKind);
      if (payments && creator && eligibleForCreator && matchesKind && matchesStatus) currentPaymentCreators.add(creator);

      if (countDirections && eligible) {
        totalForDirections++;
        if (rowKind === 'income') directionCounts.income++;
        if (rowKind === 'expense') {
          directionCounts.expense++;
          outgoingByStatus.set(rowStatus, (outgoingByStatus.get(rowStatus) ?? 0) + 1);
        }
      }

      if (matchesFilters) {
        byStatus.set(rowStatus, (byStatus.get(rowStatus) ?? 0) + 1);
        totalForKind++;
      }
      row.hidden = !(matchesFilters && matchesStatus);
      if (!row.hidden && date?.startsWith(month)) monthRows.push(row);
    }

    if (payments) {
      operationsWidget.dataset.currentPaymentCreators = JSON.stringify([...currentPaymentCreators].sort((a, b) => a.localeCompare(b, 'ru')));
    }

    for (const button of statusButtons) {
      const key = button.dataset.operationStatus;
      updateCount(button, key === 'all' ? totalForKind : (byStatus.get(key) ?? 0));
      if (countDirections) {
        button.dataset.operationOutgoingCount = String(outgoingByStatus.get(key) ?? 0);
      }
    }
    if (statusVariant) {
      operationsWidget.dispatchEvent(new Event('operations-status-counts'));
    }
    if (countDirections) {
      statusTabs.dataset.operationAllCount = String(totalForDirections);
      statusTabs.dataset.operationIncomeCount = String(directionCounts.income);
      statusTabs.dataset.operationExpenseCount = String(directionCounts.expense);
    }
    for (const group of groups) {
      const visibleRows = group.querySelectorAll('.home-operation:not([hidden])');
      const emptyDemoDay = !isOld && !filtered && !group.querySelector('.home-operation');
      group.hidden = !visibleRows.length && !emptyDemoDay;
      const heading = group.querySelector(':scope > h3');
      if (!isOld && !group.hidden && heading) {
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

  bindSelection(typeButtons, button => {
    kind = button.dataset.operationFilter;
    operationsWidget.dispatchEvent(new Event('operations-feed-direction-change'));
  });
  for (const option of feedOptions) {
    option.addEventListener('click', () => {
      const next = option.dataset.operationsFeedOption;
      if (feedVariant === next) return;
      feedVariant = next;
      hasFeedLink = true;
      syncFeedUrl();
      try {
        localStorage.setItem(feedStorageKey, feedVariant);
      } catch {}
      syncFeedVariant();
      operationsWidget.dispatchEvent(new Event('operations-feed-variant-change'));
      filterOperations();
    });
  }
  bindSelection(statusButtons, button => { status = button.dataset.operationStatus; });
  bindSelection(workStatusButtons, button => { workStatus = button.dataset.operationWorkStatus; });
  document.addEventListener('account-layout-change', () => {
    const oldLayout = dashboard.dataset.accountLayout === 'old';
    if (isOld === oldLayout) return;
    isOld = oldLayout;
    syncFeedVariant();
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
    toolbarFacets = event.detail;
    filterOperations();
  });
  operationsWidget.addEventListener('operations-table-facets', event => {
    tableFacets = event.detail;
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
    const scroller = event.target.closest('.operations-status-row, .operations-other-filters') ?? filters;
    if (isOld || event.pointerType === 'touch' || scroller.scrollWidth <= scroller.clientWidth) return;
    drag = {id: event.pointerId, x: event.clientX, scroller, scroll: scroller.scrollLeft};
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
    drag.scroller.scrollLeft = drag.scroll - distance;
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
  let coveredHeading = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function updateMonthToggle() {
    const collapsed = operationsWidget.classList.contains('operations-days-only');
    monthToggle.setAttribute('aria-expanded', String(!collapsed));
    monthToggle.setAttribute('aria-label', `${monthTitle.textContent}. ${collapsed ? 'Показать' : 'Свернуть'} операции`);
  }

  function toggleMonth() {
    if (monthToggle.hidden) return;
    const headings = groups.filter(group => !group.hidden).map(group => group.firstElementChild);
    const previousTops = headings.map(heading => heading.getBoundingClientRect().top);
    if (!operationsWidget.classList.contains('operations-days-only')) holdOperationsLayout(true);
    const collapsed = operationsWidget.classList.toggle('operations-days-only');
    if (collapsed) syncPinnedPaymentsHeader();
    filterOperations();
    const nextTops = headings.map(heading => {
      heading.getAnimations().forEach(animation => animation.cancel());
      return heading.getBoundingClientRect().top;
    });
    if (!reducedMotion.matches) {
      headings.forEach((heading, index) => {
        const offset = previousTops[index] - nextTops[index];
        if (index > 0 && offset) {
          const animation = heading.animate([{translate: `0 ${offset}px`}, {translate: '0 0'}], {
            duration: 260,
            easing: 'cubic-bezier(.2, .75, .25, 1)',
          });
          animation.addEventListener('finish', schedulePinnedDay, {once: true});
        }
      });
    }
  }

  if (monthToggleEnabled) monthToggle.addEventListener('click', toggleMonth);

  function hidePinnedDay() {
    if (pinnedDay.matches(':popover-open')) pinnedDay.hidePopover();
    coveredHeading?.classList.remove('operations-day-covered');
    coveredHeading = null;
    pinnedDayContent.replaceChildren();
  }

  function slidePinnedDayParts(heading, from, to, fill) {
    const parts = heading.querySelectorAll(':scope > [tuiTitle], :scope > .operations-day-totals > span');
    const keyframes = [{translate: `0 ${from}px`}, {translate: `0 ${to}px`}];
    return Array.from(parts, (part, index) => {
      part.getAnimations().forEach(animation => animation.cancel());
      return part.animate(keyframes, {
        duration: 200,
        delay: index * 32,
        easing: 'cubic-bezier(.2, .75, .25, 1)',
        fill,
      });
    });
  }

  function updatePinnedDay() {
    frame = 0;
    const card = operationsWidget.getBoundingClientRect();
    const topbarBottom = parseFloat(operationsWidget.style.getPropertyValue('--operations-sticky-top')) || 80;
    syncPinnedPaymentsHeader(card.bottom > topbarBottom ? topbarBottom : undefined);
    if (operationsWidget.parentElement.matches('.payments-content')) {
      hidePinnedDay();
      return;
    }
    const headings = groups.filter(group => !group.hidden).map(group => group.querySelector(':scope > h3'));
    const first = headings[0];
    const headingStyle = first && getComputedStyle(first);
    // Sticky offsets are local to the scroller. The pinned popover uses viewport coordinates.
    const scroller = dashboard.closest('[data-operations-scroll]');
    const inset = parseFloat(headingStyle?.insetBlockStart) + (scroller?.getBoundingClientRect().top ?? 0);
    const positions = headings.map(heading => heading.getBoundingClientRect());
    const index = positions.findLastIndex(bounds => bounds.top <= inset);
    const heading = headings[index];
    const bounds = positions[index];
    if (isOld || !heading || (index === headings.length - 1 && bounds.bottom <= inset)
      || !pinnedDay.showPopover) {
      hidePinnedDay();
      return;
    }

    const bottomPadding = 4;
    const stickyGap = parseFloat(headingStyle.getPropertyValue('--operations-day-sticky-gap'));
    const topGap = Number.isFinite(stickyGap) ? stickyGap : inset - topbarBottom;
    // Keep the pill and the clipping window the same size across days, including wrapped totals.
    const height = Math.max(...positions.map(position => position.height));
    Object.assign(pinnedDay.style, {
      top: `${inset - topGap}px`,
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

    const displayed = pinnedDayContent.lastElementChild;
    if (heading !== coveredHeading || heading.innerHTML !== displayed?.innerHTML) {
      const previousIndex = headings.indexOf(coveredHeading);
      const incoming = heading.cloneNode(true);
      incoming.classList.remove('operations-day-covered');
      coveredHeading?.classList.remove('operations-day-covered');
      heading.classList.add('operations-day-covered');
      coveredHeading = heading;

      if (displayed && previousIndex >= 0 && previousIndex !== index && !reducedMotion.matches) {
        const shift = index > previousIndex ? height : -height;
        pinnedDayContent.replaceChildren(displayed, incoming);
        const lastOutgoingSlide = slidePinnedDayParts(displayed, 0, -shift, 'forwards').at(-1);
        lastOutgoingSlide.addEventListener('finish', () => displayed.remove(), {once: true});
        slidePinnedDayParts(incoming, shift, 0, 'backwards');
      } else {
        pinnedDayContent.replaceChildren(incoming);
      }
    }
    if (!pinnedDay.matches(':popover-open')) pinnedDay.showPopover();
  }

  function syncPinnedPaymentsHeader(top) {
    const slot = operationsWidget.querySelector('.payments-table-head-slot');
    if (!slot) return;

    const [header, surface] = slot.children;
    const rect = slot.getBoundingClientRect();
    const pinnedTop = top === undefined ? undefined : top + 8;
    const pinned = pinnedTop !== undefined && !operationsWidget.classList.contains('operations-days-only')
      && rect.height > 0 && rect.top <= pinnedTop + 0.5;

    if (pinned) {
      slot.style.setProperty('--payments-head-top', `${pinnedTop}px`);
      slot.style.setProperty('--payments-head-left', `${rect.left}px`);
      slot.style.setProperty('--payments-head-width', `${rect.width}px`);
      header.classList.add('is-pinned');
      if (!header.matches(':popover-open')) {
        surface.showPopover();
        header.setAttribute('popover', 'manual');
        header.showPopover();
      }
    } else if (header.hasAttribute('popover')) {
      if (header.matches(':popover-open')) header.hidePopover();
      header.removeAttribute('popover');
      header.classList.remove('is-pinned');
      if (surface.matches(':popover-open')) surface.hidePopover();
    }
  }

  function schedulePinnedDay() {
    if (!frame) frame = requestAnimationFrame(updatePinnedDay);
  }

  window.addEventListener('scroll', schedulePinnedDay, {capture: true, passive: true});
  window.addEventListener('resize', schedulePinnedDay);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      pinnedDayContent.getAnimations({subtree: true}).forEach(animation => animation.finish());
    }
    schedulePinnedDay();
  });
  operationsWidget.addEventListener('operations-table-header-resize', schedulePinnedDay);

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
  const paymentsContent = document.querySelector('.payments-content');
  if (paymentsContent) {
    let homeDaysCollapsed = false;

    function syncPaymentsCard() {
      const active = app.dataset.currentPage === 'payments' && dashboard.dataset.accountLayout === 'new';
      paymentsContent.hidden = !active;
      const destination = active ? paymentsContent : dashboard;
      if (operationsWidget.parentElement !== destination) {
        if (active) homeDaysCollapsed = operationsWidget.classList.contains('operations-days-only');
        operationsWidget.classList.toggle('operations-days-only', !active && homeDaysCollapsed);
        monthToggle.hidden = !monthToggleEnabled || active;
        destination.append(operationsWidget);
        filterOperations();
      }
      if (active) paymentsContent.dataset.widgetUi = dashboard.dataset.widgetUi;
      syncFeedUrl();
    }

    // A table opened from S01 shares New's content, but its Home belongs to Kulich.
    if (launchParams.get('from') === 'kulich' && launchParams.get('page') === 'payments') {
      app.addEventListener('click', event => {
        if (new URLSearchParams(location.search).get('from') !== 'kulich'
          || !event.target.closest('.nav-item[data-page="home"]')) return;
        event.preventDefault();
        event.stopPropagation();
        location.assign('./kulich.html?layout=kulich&feed=' + feedUrlValues[feedVariant]);
      }, true);
    }
    const paymentsObserver = new MutationObserver(syncPaymentsCard);
    paymentsObserver.observe(app, {attributes: true, attributeFilter: ['data-current-page']});
    paymentsObserver.observe(dashboard, {attributes: true, attributeFilter: ['data-account-layout', 'data-widget-ui']});
    if (launchParams.get('layout') === 'new' && (!requestedVariant || launchParams.get('page') === 'payments')) {
      app.dispatchEvent(new CustomEvent('prototype-navigate', {detail: {page: 'payments'}}));
    }
    syncPaymentsCard();
  }

  filterOperations();
})();
