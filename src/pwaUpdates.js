// PWA update lifecycle: check automatically, activate only after explicit player consent.
const BUILD_TIME = typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : 'unknown';
const CHECK_INTERVAL_MS = 30_000;
let registration = null;
let lastCheckAt = 0;
let checkInFlight = false;
let applying = false;

const statusEl = () => document.getElementById('appUpdateStatus');
const checkBtn = () => document.getElementById('checkForUpdatesBtn');
const applyBtn = () => document.getElementById('applyGameUpdateBtn');

function setStatus(message, state = 'idle') {
  const el = statusEl();
  if (!el) return;
  el.textContent = message;
  el.dataset.state = state;
}

function showUpdateAvailable() {
  if (!registration?.waiting) return;
  setStatus('UPDATE AVAILABLE', 'available');
  const button = applyBtn();
  if (button) button.hidden = false;
}

function showUpToDate() {
  if (registration?.waiting) return showUpdateAvailable();
  setStatus('GAME IS UP TO DATE', 'ok');
  const button = applyBtn();
  if (button) button.hidden = true;
}

function watchInstalling(worker) {
  if (!worker) return;
  worker.addEventListener('statechange', () => {
    if (worker.state === 'installed' && navigator.serviceWorker.controller) {
      showUpdateAvailable();
    } else if (worker.state === 'redundant' && !registration?.waiting) {
      setStatus('UPDATE CHECK FAILED', 'error');
    }
  });
}

async function checkForUpdates({ force = false } = {}) {
  if (!registration || checkInFlight) return;
  if (!navigator.onLine) {
    setStatus('OFFLINE — TRY AGAIN ONLINE', 'error');
    return;
  }
  const now = Date.now();
  if (!force && now - lastCheckAt < CHECK_INTERVAL_MS) {
    if (registration.waiting) showUpdateAvailable();
    return;
  }
  checkInFlight = true;
  lastCheckAt = now;
  const button = checkBtn();
  if (button) button.disabled = true;
  setStatus('CHECKING...', 'checking');
  try {
    await registration.update();
    // updatefound/statechange may complete asynchronously after update() resolves.
    if (registration.waiting) showUpdateAvailable();
    else if (registration.installing) watchInstalling(registration.installing);
    else showUpToDate();
  } catch (error) {
    console.warn('[PWA update] check failed', error);
    setStatus('UPDATE CHECK FAILED', 'error');
  } finally {
    checkInFlight = false;
    if (button) button.disabled = false;
  }
}

async function applyUpdate() {
  const worker = registration?.waiting;
  if (!worker || applying) return;
  applying = true;
  const button = applyBtn();
  if (button) button.disabled = true;
  setStatus('UPDATING...', 'checking');

  let reloaded = false;
  const reloadOnce = () => {
    if (reloaded) return;
    reloaded = true;
    try { sessionStorage.setItem('noctisak47_update_reload', '1'); } catch {}
    location.reload();
  };
  const onControllerChange = () => {
    navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    reloadOnce();
  };
  navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
  worker.postMessage({ type: 'SKIP_WAITING' });

  // Covers browsers where activation/controllerchange completes before the event
  // listener is observed, while retaining a bounded failure path.
  const started = Date.now();
  const poll = () => {
    if (reloaded) return;
    if (navigator.serviceWorker.controller && worker.state === 'redundant') {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      reloadOnce();
      return;
    }
    if (Date.now() - started > 15_000) {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      applying = false;
      if (button) button.disabled = false;
      setStatus('UPDATE ACTIVATION FAILED — RETRY', 'error');
      return;
    }
    setTimeout(poll, 250);
  };
  poll();
}

async function init() {
  const version = document.getElementById('appBuildVersion');
  if (version) version.textContent = 'BUILD ' + (BUILD_TIME === 'unknown' ? 'CURRENT' : BUILD_TIME.slice(0, 10));
  if (!('serviceWorker' in navigator)) {
    setStatus('SERVICE WORKER NOT SUPPORTED', 'error');
    if (checkBtn()) checkBtn().disabled = true;
    return;
  }

  const check = checkBtn();
  const apply = applyBtn();
  check?.addEventListener('click', () => checkForUpdates({ force: true }));
  apply?.addEventListener('click', applyUpdate);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Do not reload on unsolicited controller changes. Only applyUpdate owns reload.
  });
  window.addEventListener('online', () => checkForUpdates({ force: true }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkForUpdates();
  });

  try {
    const swUrl = new URL('../sw.js', import.meta.url);
    registration = await navigator.serviceWorker.register(swUrl, {
      scope: new URL('../', import.meta.url).pathname,
      updateViaCache: 'none',
    });
    registration.addEventListener('updatefound', () => watchInstalling(registration.installing));
    if (registration.waiting) showUpdateAvailable();
    else setStatus('UPDATE CHECK READY');
    await checkForUpdates({ force: true });
  } catch (error) {
    console.warn('[PWA update] registration failed', error);
    setStatus('UPDATE CHECK FAILED', 'error');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
