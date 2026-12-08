const operations = document.querySelector('.home-dashboard .home-operations, .payments-content .home-operations, [data-operations-showcase]');
const operationRows = [...operations.querySelectorAll('.home-operation')];

for (const row of operationRows) {
  row.tabIndex = 0;
  row.setAttribute('role', 'button');
  row.setAttribute('aria-haspopup', 'dialog');
}

const modal = document.createElement('dialog');
modal.className = 'maratone-operation-modal';
modal.setAttribute('aria-label', 'Детали операции');
operations.append(modal);

function openOperation(row, trigger) {
  if (modal.open || !row) {
    return;
  }

  const text = (selector) => row.querySelector(selector)?.textContent.trim() || '—';
  const description = text('[data-operation-description], .home-operation__copy small');
  const separator = description.search(/[·•]/);
  const showcaseOperation = row.dataset.showcaseOperation;
  const operation = showcaseOperation ? JSON.parse(showcaseOperation) : {
    title: text('[data-operation-title], .home-operation__copy p'),
    amount: text('[data-operation-amount], .home-operation__amount p'),
    category: (separator === -1 ? description : description.slice(0, separator)).trim(),
    purpose: (separator === -1 ? '' : description.slice(separator + 1).trim()) || '—',
    account: text('[data-operation-account], .home-operation__amount small'),
    date: row.closest('.home-day')?.querySelector('h3')?.textContent.trim() || '—',
    incoming: row.dataset.operationKind === 'income',
  };

  const navigationRows = showcaseOperation
    ? [...operations.querySelectorAll('.home-operation[data-showcase-operation]')].filter(item => !item.closest('[hidden]'))
    : [];
  const canNavigate = navigationRows.length > 1;
  let operationIndex = navigationRows.indexOf(row);

  const frame = document.createElement('iframe');
  frame.title = 'Детали операции';
  frame.src = new URL('./index.html', import.meta.url).href;
  const lifecycle = new AbortController();
  const options = {signal: lifecycle.signal};
  let backdropExit;

  function close() {
    lifecycle.abort();
    window.clearTimeout(loading);
    modal.close();
    modal.classList.remove('maratone-operation-modal_closing');
    frame.remove();
    trigger.focus({preventScroll: true});
  }

  function showOperation(item) {
    frame.contentWindow.postMessage({
      type: 'maratone:operation-details-open',
      operation: item,
      canNavigate,
    }, location.origin);
  }

  const loading = window.setTimeout(close, 5000);

  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) {
      return;
    }

    if (event.data?.type === 'maratone:operation-details-ready') {
      window.clearTimeout(loading);
      showOperation(operation);
      frame.focus();
    } else if (event.data?.type === 'maratone:operation-details-navigate' && canNavigate) {
      const {direction} = event.data;
      if (direction === -1 || direction === 1) {
        operationIndex = (operationIndex + direction + navigationRows.length) % navigationRows.length;
        showOperation(JSON.parse(navigationRows[operationIndex].dataset.showcaseOperation));
      }
    } else if (event.data?.type === 'maratone:operation-details-closing') {
      modal.classList.add('maratone-operation-modal_closing');
      backdropExit = Promise.allSettled(modal.getAnimations({subtree: true})
        .filter((animation) => animation.transitionProperty === 'backdrop-filter')
        .map((animation) => animation.finished));
    } else if (event.data?.type === 'maratone:operation-details-close') {
      if (backdropExit) {
        backdropExit.then(close);
      } else {
        close();
      }
    }
  }, options);

  modal.addEventListener('cancel', (event) => {
    event.preventDefault();
    if (!backdropExit) {
      close();
    }
  }, options);

  modal.append(frame);
  modal.showModal();
}

function activate(event) {
  const control = event.target.closest('button, a, input, select, textarea, label, .maratone-operation-modal');
  const cell = control?.matches('button[tuiCell], button[data-operation-details]') ? control : null;

  if (control && (!cell || event.type === 'keydown')) {
    return;
  }

  const row = event.target.closest('.home-operation');
  if (!row) {
    return;
  }

  event.preventDefault();
  openOperation(row, cell || row);
}

operations.addEventListener('click', activate);
operations.addEventListener('keydown', (event) => {
  if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) {
    activate(event);
  }
});
