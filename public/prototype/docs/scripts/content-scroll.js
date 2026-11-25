(() => {
  function connect(stage) {
  if (!stage || stage.dataset.columnScrollConnected === 'true') return;
  stage.dataset.columnScrollConnected = 'true';
  const columns = [...stage.querySelectorAll(':scope > .home-products, :scope > .home-operations, :scope > [data-scroll-column]')];
  const insets = columns.map(() => 104);
  const initialTravel = columns.map(() => true);
  let previousY = scrollY;
  let enabled = false;
  let heights = [];
  let stageTop = 0;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  function paint() {
    const y = Math.max(0, scrollY);
    const delta = y - previousY;
    columns.forEach((column, i) => {
      const lower = Math.min(104, innerHeight - 88 - heights[i]);
      if (!enabled || y === 0) initialTravel[i] = true;
      // Let native scrolling move both columns until the first bottom pin.
      // Afterwards, moving the sticky inset preserves free travel on reversal.
      if (initialTravel[i]) {
        insets[i] = lower;
        if (enabled && y >= stageTop - lower) initialTravel[i] = false;
      } else {
        insets[i] = clamp(insets[i] - delta, lower, 104);
      }
      const top = enabled ? `${insets[i]}px` : '';
      if (column.style.top !== top) column.style.top = top;
    });
    previousY = y;
  }

  function measure() {
    const wasEnabled = enabled;
    enabled = !stage.hidden && stage.clientWidth > 960;
    if (enabled !== wasEnabled) initialTravel.fill(true);
    stageTop = stage.getBoundingClientRect().top + scrollY;
    heights = columns.map(column => column.offsetHeight);
    columns.forEach(column => {
      column.style.position = enabled ? 'sticky' : '';
      column.style.translate = '';
    });
    paint();
  }
  window.addEventListener('scroll', paint, {passive: true});
  window.addEventListener('resize', measure);
  const observer = new ResizeObserver(measure);
  [stage, ...columns].forEach(element => observer.observe(element));
  new MutationObserver(measure).observe(stage, {attributes: true, attributeFilter: ['hidden', 'class']});
  measure();
  }
  connect(document.querySelector('[data-home-content]'));
  document.addEventListener('prototype-column-scroll-connect', event => connect(event.detail?.stage));
})();
