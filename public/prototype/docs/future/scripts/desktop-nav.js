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
  const sidebarHeader = document.querySelector(".nav-sidebar__header");
  const sidebar = document.querySelector(".nav-sidebar");
  const sidebarScroll = document.querySelector("[data-nav-scroll]");
  const sidebarSurface = document.querySelector(".nav-sidebar__surface");
  const workspaceStack = document.querySelector(".workspace-stack");
  const utilityButton = document.querySelector(".brand-pill--utility");
  const sidebarToggleButtons = Array.from(
    document.querySelectorAll("[data-sidebar-toggle]"),
  );
  const sidebarCloseButtons = Array.from(
    document.querySelectorAll("[data-sidebar-close]"),
  );
  const mobileMq = window.matchMedia("(max-width: 760px)");
  const autoCollapseEnterWidth = 604;
  const autoCollapseExitWidth = 684;

  const routes = {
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
    financing: {
      title: "Финансирование",
      description: "Финансовый сервис",
      breadcrumbs: "Сервисы / Финансирование",
      focus: "Белые bento-плашки",
      routeLabel: "Финансирование",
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
      title: "Депозиты",
      description: "Депозитный сервис",
      breadcrumbs: "Сервисы / Депозиты",
      focus: "Белые bento-плашки",
      routeLabel: "Депозиты",
      branch: null,
    },
    acceptance: {
      title: "Прием платежей",
      description: "Прием платежей",
      breadcrumbs: "Сервисы / Прием платежей",
      focus: "Белые bento-плашки",
      routeLabel: "Прием платежей",
      branch: "acceptance",
    },
    "acceptance-overview": {
      title: "Прием платежей / Обзор",
      description: "Обзор сервиса",
      breadcrumbs: "Сервисы / Прием платежей / Обзор",
      focus: "Белые bento-плашки",
      routeLabel: "Прием платежей / Обзор",
      branch: "acceptance",
    },
    "acceptance-terminals": {
      title: "Прием платежей / Терминалы",
      description: "Терминалы оплаты",
      breadcrumbs: "Сервисы / Прием платежей / Терминалы",
      focus: "Белые bento-плашки",
      routeLabel: "Прием платежей / Терминалы",
      branch: "acceptance",
    },
    "acceptance-reports": {
      title: "Прием платежей / Отчеты",
      description: "Платежные отчеты",
      breadcrumbs: "Сервисы / Прием платежей / Отчеты",
      focus: "Белые bento-плашки",
      routeLabel: "Прием платежей / Отчеты",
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

  const state = {
    mode: app.dataset.sidebarMode || "classic",
    page: "home",
    serviceNavMode: app.dataset.serviceNavMode || "default",
    navStructureMode: app.dataset.navStructureMode || "current",
    barbieMode: app.dataset.barbieMode || "button",
    expandedBranch: null,
    userCollapsed: false,
    autoCollapsed: false,
  };

  const isGlassMode = (mode) => mode === "glass" || mode === "glass-scroll";
  const nestedPages = new Set([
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
  let barbiePreviewCloseTimer = null;

  const syncContentScrollState = () => {
    app.dataset.contentScrolled = window.scrollY > 0 ? "true" : "false";
  };

  const setSidebarHoverReady = (ready) => {
    app.dataset.sidebarHoverReady = ready ? "true" : "false";
  };

  const syncSidebarCollapsedState = () => {
    const isCollapsed = state.userCollapsed || state.autoCollapsed;
    app.dataset.sidebarCollapsed = isCollapsed ? "true" : "false";

    if (!isCollapsed) {
      setSidebarHoverReady(true);
    }

    if (!isCollapsed || state.barbieMode !== "button") {
      setBarbiePreviewOpen(false);
    }
  };

  const getRecommendedMode = (page) => {
    if (page === "home" || page === "payments" || page === "all-services") {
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

  const setBarbiePreviewOpen = (open) => {
    clearBarbiePreviewCloseTimer();
    app.dataset.barbiePreviewOpen = open ? "true" : "false";
  };

  const canShowBarbiePreview = () =>
    !mobileMq.matches &&
    app.dataset.sidebarCollapsed === "true" &&
    app.dataset.sidebarHoverReady === "true" &&
    state.barbieMode === "button";

  const queueBarbiePreviewClose = () => {
    clearBarbiePreviewCloseTimer();

    barbiePreviewCloseTimer = window.setTimeout(() => {
      barbiePreviewCloseTimer = null;

      if (!canShowBarbiePreview()) {
        setBarbiePreviewOpen(false);
        return;
      }

      const isButtonHovered = utilityButton?.matches(":hover") ?? false;
      const isSurfaceHovered = sidebarSurface?.matches(":hover") ?? false;

      if (!isButtonHovered && !isSurfaceHovered) {
        setBarbiePreviewOpen(false);
      }
    }, 120);
  };

  const updateSidebarCollapse = () => {
    if (mobileMq.matches) {
      state.autoCollapsed = false;
      state.userCollapsed = false;
      app.dataset.sidebarCollapsed = "false";
      setSidebarHoverReady(true);
      setBarbiePreviewOpen(false);
      return;
    }

    if (!workspaceStack) {
      syncSidebarCollapsedState();
      return;
    }

    const contentWidth = workspaceStack.getBoundingClientRect().width;

    if (state.autoCollapsed) {
      state.autoCollapsed = contentWidth < autoCollapseExitWidth;
    } else {
      state.autoCollapsed = contentWidth < autoCollapseEnterWidth;
    }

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

  const render = () => {
    const route = getRoute(state.page);
    const activeBranch = getExpandedBranch(route);

    app.dataset.sidebarMode = state.mode;
    app.dataset.serviceNavMode = state.serviceNavMode;
    app.dataset.navStructureMode = state.navStructureMode;
    app.dataset.barbieMode = state.barbieMode;
    app.dataset.sectionOpen = activeBranch ? "true" : "false";

    if (!canShowBarbiePreview()) {
      setBarbiePreviewOpen(false);
    }

    navBranches.forEach((branch) => {
      branch.classList.toggle(
        "is-open",
        branch.dataset.branchGroup === activeBranch,
      );
    });

    navButtons.forEach((button) => {
      const isActive = button.dataset.page === state.page;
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
  };

  const applyPageChange = (nextPage) => {
    const nextRoute = getRoute(nextPage);

    state.page = nextPage;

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

    if (mobileMq.matches) {
      setSidebarOpen(false);
    }
  };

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

      applyPageChange(nextPage);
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

  sidebarToggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextOpen = app.dataset.sidebarOpen !== "true";
      setSidebarOpen(nextOpen);
    });
  });

  sidebarCloseButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setSidebarOpen(false);
    });
  });

  const handleBarbiePreviewEnter = () => {
    if (!canShowBarbiePreview()) {
      return;
    }

    setBarbiePreviewOpen(true);
  };

  const handleBarbiePreviewLeave = () => {
    queueBarbiePreviewClose();
  };

  utilityButton?.addEventListener("mouseenter", handleBarbiePreviewEnter);
  utilityButton?.addEventListener("mouseleave", handleBarbiePreviewLeave);
  utilityButton?.addEventListener("click", () => {
    if (mobileMq.matches) {
      return;
    }

    const nextCollapsed = app.dataset.sidebarCollapsed !== "true";
    state.userCollapsed = nextCollapsed;
    syncSidebarCollapsedState();

    if (nextCollapsed) {
      setSidebarHoverReady(false);
    }

    setBarbiePreviewOpen(false);
  });

  sidebarHeader?.addEventListener("mouseenter", handleBarbiePreviewEnter);
  sidebarHeader?.addEventListener("mouseleave", () => {
    if (app.dataset.sidebarCollapsed === "true") {
      setSidebarHoverReady(true);
    }

    handleBarbiePreviewLeave();
  });
  sidebarSurface?.addEventListener("mouseenter", handleBarbiePreviewEnter);
  sidebarSurface?.addEventListener("mouseleave", handleBarbiePreviewLeave);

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
  window.addEventListener("scroll", syncContentScrollState, { passive: true });

  render();
  updateSidebarCollapse();
  syncContentScrollState();
  setSidebarHoverReady(true);
}
