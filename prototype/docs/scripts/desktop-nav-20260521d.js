const app = document.querySelector(".desktop-app");

if (app) {
  const routeTitle = document.querySelector("[data-route-title]");
  const routeDescription = document.querySelector("[data-route-description]");
  const routeBreadcrumbs = document.querySelector("[data-route-breadcrumbs]");
  const navButtons = Array.from(document.querySelectorAll("[data-page]"));
  const navBranches = Array.from(document.querySelectorAll("[data-branch-group]"));
  const branchToggles = Array.from(
    document.querySelectorAll("[data-branch-toggle]"),
  );
  const serviceNavModeButtons = Array.from(
    document.querySelectorAll(".prototype-mode-pill[data-service-nav-mode]"),
  );
  const barbieModeButtons = Array.from(
    document.querySelectorAll(".prototype-mode-pill[data-barbie-mode]"),
  );
  const navStructureModeButtons = Array.from(
    document.querySelectorAll(".prototype-mode-pill[data-nav-structure-mode]"),
  );
  const headerAlignmentButtons = Array.from(
    document.querySelectorAll(".prototype-mode-pill[data-header-alignment]"),
  );
  const normalCollapseToggleButtons = Array.from(
    document.querySelectorAll("[data-normal-collapse-toggle]"),
  );
  const normalNotificationsToggleButtons = Array.from(
    document.querySelectorAll("[data-normal-notifications-toggle]"),
  );
  const appTopbar = document.querySelector(".app-topbar");
  const sidebarHeader = document.querySelector(".app-topbar__start");
  const topbarEnd = document.querySelector(".app-topbar__end");
  const topbarSearch = document.querySelector(".app-topbar__search");
  const topbarProfile = document.querySelector(".app-topbar__profile");
  const topbarBellButton = document.querySelector("[data-topbar-bell-toggle]");
  const topbarSearchDynamic = topbarSearch?.querySelector("[data-search-dynamic]");
  const topbarSearchCurrent = topbarSearch?.querySelector("[data-search-current]");
  const topbarSearchNext = topbarSearch?.querySelector("[data-search-next]");
  const topbarSearchMeasure = topbarSearch?.querySelector("[data-search-measure]");
  const compactRailButtons = Array.from(
    document.querySelectorAll("[data-compact-rail-panel] button, [data-compact-rail-panel] article"),
  );
  const noticeStacks = Array.from(document.querySelectorAll("[data-notice-stack]"));
  const noticeStackToggleButtons = Array.from(
    document.querySelectorAll("[data-notice-stack-toggle]"),
  );
  const noticeStackCollapseButtons = Array.from(
    document.querySelectorAll("[data-notice-stack-collapse]"),
  );
  const noticeDismissButtons = Array.from(
    document.querySelectorAll("[data-notice-dismiss]"),
  );
  const sidebar = document.querySelector(".nav-sidebar");
  const sidebarScroll = document.querySelector("[data-nav-scroll]");
  const sidebarSurface = document.querySelector(".nav-sidebar__surface");
  const workspaceStack = document.querySelector(".workspace-stack");
  const accountExpanded = document.querySelector(".account-heading__expanded");
  const accountActions = document.querySelector(".account-actions");
  workspaceStack.prepend(accountExpanded);
  const financeExpanded = document.createElement("section");
  financeExpanded.className = "finance-expanded";
  financeExpanded.hidden = true;
  const financeSummary = document.querySelector("[data-finance-summary]").cloneNode(true);
  financeSummary.hidden = false;
  financeSummary.removeAttribute("data-finance-summary");
  const financeActions = document.querySelector(".product-header__actions").cloneNode(true);
  financeExpanded.append(financeSummary, financeActions);
  workspaceStack.prepend(financeExpanded);
  const financeCompact = document.createElement("div");
  financeCompact.className = "account-heading__compact finance-compact";
  financeCompact.hidden = true;
  financeCompact.innerHTML = '<div><strong>4 341 242 ₽</strong><p>Доступный лимит</p></div>';
  document.querySelector(".product-header__heading").append(financeCompact);
  const accountsOverview = document.createElement('section');
  accountsOverview.className = 'finance-expanded accounts-overview-expanded';
  accountsOverview.hidden = true;
  accountsOverview.innerHTML = '<div class="product-header__finance-summary"><p class="product-header__finance-label">На счетах</p><p class="product-header__finance-amount" data-accounts-total></p></div><div class="accounts-overview-actions"></div>';
  workspaceStack.prepend(accountsOverview);
  const accountsOverviewActions = accountsOverview.querySelector('.accounts-overview-actions');
  const accountsCompact = document.createElement('div');
  accountsCompact.className = 'account-heading__compact finance-compact accounts-overview-compact';
  accountsCompact.hidden = true;
  accountsCompact.innerHTML = '<div><strong data-accounts-total></strong><p>На счетах</p></div>';
  document.querySelector('.product-header__heading').append(accountsCompact);
  const brandLogo = document.querySelector(".app-topbar .brand-pill--brand");
  const utilityButton = document.querySelector(".app-topbar .brand-pill--utility");
  let brandClickCount = 0;
  let easterEggActive = false;
  const sidebarToggleButtons = Array.from(
    document.querySelectorAll("[data-sidebar-toggle]"),
  );
  const sidebarCloseButtons = Array.from(
    document.querySelectorAll("[data-sidebar-close]"),
  );
  const mobileMq = window.matchMedia("(max-width: 760px)");
  const getCenterColumnCollapseThresholds = () => ({
    enter: 604,
    exit: 604,
  });

  const pageHistory = [];
  const routes = {
    accounts: { title: 'Счета', description: '', branch: null, breadcrumbs: 'Главная / Счета' },
    'foreign-trade': { title: 'ВЭД', description: '', branch: null, breadcrumbs: 'Главная / ВЭД' },
    limits: { title: 'Лимиты', description: '', branch: null, breadcrumbs: 'Главная / Лимиты' },
    tariffs: { title: "Тарифы", description: "", branch: null, breadcrumbs: "Тарифы" },
    reputation: { title: "Репутация", description: "", branch: null, breadcrumbs: "Репутация" },
    counterparties: { title: "Контрагенты", description: "", branch: null, breadcrumbs: "Контрагенты" },
    investments: { title: "Инвестиции", description: "", branch: null, breadcrumbs: "Инвестиции" },
    payroll: { title: "Зарплатный проект", description: "", branch: null, breadcrumbs: "Зарплатный проект" },
    "account-rub": { title: "Рублевый счет", branch: null, breadcrumbs: "Главная / Рублевый счет", amount: "10 789 289,01 ₽", number: "1145", currency: "₽" },
    "account-reserve": { title: "Резервный счет", branch: null, breadcrumbs: "Главная / Резервный счет", amount: "2 500 000 ₽", number: "2086", currency: "₽" },
    "account-business": { title: "Счёт в йенах", branch: null, breadcrumbs: "Главная / Счёт в йенах", amount: "2 101 998 ¥", number: "3819", currency: "¥" },
    "account-project": { title: "Сбербанк РФ", branch: null, breadcrumbs: "Главная / Сбербанк РФ", amount: "350 000 ₽", number: "4949", currency: "₽" },
    "account-savings": { title: "Расчётный счет", branch: null, breadcrumbs: "Главная / Расчётный счет", amount: "650 000 ₽", number: "5728", currency: "₽" },
    "account-usd": { title: "Долларовый счет", branch: null, breadcrumbs: "Главная / Долларовый счет", amount: "1 749 $", number: "4211", currency: "$" },
    "account-digital": { title: "Цифровой рубль", branch: null, breadcrumbs: "Главная / Цифровой рубль", amount: "893 431 ₽", number: "9735", currency: "₽" },
    "account-opening": { title: "Рублевый счет", branch: null, breadcrumbs: "Главная / Рублевый счет", amount: "0,00 ₽", number: "6736", currency: "₽" },
    "account-cny": { title: "Счёт в юанях", branch: null, breadcrumbs: "Главная / Счёт в юанях", amount: "100 343,11 ¥", number: "7366", currency: "¥" },
    "account-closed": { title: "Рублевый счет", branch: null, breadcrumbs: "Главная / Рублевый счет", amount: "0,00 ₽", number: "8245", currency: "₽" },
    home: {
      title: "Главная",
      description: "Базовый сценарий",
      breadcrumbs: "Главная",
      focus: "Белые bento-плашки",
      routeLabel: "Главная",
      branch: null,
    },
    payments: {
      title: "Платежи",
      description: "Платежный раздел",
      breadcrumbs: "Платежи",
      focus: "Белые bento-плашки",
      routeLabel: "Платежи",
      branch: null,
    },
    "all-services": {
      title: "Все сервисы",
      description: "Каталог сервисов",
      breadcrumbs: "Все сервисы",
      focus: "Белые bento-плашки",
      routeLabel: "Все сервисы",
      branch: null,
    },
    credits: { title: 'Кредиты', description: 'Все кредиты', breadcrumbs: 'Главная / Кредиты', branch: null },
    financing: {
      title: "Финансирование",
      description: "Финансовый сервис",
      breadcrumbs: "Сервисы / Финансирование",
      focus: "Белые bento-плашки",
      routeLabel: "Финансирование",
      branch: "finance",
    },
    "financing-covenants": {
      title: "Ковенанты",
      description: "",
      breadcrumbs: "Финансирование / Ковенанты",
      routeLabel: "Ковенанты",
      branch: "finance",
    },
    "financing-overview": {
      title: "Финансирование / Обзор",
      description: "Обзор сервиса",
      breadcrumbs: "Сервисы / Финансирование / Обзор",
      focus: "Белые bento-плашки",
      routeLabel: "Финансирование / Обзор",
      branch: "finance",
    },
    "financing-operations": {
      title: "Финансирование / Операции",
      description: "Операции сервиса",
      breadcrumbs: "Сервисы / Финансирование / Операции",
      focus: "Белые bento-плашки",
      routeLabel: "Финансирование / Операции",
      branch: "finance",
    },
    "financing-documents": {
      title: "Финансирование / Документы",
      description: "Документы сервиса",
      breadcrumbs: "Сервисы / Финансирование / Документы",
      focus: "Белые bento-плашки",
      routeLabel: "Финансирование / Документы",
      branch: "finance",
    },
    deposits: {
      title: "Накопления и инвестиции",
      description: "Депозитный сервис",
      breadcrumbs: "Сервисы / Депозиты",
      focus: "Белые bento-плашки",
      routeLabel: "Депозиты",
      branch: null,
    },
    acceptance: {
      title: "Торговый эквайринг",
      description: "Торговый эквайринг",
      breadcrumbs: "Сервисы / Торговый эквайринг",
      focus: "Белые bento-плашки",
      routeLabel: "Торговый эквайринг",
      branch: "acceptance",
    },
    "acceptance-overview": {
      title: "Торговый эквайринг / Обзор",
      description: "Обзор сервиса",
      breadcrumbs: "Сервисы / Торговый эквайринг / Обзор",
      focus: "Белые bento-плашки",
      routeLabel: "Торговый эквайринг / Обзор",
      branch: "acceptance",
    },
    "acceptance-terminals": {
      title: "Торговый эквайринг / Терминалы",
      description: "Терминалы оплаты",
      breadcrumbs: "Сервисы / Торговый эквайринг / Терминалы",
      focus: "Белые bento-плашки",
      routeLabel: "Торговый эквайринг / Терминалы",
      branch: "acceptance",
    },
    "acceptance-reports": {
      title: "Торговый эквайринг / Отчеты",
      description: "Платежные отчеты",
      breadcrumbs: "Сервисы / Торговый эквайринг / Отчеты",
      focus: "Белые bento-плашки",
      routeLabel: "Торговый эквайринг / Отчеты",
      branch: "acceptance",
    },
    accounting: {
      title: "Бухгалтерия",
      description: "Бухгалтерский сервис",
      breadcrumbs: "Сервисы / Бухгалтерия",
      focus: "Белые bento-плашки",
      routeLabel: "Бухгалтерия",
      branch: "accounting",
    },
    "accounting-overview": {
      title: "Бухгалтерия / Обзор",
      description: "Обзор сервиса",
      breadcrumbs: "Сервисы / Бухгалтерия / Обзор",
      focus: "Белые bento-плашки",
      routeLabel: "Бухгалтерия / Обзор",
      branch: "accounting",
    },
    "accounting-acts": {
      title: "Бухгалтерия / Акты",
      description: "Акты сервиса",
      breadcrumbs: "Сервисы / Бухгалтерия / Акты",
      focus: "Белые bento-плашки",
      routeLabel: "Бухгалтерия / Акты",
      branch: "accounting",
    },
    "accounting-reports": {
      title: "Бухгалтерия / Отчеты",
      description: "Отчеты сервиса",
      breadcrumbs: "Сервисы / Бухгалтерия / Отчеты",
      focus: "Белые bento-плашки",
      routeLabel: "Бухгалтерия / Отчеты",
      branch: "accounting",
    },
    promotion: {
      title: "Продвижение бизнеса",
      description: "Маркетинговый сервис",
      breadcrumbs: "Сервисы / Продвижение бизнеса",
      focus: "Маркетинговые инструменты",
      routeLabel: "Продвижение бизнеса",
      branch: null,
    },
    documents: {
      title: "Документы",
      description: "Документы компании",
      breadcrumbs: "Документы",
      focus: "Документы и подписи",
      routeLabel: "Документы",
      branch: null,
    },
    mail: {
      title: "Письма",
      description: "Входящие письма",
      breadcrumbs: "Письма",
      focus: "Корреспонденция и сообщения",
      routeLabel: "Письма",
      branch: null,
    },
    seller: {
      title: "Селлер",
      description: "Сервис селлера",
      breadcrumbs: "Сервисы / Селлер",
      focus: "Marketplace flows",
      routeLabel: "Селлер",
      branch: null,
    },
    payroll: {
      title: "Зарплатный проект",
      description: "Зарплатный сервис",
      breadcrumbs: "Сервисы / Зарплатный проект",
      focus: "Payroll onboarding",
      routeLabel: "Зарплатный проект",
      branch: null,
    },
    fuel: {
      title: "Топливо",
      description: "Топливный сервис",
      breadcrumbs: "Сервисы / Топливо",
      focus: "Fleet and fuel management",
      routeLabel: "Топливо",
      branch: null,
    },
  };

  const accountTotals = new Map();
  Object.entries(routes).filter(([id]) => id.startsWith("account-")).forEach(([id, account]) => {
    const minorUnits = Math.round(Number(account.amount.replace(/[^\d,]/g, "").replace(",", ".")) * 100);
    accountTotals.set(account.currency, (accountTotals.get(account.currency) || 0) + minorUnits);
    const row = document.querySelector(`.home-account[data-product-page="${id}"]`);
    const avatar = row.querySelector(".home-account__avatar");
    avatar.className = "home-account__avatar home-account__avatar--vector";
    avatar.replaceChildren(Object.assign(document.createElement("img"), {
      src: row.dataset.accountBank === 'sber' ? './assets/accounts-pages/sber.svg' : `./assets/account/avatar-${["account-business", "account-cny"].includes(id) ? "yen" : id === "account-usd" ? "usd" : id === "account-digital" ? "digital" : "rub"}.svg`, alt: ""
    }));
  });
  const totalBalance = document.querySelector(".home-balance");
  totalBalance.replaceChildren();
  const currencyOrder = ['₽', '$', '¥'];
  [...accountTotals].sort(([a], [b]) => currencyOrder.indexOf(a) - currencyOrder.indexOf(b)).forEach(([currency, value], index) => {
    const line = document.createElement("span");
    if (index) line.className = "home-balance__foreign";
    line.textContent = `${(value / 100).toLocaleString("ru-RU", {minimumFractionDigits: index ? 0 : 2, maximumFractionDigits: 2})}${index ? '' : ' '}${currency}`;
    totalBalance.append(line);
  });
  document.querySelector(".home-all-accounts").textContent = `Все ${Object.keys(routes).filter(id => id.startsWith("account-")).length}`;

  const state = {
    mode: app.dataset.sidebarMode || "classic",
    page: "home",
    serviceNavMode: app.dataset.serviceNavMode || "default",
    navStructureMode: app.dataset.navStructureMode || "current",
    headerAlignment: app.dataset.headerAlignment || "center",
    normalCollapseEnabled: app.dataset.normalCollapseEnabled === "true",
    normalCollapsePanel: app.dataset.normalCollapsePanel || "none",
    normalNotificationsMode: app.dataset.normalNotificationsMode === "true",
    noticeStackExpanded: app.dataset.noticeStackExpanded === "true",
    barbieMode: app.dataset.barbieMode || "button",
    expandedBranch: null,
    userCollapsed: false,
    autoCollapsed: false,
  };

  const isGlassMode = (mode) => mode === "glass" || mode === "glass-scroll";
  const nestedPages = new Set([
    "financing-covenants",
    "financing-overview",
    "financing-operations",
    "financing-documents",
    "acceptance-overview",
    "acceptance-terminals",
    "acceptance-reports",
    "accounting-overview",
    "accounting-acts",
    "accounting-reports",
  ]);
  const servicePages = new Set([
    "financing",
    "deposits",
    "acceptance",
    "accounting",
  ]);
  const branchParents = {
    finance: "financing",
    acceptance: "acceptance",
    accounting: "accounting",
  };
  const rotatingSearchWords = ["счета", "операцию", "контрагента"];
  const searchWordSwapDuration = 240;
  const searchWordInterval = 3000;
  let barbiePreviewCloseTimer = null;
  let searchWordIndex = 0;
  let searchWordTimer = null;
  let searchWordSwapTimer = null;
  let searchWordResetFrame = null;
  let lastViewportWidth = window.innerWidth;
  let blockedCollapsedHoverPage = null;

  const usesCompactPaymentsRails = () => state.page === "payments" && !mobileMq.matches
    && Boolean(document.querySelector('[data-home-content][data-account-layout="new"]'));

  const isNormalCollapseActive = () => state.normalCollapseEnabled;
  const canShowNotificationsPanel = () =>
    isNormalCollapseActive() && !state.normalNotificationsMode;

  const syncNormalCollapseDataset = () => {
    app.dataset.normalCollapseEnabled = state.normalCollapseEnabled ? "true" : "false";
    app.dataset.normalCollapseActive = isNormalCollapseActive() ? "true" : "false";
    app.dataset.normalCollapsePanel = state.normalCollapsePanel;
    app.dataset.normalNotificationsMode = state.normalNotificationsMode ? "true" : "false";
    app.dataset.noticeStackExpanded = state.noticeStackExpanded ? "true" : "false";
  };

  let accountCollapseAt = 0;
  let scrollFrame = 0;
  const measureAccountScroll = () => {
    if (app.dataset.accountPage !== "true" && app.dataset.financeScroll !== "true") return;
    const back = document.querySelector(".product-header__back");
    const actionsRect = (app.dataset.accountsOverview === 'true' ? accountsOverviewActions : app.dataset.financeScroll === "true" ? financeActions : accountActions).getBoundingClientRect();
    const backRect = back.getBoundingClientRect();
    accountCollapseAt = window.scrollY + actionsRect.top + actionsRect.height / 2 - backRect.top - backRect.height / 2;
  };
  const paintContentScrollState = () => {
    scrollFrame = 0;
    const scrolled = String(window.scrollY > 0);
    if (app.dataset.contentScrolled !== scrolled) app.dataset.contentScrolled = scrolled;
    const distance = accountCollapseAt - window.scrollY;
    const progress = app.dataset.accountPage === "true" || app.dataset.financeScroll === "true"
      ? Math.min(1, Math.max(0, 1 - distance / 32)) : 0;
    const fade = String(progress * progress * (3 - 2 * progress));
    if (accountExpanded.style.getPropertyValue("--account-collapse") !== fade) {
      accountExpanded.style.setProperty("--account-collapse", fade);
      financeExpanded.style.setProperty("--account-collapse", fade);
      financeCompact.style.setProperty("--account-collapse", fade);
      accountsOverview.style.setProperty('--account-collapse', fade);
      accountsCompact.style.setProperty('--account-collapse', fade);
      document.querySelector(".account-heading__compact").style.setProperty("--account-collapse", fade);
      document.querySelector(".page-top-blur").style.setProperty("--account-collapse", fade);
    }
    const compact = String(progress === 1);
    if (app.dataset.accountCompact !== compact) {
      app.dataset.accountCompact = compact;
      accountExpanded.inert = progress === 1;
      financeExpanded.inert = progress === 1;
      accountsOverview.inert = progress === 1;
    }
  };
  const syncContentScrollState = () => {
    measureAccountScroll();
    paintContentScrollState();
  };
  const scheduleContentScroll = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(paintContentScrollState);
  };

  const getVisibleNoticeStacks = () =>
    noticeStacks.filter((stack) => window.getComputedStyle(stack).display !== "none");

  const resetNoticeStackHeights = () => {
    noticeStacks.forEach((stack) => {
      stack.style.height = "";
      stack.style.overflow = "";
      stack.style.transition = "";
      stack.classList.remove("is-hover-locked");
    });
  };

  const getCollapsedNoticeStackTargetHeight = (stack, options = {}) => {
    const preview = stack.querySelector(".notice-stack__preview");

    if (!preview) {
      return 0;
    }

    if (stack.closest(".rail--right") && state.normalNotificationsMode) {
      return options.ignoreHover ? 100 : stack.matches(":hover") ? 128 : 100;
    }

    const previewHeight =
      preview.scrollHeight ||
      parseFloat(window.getComputedStyle(preview).height) ||
      0;

    return Math.ceil(previewHeight);
  };

  const getExpandedNoticeStackTargetHeight = (stack) => {
    const expanded = stack.querySelector(".notice-stack__expanded");
    return Math.ceil(expanded?.scrollHeight || 0);
  };

  const lockNoticeStackHover = (stack) => {
    stack.classList.add("is-hover-locked");
  };

  const releaseNoticeStackHover = (stack) => {
    stack.classList.remove("is-hover-locked");
  };

  const animateNoticeStackStateChange = (nextExpanded) => {
    const visibleStacks = getVisibleNoticeStacks().map((stack) => ({
      stack,
      startHeight: Math.ceil(stack.getBoundingClientRect().height),
    }));

    if (visibleStacks.length === 0) {
      state.noticeStackExpanded = nextExpanded;
      render();
      return;
    }

    if (!nextExpanded) {
      visibleStacks.forEach(({ stack }) => {
        lockNoticeStackHover(stack);
      });
    }

    visibleStacks.forEach(({ stack, startHeight }) => {
      stack.style.transition = "none";
      stack.style.height = `${startHeight}px`;
      stack.style.overflow = "hidden";
      void stack.getBoundingClientRect().height;
      stack.style.transition = "";
    });

    state.noticeStackExpanded = nextExpanded;
    render();

    requestAnimationFrame(() => {
      visibleStacks.forEach(({ stack }) => {
        const targetHeight = nextExpanded
          ? getExpandedNoticeStackTargetHeight(stack)
          : getCollapsedNoticeStackTargetHeight(stack, { ignoreHover: true });

        stack.style.height = `${targetHeight}px`;

        const handleTransitionEnd = (event) => {
          if (event.propertyName !== "height") {
            return;
          }

          stack.style.height = "";
          stack.style.overflow = "";
          stack.removeEventListener("transitionend", handleTransitionEnd);

          if (nextExpanded) {
            releaseNoticeStackHover(stack);
            return;
          }

          if (!stack.matches(":hover")) {
            releaseNoticeStackHover(stack);
            return;
          }

          const handleMouseLeave = () => {
            releaseNoticeStackHover(stack);
            stack.removeEventListener("mouseleave", handleMouseLeave);
          };

          stack.addEventListener("mouseleave", handleMouseLeave);
        };

        stack.addEventListener("transitionend", handleTransitionEnd);
      });
    });
  };

  const dismissNoticeGroup = (group) => {
    if (!group) {
      return;
    }

    document
      .querySelectorAll(`[data-notice-group="${group}"]`)
      .forEach((node) => {
        node.classList.add("is-dismissed");
      });

    if (group === "financing") {
      state.noticeStackExpanded = false;
      syncNormalCollapseDataset();
      resetNoticeStackHeights();
      render();
      return;
    }

    syncSidebarScroll();
  };

  const dismissNoticeItem = (item) => {
    if (!item) {
      return;
    }

    document
      .querySelectorAll(`[data-notice-item="${item}"]`)
      .forEach((node) => {
        node.classList.add("is-dismissed");
      });

    syncSidebarScroll();
  };

  const updateSearchSlotWidth = () => {
    if (!topbarSearch || !topbarSearchMeasure || rotatingSearchWords.length === 0) {
      return;
    }

    let maxWidth = 0;

    rotatingSearchWords.forEach((word) => {
      topbarSearchMeasure.textContent = word;
      maxWidth = Math.max(
        maxWidth,
        Math.ceil(topbarSearchMeasure.getBoundingClientRect().width),
      );
    });

    topbarSearchMeasure.textContent = "";
    topbarSearch.style.setProperty("--topbar-search-slot-width", `${maxWidth}px`);
  };

  const syncSearchWords = () => {
    if (!topbarSearchCurrent || !topbarSearchNext) {
      return;
    }

    topbarSearchCurrent.textContent = rotatingSearchWords[searchWordIndex];
    topbarSearchNext.textContent =
      rotatingSearchWords[(searchWordIndex + 1) % rotatingSearchWords.length];
  };

  const clearSearchWordTimers = () => {
    if (searchWordTimer !== null) {
      window.clearInterval(searchWordTimer);
      searchWordTimer = null;
    }

    if (searchWordSwapTimer !== null) {
      window.clearTimeout(searchWordSwapTimer);
      searchWordSwapTimer = null;
    }

    if (searchWordResetFrame !== null) {
      window.cancelAnimationFrame(searchWordResetFrame);
      searchWordResetFrame = null;
    }
  };

  const startSearchWordRotation = () => {
    if (
      !topbarSearchDynamic ||
      !topbarSearchCurrent ||
      !topbarSearchNext ||
      rotatingSearchWords.length < 2
    ) {
      return;
    }

    clearSearchWordTimers();
    syncSearchWords();

    searchWordTimer = window.setInterval(() => {
      if (topbarSearchDynamic.classList.contains("is-animating")) {
        return;
      }

      const nextIndex = (searchWordIndex + 1) % rotatingSearchWords.length;

      topbarSearchNext.textContent = rotatingSearchWords[nextIndex];
      topbarSearchDynamic.classList.add("is-animating");

      searchWordSwapTimer = window.setTimeout(() => {
        searchWordIndex = nextIndex;
        topbarSearchDynamic.classList.add("is-resetting");
        topbarSearchDynamic.classList.remove("is-animating");
        syncSearchWords();
        void topbarSearchDynamic.offsetWidth;

        if (searchWordResetFrame !== null) {
          window.cancelAnimationFrame(searchWordResetFrame);
        }

        searchWordResetFrame = window.requestAnimationFrame(() => {
          searchWordResetFrame = window.requestAnimationFrame(() => {
            topbarSearchDynamic.classList.remove("is-resetting");
            searchWordResetFrame = null;
          });
        });

        searchWordSwapTimer = null;
      }, searchWordSwapDuration);
    }, searchWordInterval);
  };

  const setSidebarHoverReady = (ready) => {
    app.dataset.sidebarHoverReady = ready ? "true" : "false";
  };

  const setBarbieHoverSuppressed = (suppressed) => {
    app.dataset.barbieHoverSuppressed = suppressed ? "true" : "false";

    if (!suppressed) {
      blockedCollapsedHoverPage = null;
    }
  };

  const setBarbieOpen = (open) => {
    clearBarbiePreviewCloseTimer();
    app.dataset.barbieOpen = open ? "true" : "false";
    app.dataset.barbiePreviewOpen = open ? "true" : "false";
  };

  const setNormalCollapsePanel = (panel) => {
    const nextPanel =
      (panel === "nav" && isNormalCollapseActive()) ||
      (panel === "rail" && canShowNotificationsPanel())
        ? panel
        : "none";

    state.normalCollapsePanel = nextPanel;
    app.dataset.normalCollapsePanel = nextPanel;

    if (nextPanel === "nav") {
      setSidebarHoverReady(true);
      setBarbieHoverSuppressed(false);
      blockedCollapsedHoverPage = null;
      setBarbieOpen(true);
    } else {
      setBarbieOpen(false);
    }

    if (nextPanel !== "rail") {
      state.noticeStackExpanded = false;
      app.dataset.noticeStackExpanded = "false";
      resetNoticeStackHeights();
    }
  };

  const getCollapsedHoverBlockPage = (page) => {
    if (!page) {
      return null;
    }

    if (!nestedPages.has(page)) {
      return page;
    }

    const route = getRoute(page);
    return branchParents[route.branch] || page;
  };

  document.addEventListener("account-layout-change", () => {
    if (state.page === "payments") render();
  });

  const syncSidebarCollapsedState = () => {
    if (isNormalCollapseActive()) {
      app.dataset.sidebarCollapsed = "true";

      if (state.normalCollapsePanel !== "nav") {
        setBarbieOpen(false);
      }

      return;
    }

    const isCollapsed = state.userCollapsed || state.autoCollapsed || usesCompactPaymentsRails();
    app.dataset.sidebarCollapsed = isCollapsed ? "true" : "false";

    if (!isCollapsed && !isNormalCollapseActive()) {
      setSidebarHoverReady(true);
    }

    if (
      (!isCollapsed && !isNormalCollapseActive()) ||
      state.barbieMode !== "button" ||
      (isNormalCollapseActive() && state.normalCollapsePanel !== "nav")
    ) {
      setBarbieOpen(false);
    }
  };

  const getRecommendedMode = (page) => {
    if (
      page === "home" ||
      page === "payments" ||
      page === "all-services" ||
      page === "documents" ||
      page === "mail"
    ) {
      return "classic";
    }

    if (servicePages.has(page)) {
      return isGlassMode(state.mode) ? state.mode : "classic-open";
    }

    if (nestedPages.has(page)) {
      return isGlassMode(state.mode) ? state.mode : "classic-nested";
    }

    return isGlassMode(state.mode) ? state.mode : "glass";
  };

  const getRoute = (page) => routes[page] || routes.home;

  const getExpandedBranch = (route) => {
    if (state.navStructureMode === "desired") {
      return null;
    }

    if (state.serviceNavMode === "default") {
      return route.branch;
    }

    return state.expandedBranch;
  };

  const setSidebarOpen = (open) => {
    app.dataset.sidebarOpen = open ? "true" : "false";
    document.body.classList.toggle("nav-open", open);
    sidebarToggleButtons.forEach((button) => {
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  };

  const clearBarbiePreviewCloseTimer = () => {
    if (barbiePreviewCloseTimer === null) {
      return;
    }

    window.clearTimeout(barbiePreviewCloseTimer);
    barbiePreviewCloseTimer = null;
  };

  const canShowBarbiePreview = () =>
    !isNormalCollapseActive() &&
    !mobileMq.matches &&
    app.dataset.sidebarCollapsed === "true" &&
    app.dataset.sidebarHoverReady === "true" &&
    state.barbieMode === "button";

  const queueBarbiePreviewClose = () => {
    if (isNormalCollapseActive()) {
      return;
    }

    clearBarbiePreviewCloseTimer();

    barbiePreviewCloseTimer = window.setTimeout(() => {
      barbiePreviewCloseTimer = null;

      if (!canShowBarbiePreview()) {
        setBarbieOpen(false);
        return;
      }

      const isButtonHovered = utilityButton?.matches(":hover") ?? false;
      const isSurfaceHovered = sidebarSurface?.matches(":hover") ?? false;
      const isSidebarHovered = sidebar?.matches(":hover") ?? false;

      if (!isButtonHovered && !isSurfaceHovered && !isSidebarHovered) {
        setBarbieOpen(false);
      }
    }, 72);
  };

  const collapseBarbieAfterSelection = (page) => {
    if (isNormalCollapseActive()) {
      setNormalCollapsePanel("none");
      render();
      return;
    }

    if (
      mobileMq.matches ||
      app.dataset.sidebarCollapsed !== "true" ||
      state.barbieMode !== "button"
    ) {
      return;
    }

    blockedCollapsedHoverPage = getCollapsedHoverBlockPage(page || state.page);
    setSidebarHoverReady(false);
    setBarbieHoverSuppressed(true);
    setBarbieOpen(false);
  };

  const updateSidebarCollapse = () => {
    const viewportWidth = window.innerWidth;
    const isWidening = viewportWidth > lastViewportWidth;
    const { enter, exit } = getCenterColumnCollapseThresholds();
    const centerColumnWidth = workspaceStack
      ? workspaceStack.getBoundingClientRect().width
      : Number.POSITIVE_INFINITY;

    syncNormalCollapseDataset();

    if (!isNormalCollapseActive() && state.normalCollapsePanel === "nav") {
      setNormalCollapsePanel("none");
    }

    if (!isNormalCollapseActive() && state.normalCollapsePanel === "rail") {
      setNormalCollapsePanel("none");
    }

    if (isNormalCollapseActive()) {
      state.autoCollapsed = false;
      setSidebarOpen(false);
      setSidebarHoverReady(false);
      lastViewportWidth = viewportWidth;
      syncSidebarCollapsedState();
      return;
    }

    if (mobileMq.matches) {
      state.autoCollapsed = false;
      state.userCollapsed = false;
      app.dataset.sidebarCollapsed = "false";
      setSidebarHoverReady(true);
      setBarbieOpen(false);
      lastViewportWidth = viewportWidth;
      return;
    }

    if (!workspaceStack) {
      lastViewportWidth = viewportWidth;
      syncSidebarCollapsedState();
      return;
    }

    if (state.autoCollapsed) {
      state.autoCollapsed = !isWidening || centerColumnWidth <= exit;
    } else {
      state.autoCollapsed = centerColumnWidth <= enter;
    }

    lastViewportWidth = viewportWidth;
    syncSidebarCollapsedState();
  };

  const syncSidebarScroll = () => {
    if (!sidebarScroll) {
      return;
    }

    if (state.mode === "glass-scroll") {
      sidebarScroll.scrollTop = 118;
      return;
    }

    sidebarScroll.scrollTop = 0;
  };

  const syncSearchOffset = () => {
    if (!appTopbar || !topbarSearch || !workspaceStack || !sidebarHeader) {
      return;
    }

    const topbarRect = appTopbar.getBoundingClientRect();

    if (isNormalCollapseActive() && app.dataset.productPage !== "true") {
      const collapsedWidth = 260;
      const left = Math.max(0, Math.round((topbarRect.width - collapsedWidth) / 2));

      app.style.setProperty("--nav-shell-search-width", `${collapsedWidth}px`);
      app.style.setProperty("--nav-shell-search-offset", `${left}px`);
      return;
    }

    const workspaceRect = workspaceStack.getBoundingClientRect();

    const headerRect = sidebarHeader.getBoundingClientRect();
    const endStyle = topbarEnd
      ? window.getComputedStyle(topbarEnd)
      : null;
    const endRect =
      topbarEnd &&
      endStyle &&
      endStyle.display !== "none" &&
      endStyle.visibility !== "hidden"
        ? topbarEnd.getBoundingClientRect()
        : null;
    const safeLeft = Math.max(0, headerRect.right - topbarRect.left + 24);
    const safeRight = endRect
      ? Math.max(0, endRect.left - topbarRect.left - 24)
      : topbarRect.width;
    const desiredWidth = workspaceRect.width;
    const maxWidth = Math.max(0, safeRight - safeLeft);
    const width = Math.min(desiredWidth, maxWidth);
    app.dataset.productHeaderCompact = String(width < 760);
    const desiredLeft = workspaceRect.left - topbarRect.left;
    const maxLeft = Math.max(safeLeft, safeRight - width);
    const left = Math.min(Math.max(desiredLeft, safeLeft), maxLeft);

    app.style.setProperty("--nav-shell-search-width", `${Math.round(width)}px`);
    app.style.setProperty("--nav-shell-search-offset", `${Math.round(left)}px`);
  };

  const render = () => {
    const route = getRoute(state.page);
    app.dataset.currentPage = state.page;
    if (state.page === "payments") {
      if (!isNormalCollapseActive()) setNormalCollapsePanel("none");
      syncSidebarCollapsedState();
    }
    const hasPageHeader = state.page !== "home";
    const isAccountPage = state.page.startsWith("account-");
    app.dataset.accountPage = String(isAccountPage);
    document.querySelector(".account-heading").hidden = !isAccountPage;
    accountExpanded.hidden = !isAccountPage;
    document.querySelectorAll("[data-account-title]").forEach((el) => { el.textContent = route.title; });
    document.querySelectorAll("[data-account-amount]").forEach((el) => { el.textContent = route.amount || ""; });
    document.querySelectorAll("[data-account-number]").forEach((el) => { el.textContent = route.number || ""; });
    document.querySelectorAll("[data-account-currency]").forEach((el) => {
      const icon = document.createElement("img");
      icon.src = `./assets/account/avatar-${["account-business", "account-cny"].includes(state.page) ? "yen" : state.page === "account-usd" ? "usd" : state.page === "account-digital" ? "digital" : "rub"}.svg`;
      if (state.page === 'account-project') icon.src = './assets/accounts-pages/sber.svg';
      icon.alt = "";
      el.replaceChildren(icon);
    });
    const isFinancingPage = route.branch === "finance";
    const isFinancingRoot = state.page === "financing";
    const isAccountsOverview = state.page === 'accounts';
    app.dataset.accountsOverview = String(isAccountsOverview);
    const financeScroll = (isFinancingRoot || isAccountsOverview) && state.headerAlignment === "center";
    app.dataset.financeScroll = String(financeScroll);
    financeExpanded.hidden = !financeScroll || isAccountsOverview;
    financeCompact.hidden = !financeScroll || isAccountsOverview;
    accountsOverview.hidden = !isAccountsOverview;
    accountsCompact.hidden = !isAccountsOverview;
    const parentPage = isAccountPage && document.querySelector('.home-accounts').dataset.accountsPage === 'true' ? 'accounts' : isAccountPage || financeScroll || state.page === 'accounts' ? "home" : nestedPages.has(state.page)
      ? branchParents[route.branch]
      : null;
    app.dataset.productPage = String(hasPageHeader);
    app.dataset.financingPage = String(isFinancingPage);
    app.dataset.financingRoot = String(isFinancingRoot);
    app.dataset.productNested = String(Boolean(parentPage) && !financeScroll);
    const productHeader = document.querySelector(".product-header");
    if (productHeader) {
      const backButton = productHeader.querySelector(".product-header__back");
      productHeader.hidden = !hasPageHeader;
      productHeader.querySelector("[data-product-title]").textContent = route.title.split(" / ").pop();
      productHeader.querySelector("[data-finance-summary]").hidden =
        !isFinancingRoot || state.headerAlignment !== "center" || financeScroll;
      productHeader.querySelector(".product-header__actions").hidden =
        !isFinancingPage || state.page === "financing-covenants" || financeScroll;
      app.dataset.covenantsPage = String(state.page === "financing-covenants");
      const backPage = pageHistory.at(-1)?.page || (hasPageHeader ? 'home' : null);
      backButton.hidden = !backPage;
      if (backPage) {
        const previousTitle = getRoute(backPage).title;
        backButton.dataset.productPage = backPage;
        backButton.setAttribute("aria-label", backPage === "home" ? "Назад на главную" : `Назад: ${previousTitle}`);
      }
      productHeader.querySelector(".product-search-panel").hidden = true;
      productHeader.querySelector(".product-header__search").setAttribute("aria-expanded", "false");
    }
    document.querySelectorAll("[data-product-content]").forEach((content) => {
      content.hidden = !isFinancingPage;
      content.setAttribute("aria-label", route.title);
      content.querySelector("[data-product-page]").hidden = state.page !== "financing";
      content.querySelector("[data-covenants-placeholder]").hidden = state.page === "financing";
    });
    if (topbarSearch) topbarSearch.setAttribute("aria-label", hasPageHeader ? "Заголовок и действия страницы" : "Поиск");
    document.querySelector('[data-account-dashboard]').hidden = !isAccountPage;
    document.querySelectorAll("[data-page-heading]").forEach((heading) => {
      heading.hidden = true;
    });
    document.querySelectorAll("[data-home-content]").forEach((content) => {
      content.hidden = state.page !== "home";
    });
    document.querySelectorAll("[data-other-content]").forEach((content) => {
      content.hidden = state.page === "home" || state.page === 'accounts' || state.page === 'deposits' || state.page === 'credits' || isFinancingPage || isAccountPage || state.page === "acceptance" || state.page === "acceptance-overview";
    });
    const accountsDashboard = document.querySelector('.accounts-dashboard');
    if (accountsDashboard) accountsDashboard.hidden = state.page !== 'accounts';
    document.querySelector('.acquiring-dashboard').hidden = !['acceptance', 'acceptance-overview'].includes(state.page);
    const activeBranch = getExpandedBranch(route);

    app.dataset.sidebarMode = state.mode;
    app.dataset.serviceNavMode = state.serviceNavMode;
    app.dataset.navStructureMode = state.navStructureMode;
    app.dataset.headerAlignment = state.headerAlignment;
    syncNormalCollapseDataset();
    app.dataset.barbieMode = state.barbieMode;
    app.dataset.sectionOpen = activeBranch ? "true" : "false";

    if (
      !canShowBarbiePreview() &&
      !(isNormalCollapseActive() && state.normalCollapsePanel === "nav")
    ) {
      setBarbieOpen(false);
    }

    navBranches.forEach((branch) => {
      branch.classList.toggle(
        "is-open",
        branch.dataset.branchGroup === activeBranch,
      );
    });

    navButtons.forEach((button) => {
      const isActive = button.dataset.page === state.page || (state.page === 'credits' && button.dataset.page === 'financing');
      const isParentActive =
        nestedPages.has(state.page) &&
        branchParents[route.branch] === button.dataset.page;

      button.classList.toggle("is-active", isActive);
      button.classList.toggle("is-parent-active", isParentActive);

      if (isActive) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });

    serviceNavModeButtons.forEach((button) => {
      const isActive = button.dataset.serviceNavMode === state.serviceNavMode;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    barbieModeButtons.forEach((button) => {
      const isActive = button.dataset.barbieMode === state.barbieMode;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    navStructureModeButtons.forEach((button) => {
      const isActive =
        button.dataset.navStructureMode === state.navStructureMode;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    headerAlignmentButtons.forEach((button) => {
      const isActive =
        button.dataset.headerAlignment === state.headerAlignment;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    normalCollapseToggleButtons.forEach((button) => {
      const isActive = isNormalCollapseActive();
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
      button.setAttribute("aria-checked", isActive ? "true" : "false");
    });

    normalNotificationsToggleButtons.forEach((button) => {
      const isActive = state.normalNotificationsMode;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
      button.setAttribute("aria-checked", isActive ? "true" : "false");
    });

    if (utilityButton) {
      utilityButton.setAttribute(
        "aria-expanded",
        isNormalCollapseActive() && state.normalCollapsePanel === "nav"
          ? "true"
          : "false",
      );
    }

    if (topbarBellButton) {
      topbarBellButton.setAttribute(
        "aria-expanded",
        canShowNotificationsPanel() && state.normalCollapsePanel === "rail"
          ? "true"
          : "false",
      );
    }

    noticeStackToggleButtons.forEach((button) => {
      button.setAttribute(
        "aria-expanded",
        state.normalNotificationsMode && state.noticeStackExpanded
          ? "true"
          : "false",
      );
    });

    document.querySelectorAll(".notice-stack__expanded").forEach((panel) => {
      panel.setAttribute(
        "aria-hidden",
        state.normalNotificationsMode && state.noticeStackExpanded
          ? "false"
          : "true",
      );
    });

    if (routeTitle) {
      routeTitle.textContent = route.title;
    }

    if (routeDescription) {
      routeDescription.textContent = route.description;
    }

    if (routeBreadcrumbs) {
      routeBreadcrumbs.textContent = route.breadcrumbs;
    }

    syncSidebarScroll();
    requestAnimationFrame(() => { syncSearchOffset(); syncContentScrollState(); });
  };

  let searchMorph = null;
  let shimmerTimer = 0;
  let cancelAmountRoll = () => {};
  const rollAmount = (element) => {
    cancelAmountRoll();
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const amount = element.textContent;
    const visual = document.createElement("span");
    visual.className = "amount-drum";
    visual.setAttribute("aria-hidden", "true");
    element.setAttribute("aria-label", amount);
    const animations = [];
    const fixedDigits = Math.max(0, (amount.match(/\d/g) || []).length - 6);
    let digitIndex = 0;
    let index = 0;
    for (const character of amount) {
      if (!/\d/.test(character)) {
        visual.append(document.createTextNode(character));
        continue;
      }
      if (digitIndex++ < fixedDigits) {
        visual.append(document.createTextNode(character));
        continue;
      }
      const slot = document.createElement("span");
      slot.className = "amount-drum__slot";
      const size = document.createElement("span");
      size.className = "amount-drum__size";
      size.textContent = character;
      const reel = document.createElement("span");
      reel.className = "amount-drum__reel";
      const steps = [1, 2, 3, 5, 6, 8][index];
      for (let step = 0; step <= steps; step++) {
        const digit = document.createElement("span");
        digit.textContent = String((Number(character) - steps + step + 10) % 10);
        reel.append(digit);
      }
      slot.append(size, reel);
      visual.append(slot);
      animations.push(reel.animate([
        { transform: "translateY(0)" },
        { transform: `translateY(-${steps / (steps + 1) * 100}%)` }
      ], { duration: 640 + index * 48 + [0, 18, -12, 14, -8, 0][index], easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }));
      index++;
    }
    element.replaceChildren(visual);
    element.classList.add("is-amount-rolling");
    let cancelled = false;
    const cleanup = () => {
      if (element.firstChild === visual) element.textContent = amount;
      element.classList.remove("is-amount-rolling");
    };
    cancelAmountRoll = () => { cancelled = true; animations.forEach(a => a.cancel()); cleanup(); };
    Promise.all(animations.map(a => a.finished)).then(() => {
      if (!cancelled) { cleanup(); cancelAmountRoll = () => {}; }
    }).catch(() => {});
  };
  const applyPageChange = (nextPage, { fromHistory = false } = {}) => {
    if (!fromHistory && nextPage !== state.page) pageHistory.push({ page: state.page, scrollY: window.scrollY });
    cancelAmountRoll();
    clearTimeout(shimmerTimer);
    app.classList.toggle("is-account-loading", nextPage.startsWith("account-"));
    if (nextPage.startsWith("account-")) shimmerTimer = window.setTimeout(() => app.classList.remove("is-account-loading"), 750);
    searchMorph?.remove();
    app.classList.remove("is-search-morphing");
    const expandSearch = state.page !== "home" && nextPage === "home";
    const animateSearch = (expandSearch || (state.page === "home" && nextPage.startsWith("account-"))) &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const searchRect = animateSearch ? document.querySelector(expandSearch ? ".product-header__search" : ".topbar-search").getBoundingClientRect() : null;
    const nextRoute = getRoute(nextPage);

    const wasPaymentsPage = state.page === "payments";
    state.page = nextPage;
    if (wasPaymentsPage || nextPage === "payments") {
      if (!isNormalCollapseActive()) setNormalCollapsePanel("none");
      syncSidebarCollapsedState();
    }

    if (nestedPages.has(nextPage)) {
      state.expandedBranch = nextRoute.branch;
    } else if (servicePages.has(nextPage)) {
      state.expandedBranch = nextRoute.branch;
    } else {
      state.expandedBranch = null;
    }

    state.mode = servicePages.has(nextPage)
      ? "classic-open"
      : getRecommendedMode(nextPage);
    render();
    if (nextPage.startsWith("account-")) rollAmount(accountExpanded.querySelector(".account-heading__amount"));
    if (nextPage === "financing" && !financeExpanded.hidden) rollAmount(financeExpanded.querySelector(".product-header__finance-amount"));
    if (searchRect && searchRect.width > 0) {
      syncSearchOffset();
      const end = document.querySelector(expandSearch ? ".topbar-search" : ".product-header__search").getBoundingClientRect();
      const surface = document.createElement("div");
      surface.className = "search-morph";
      surface.setAttribute("aria-hidden", "true");
      surface.innerHTML = '<span class="product-header__search-icon"></span><span class="search-morph__label">Поиск</span>';
      if (expandSearch) {
        const field = document.querySelector(".topbar-search").cloneNode(true);
        field.removeAttribute("aria-hidden");
        field.classList.add("search-morph__field");
        surface.append(field);
        surface.querySelector(".search-morph__label").remove();
        field.animate([{opacity:0},{opacity:1}], {duration:240,delay:100,fill:"both"});
        surface.querySelector(".product-header__search-icon").animate([{opacity:1},{opacity:0}], {duration:240,delay:100,fill:"both"});
      }
      document.body.append(surface);
      searchMorph = surface;
      app.classList.add("is-search-morphing");
      const animation = surface.animate([
        { left: `${searchRect.left}px`, top: `${searchRect.top}px`, width: `${searchRect.width}px`, height: `${searchRect.height}px` },
        { left: `${end.left}px`, top: `${end.top}px`, width: `${end.width}px`, height: `${end.height}px` }
      ], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" });
      surface.querySelector(".search-morph__label")?.animate([{opacity:1},{opacity:0}], {duration:150,fill:"forwards"});
      animation.finished.then(() => {
        surface.remove();
        if (searchMorph === surface) { searchMorph = null; app.classList.remove("is-search-morphing"); }
      });
    }
    collapseBarbieAfterSelection(nextPage);

    if (mobileMq.matches) {
      setSidebarOpen(false);
    }
    if (!fromHistory) window.scrollTo({ top: 0, behavior: 'instant' });
  };

  document.querySelector('.product-header__back').addEventListener('click', () => {
    const previous = pageHistory.pop() || { page: 'home', scrollY: 0 };
    applyPageChange(previous.page, { fromHistory: true });
    requestAnimationFrame(() => {
      window.scrollTo({ top: previous.scrollY, behavior: 'instant' });
      syncContentScrollState();
    });
  });

  app.addEventListener('prototype-navigate', event => {
    if (!routes[event.detail?.page]) return;
    applyPageChange(event.detail.page);
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  document.querySelectorAll("[data-product-page]").forEach((button) => {
    if (button.classList.contains('product-header__back')) return;
    if (button.getAttribute("role") === "button") button.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); button.click(); }
    });
    button.addEventListener("click", () => {
      applyPageChange(button.dataset.productPage);
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });

  const productSearchButton = document.querySelector(".product-header__search");
  const productSearchPanel = document.querySelector(".product-search-panel");
  if (productSearchButton && productSearchPanel) {
    const closeProductSearch = () => {
      productSearchPanel.hidden = true;
      productSearchButton.setAttribute("aria-expanded", "false");
      productSearchButton.focus();
    };
    productSearchButton.addEventListener("click", () => {
      productSearchPanel.hidden = !productSearchPanel.hidden;
      productSearchButton.setAttribute("aria-expanded", String(!productSearchPanel.hidden));
      if (!productSearchPanel.hidden) productSearchPanel.querySelector("input").focus();
    });
    productSearchPanel.querySelector("[data-product-search-close]").addEventListener("click", closeProductSearch);
    productSearchPanel.addEventListener("submit", (event) => event.preventDefault());
    productSearchPanel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeProductSearch();
    });
  }

  const toggleBranch = (branchName) => {
    if (state.navStructureMode === "desired") {
      return;
    }

    const isClosing = state.expandedBranch === branchName;

    if (isClosing) {
      state.expandedBranch = null;
    } else {
      state.expandedBranch = branchName;
    }

    state.mode = "classic-open";
    render();
  };

  navButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const branchToggle = event.target.closest("[data-branch-toggle]");

      if (branchToggle) {
        event.preventDefault();
        event.stopPropagation();

        if (state.serviceNavMode === "chevrons") {
          toggleBranch(branchToggle.dataset.branchToggle);
        }

        return;
      }

      const nextPage = button.dataset.page;

      if (!nextPage) {
        return;
      }

      applyPageChange(nextPage === 'financing' ? 'credits' : nextPage);
    });

    button.addEventListener("mouseenter", () => {
      if (
        mobileMq.matches ||
        app.dataset.sidebarCollapsed !== "true" ||
        state.barbieMode !== "button" ||
        app.dataset.sidebarHoverReady === "true"
      ) {
        return;
      }

      const hoveredPage = button.dataset.page;

      if (!hoveredPage || hoveredPage === blockedCollapsedHoverPage) {
        return;
      }

      setSidebarHoverReady(true);
      setBarbieHoverSuppressed(false);

      if (canShowBarbiePreview()) {
        setBarbieOpen(true);
      }
    });
  });

  branchToggles.forEach((toggle) => {
    toggle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (state.serviceNavMode === "chevrons") {
        toggleBranch(toggle.dataset.branchToggle);
      }
    });
  });

  serviceNavModeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextMode = button.dataset.serviceNavMode;

      if (!nextMode || nextMode === state.serviceNavMode) {
        return;
      }

      state.serviceNavMode = nextMode;

      if (nextMode === "default") {
        state.expandedBranch = null;
      } else {
        state.expandedBranch = nestedPages.has(state.page)
          ? getRoute(state.page).branch
          : null;
      }

      render();
    });
  });

  barbieModeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextMode = button.dataset.barbieMode;

      if (!nextMode || nextMode === state.barbieMode) {
        return;
      }

      state.barbieMode = nextMode;
      render();
    });
  });

  navStructureModeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextMode = button.dataset.navStructureMode;

      if (!nextMode || nextMode === state.navStructureMode) {
        return;
      }

      state.navStructureMode = nextMode;

      if (nextMode === "desired") {
        if (nestedPages.has(state.page)) {
          const activeRoute = getRoute(state.page);
          state.page = branchParents[activeRoute.branch] || state.page;
        }

        state.expandedBranch = null;
      }

      render();
    });
  });

  headerAlignmentButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextAlignment = button.dataset.headerAlignment;

      if (!nextAlignment || nextAlignment === state.headerAlignment) {
        return;
      }

      state.headerAlignment = nextAlignment;
      render();
    });
  });

  normalCollapseToggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.normalCollapseEnabled = !state.normalCollapseEnabled;

      if (!state.normalCollapseEnabled) {
        setNormalCollapsePanel("none");
      }

      updateSidebarCollapse();
      render();
    });
  });

  normalNotificationsToggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.normalNotificationsMode = !state.normalNotificationsMode;

      state.noticeStackExpanded = false;
      resetNoticeStackHeights();

      if (state.normalCollapsePanel === "rail") {
        setNormalCollapsePanel("none");
      }

      render();
    });
  });

  sidebarToggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextOpen = app.dataset.sidebarOpen !== "true";
      setSidebarOpen(nextOpen);
    });
  });

  sidebarCloseButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (state.normalCollapsePanel !== "none") {
        setNormalCollapsePanel("none");
        render();
      }

      setSidebarOpen(false);
    });
  });

  const handleBarbiePreviewEnter = () => {
    if (isNormalCollapseActive()) {
      return;
    }

    if (!canShowBarbiePreview()) {
      return;
    }

    setBarbieHoverSuppressed(false);
    setBarbieOpen(true);
  };

  const handleBarbiePreviewLeave = () => {
    if (isNormalCollapseActive()) {
      return;
    }

    queueBarbiePreviewClose();
  };

  utilityButton?.addEventListener("mouseenter", handleBarbiePreviewEnter);
  utilityButton?.addEventListener("mouseleave", () => {
    setBarbieHoverSuppressed(false);
    handleBarbiePreviewLeave();
  });
  utilityButton?.addEventListener("click", () => {
    if (isNormalCollapseActive()) {
      setNormalCollapsePanel(
        state.normalCollapsePanel === "nav" ? "none" : "nav",
      );
      render();
      requestAnimationFrame(syncSearchOffset);
      return;
    }

    if (mobileMq.matches) {
      return;
    }

    const nextCollapsed = app.dataset.sidebarCollapsed !== "true";
    state.userCollapsed = nextCollapsed;
    syncSidebarCollapsedState();

    if (nextCollapsed) {
      setSidebarHoverReady(false);
    }

    setBarbieOpen(false);
    requestAnimationFrame(syncSearchOffset);
  });

  topbarBellButton?.addEventListener("click", () => {
    if (!canShowNotificationsPanel()) {
      return;
    }

    setNormalCollapsePanel(
      state.normalCollapsePanel === "rail" ? "none" : "rail",
    );
    render();
  });

  compactRailButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (!canShowNotificationsPanel()) {
        return;
      }

      if (
        button.closest("[data-notice-stack-toggle]") ||
        button.closest("[data-notice-stack-collapse]")
      ) {
        return;
      }

      setNormalCollapsePanel("none");
      render();
    });
  });

  noticeStackToggleButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (!state.normalNotificationsMode) {
        return;
      }

      animateNoticeStackStateChange(!state.noticeStackExpanded);
    });
  });

  noticeStackCollapseButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      animateNoticeStackStateChange(false);
    });
  });

  noticeDismissButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (!state.normalNotificationsMode) {
        return;
      }

      const item = button.closest("[data-notice-item]")?.dataset.noticeItem;

      if (item) {
        dismissNoticeItem(item);
        return;
      }

      const group = button.closest("[data-notice-group]")?.dataset.noticeGroup;
      dismissNoticeGroup(group);
    });
  });

  sidebarHeader?.addEventListener("mouseenter", handleBarbiePreviewEnter);
  sidebar?.addEventListener("mouseenter", handleBarbiePreviewEnter);
  sidebarHeader?.addEventListener("mouseleave", () => {
    if (app.dataset.sidebarCollapsed === "true") {
      setSidebarHoverReady(true);
    }

    setBarbieHoverSuppressed(false);
    handleBarbiePreviewLeave();
  });
  sidebarSurface?.addEventListener("mouseenter", handleBarbiePreviewEnter);
  sidebarSurface?.addEventListener("mouseleave", () => {
    setBarbieHoverSuppressed(false);
    handleBarbiePreviewLeave();
  });
  sidebarSurface?.addEventListener("mouseleave", () => {
    if (app.dataset.sidebarCollapsed === "true") {
      setSidebarHoverReady(true);
    }
  });
  sidebar?.addEventListener("mouseleave", () => {
    if (app.dataset.sidebarCollapsed === "true") {
      setSidebarHoverReady(true);
    }

    setBarbieHoverSuppressed(false);
    handleBarbiePreviewLeave();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }

    if (state.normalCollapsePanel !== "none") {
      setNormalCollapsePanel("none");
      render();
    }

    if (app.dataset.sidebarOpen === "true") {
      setSidebarOpen(false);
    }
  });

  const launchKulichEasterEgg = () => {
    if (!brandLogo || easterEggActive) {
      return;
    }

    easterEggActive = true;
    const layer = document.createElement("div");
    layer.className = "kulich-easter-egg";
    layer.setAttribute("aria-hidden", "true");

    const illustration = document.createElement("img");
    illustration.className = "kulich-easter-egg__image";
    illustration.src = "./assets/topbar/kulich-transparent.png";
    illustration.alt = "";
    layer.appendChild(illustration);

    const colors = ["#ff2d00", "#ff6a00", "#ffb000", "#ffe53b"];
    for (let index = 0; index < 32; index += 1) {
      const particle = document.createElement("span");
      const angle = (index / 32) * Math.PI * 2;
      const distance = 35 + (index % 5) * 8;
      particle.className = "kulich-easter-egg__pixel";
      particle.style.setProperty("--pixel-x", `${Math.cos(angle) * distance}px`);
      particle.style.setProperty("--pixel-y", `${Math.sin(angle) * distance - 12}px`);
      particle.style.setProperty("--pixel-delay", `${(index % 8) * 34}ms`);
      particle.style.setProperty("--pixel-size", `${3 + (index % 3) * 2}px`);
      particle.style.setProperty("--pixel-color", colors[index % colors.length]);
      layer.appendChild(particle);
    }

    brandLogo.classList.add("is-kulich-active");
    brandLogo.appendChild(layer);
    requestAnimationFrame(() => layer.classList.add("is-visible"));

    window.setTimeout(() => {
      layer.remove();
      brandLogo.classList.remove("is-kulich-active");
      easterEggActive = false;
    }, 3050);
  };

  brandLogo?.addEventListener("click", () => {
    applyPageChange("home");
    window.scrollTo({top: 0, behavior: "instant"});
    if (easterEggActive) {
      return;
    }

    brandClickCount += 1;
    if (brandClickCount < 10) {
      return;
    }

    brandClickCount = 0;
    launchKulichEasterEgg();
  });
  brandLogo?.setAttribute("role", "button");
  brandLogo?.setAttribute("tabindex", "0");
  brandLogo?.setAttribute("aria-label", "На главную");
  brandLogo?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); brandLogo.click(); }
  });

  const handleViewportChange = (event) => {
    if (!event.matches) {
      setSidebarOpen(false);
    }

    updateSidebarCollapse();
  };

  if (typeof mobileMq.addEventListener === "function") {
    mobileMq.addEventListener("change", handleViewportChange);
  } else if (typeof mobileMq.addListener === "function") {
    mobileMq.addListener(handleViewportChange);
  }

  window.addEventListener("load", () => {
    requestAnimationFrame(() => {
      document.documentElement.classList.add("progress-ready");
      updateSidebarCollapse();
    });
  });

  window.addEventListener("resize", updateSidebarCollapse);
  window.addEventListener("resize", syncSearchOffset);
  app.addEventListener('account-rename', event => {
    const {id, title} = event.detail;
    if (!routes[id]) return;
    routes[id].title = title;
    const row = document.querySelector(`.home-account[data-product-page="${id}"]`);
    row.querySelector('.home-account__copy p').firstChild.textContent = title + ' ';
  });
  window.addEventListener("resize", syncContentScrollState);
  window.addEventListener("pageshow", syncContentScrollState);
  window.addEventListener("scroll", scheduleContentScroll, { passive: true });

  if (typeof ResizeObserver === "function" && workspaceStack) {
    const workspaceObserver = new ResizeObserver(() => {
      updateSidebarCollapse();
      syncSearchOffset();
      syncContentScrollState();
    });
    workspaceObserver.observe(workspaceStack);
  }

  updateSidebarCollapse();
  render();
  syncContentScrollState();
  updateSearchSlotWidth();
  startSearchWordRotation();
  setSidebarHoverReady(true);
  setBarbieHoverSuppressed(false);
  requestAnimationFrame(() => {
    app.dataset.navReady = "true";
    syncSearchOffset();
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      updateSearchSlotWidth();
      syncSearchOffset();
    });
  }
}
