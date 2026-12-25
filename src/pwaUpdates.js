// Automatic, safe PWA updates. New workers activate without prompting,
// but only at a safe gameplay boundary. The first installation never reloads.
const STARTUP_UPDATE_BUDGET_MS = 3000;
const SAFE_CHECK_INTERVAL_MS = 500;
const RELOAD_GUARD_KEY = 'noctisak47_sw_reload_version';
let registration = null;
let startupController = null;
let pendingActivation = false;
let activationInProgress = false;
let safeCheckTimer = null;
let reloadHandled = false;
let initStartedAt = 0;

function hasExistingController() {
  return !!navigator.serviceWorker?.controller;
}

function isSafeToReload() {
  try {
    if (document.hidden) return false;
    return typeof window.NOCTISAK47_CAN_APPLY_UPDATE === 'function'
      ? window.NOCTISAK47_CAN_APPLY_UPDATE() === true
      : false;
  } catch (error) {
    console.warn('[PWA update] safe-state check failed; defer activation', error);
    return false;
  }
}

function saveBeforeReload() {
  try {
    if (typeof window.NOCTISAK47_SAVE_NOW === 'function') {
      const result = window.NOCTISAK47_SAVE_NOW();
      return result !== false;
    }
    return true;
  } catch (error) {
    console.warn('[PWA update] save before reload failed; defer activation', error);
    return false;
  }
}

function reloadOnce() {
  if (reloadHandled) return;
  reloadHandled = true;
  try {
    const previousReload = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
    if (Date.now() - previousReload < 15000) return;
    sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
  } catch {}
  location.reload();
}

function onControllerChange() {
  if (reloadHandled) return;
  navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
  reloadOnce();
}

function requestActivation() {
  if (!pendingActivation || activationInProgress || !registration?.waiting) return;
  if (!hasExistingController()) {
    // First install: let the browser take control naturally, with no reload.
    pendingActivation = false;
    return;
  }
  if (!isSafeToReload() || !saveBeforeReload()) {
    scheduleSafeCheck();
    return;
  }

  activationInProgress = true;
  pendingActivation = false;
  navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
  try {
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
  } catch (error) {
    activationInProgress = false;
    navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    console.warn('[PWA update] activation message failed', error);
    scheduleSafeCheck();
  }
}

function scheduleSafeCheck() {
  if (safeCheckTimer || !pendingActivation) return;
  safeCheckTimer = setInterval(() => {
    if (!pendingActivation) {
      clearInterval(safeCheckTimer);
      safeCheckTimer = null;
      return;
    }
    if (isSafeToReload()) {
      clearInterval(safeCheckTimer);
      safeCheckTimer = null;
      requestActivation();
    }
  }, SAFE_CHECK_INTERVAL_MS);
}

function onWorkerInstalled(worker) {
  if (!worker || worker.state !== 'installed' || !hasExistingController()) return;
  pendingActivation = true;
  requestActivation();
}

function watchInstallingWorker(reg) {
  const worker = reg.installing;
  if (!worker) return;
  worker.addEventListener('statechange', () => {
    if (worker.state === 'installed') onWorkerInstalled(worker);
  });
}

async function registerAndCheck() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const swUrl = new URL('../sw.js', import.meta.url);
    registration = await navigator.serviceWorker.register(swUrl, {
      scope: new URL('../', import.meta.url).pathname,
      updateViaCache: 'none',
    });

    // Existing waiting worker from a previous visit.
    if (registration.waiting && hasExistingController()) {
      pendingActivation = true;
      requestActivation();
    }

    registration.addEventListener('updatefound', () => watchInstallingWorker(registration));
    // A worker may already be installing when register() resolves.
    if (registration.installing) watchInstallingWorker(registration);
    await registration.update();
    if (registration.waiting && hasExistingController()) {
      pendingActivation = true;
      requestActivation();
    }
  } catch (error) {
    // Offline, unsupported, or update server unavailable: keep running current app.
    console.info('[PWA update] update check skipped:', error?.message || error);
  }
}

async function init() {
  if (initStartedAt) return;
  initStartedAt = Date.now();
  if (!('serviceWorker' in navigator)) return;

  let timeoutId;
  const deadline = new Promise(resolve => {
    timeoutId = setTimeout(resolve, STARTUP_UPDATE_BUDGET_MS);
  });
  await Promise.race([registerAndCheck(), deadline]);
  clearTimeout(timeoutId);
  // The app is never held at the loading screen beyond the 3-second budget.
}

function onVisibilityChange() {
  if (document.visibilityState !== 'visible') return;
  if (pendingActivation) requestActivation();
  // Revalidate the deployment whenever the player returns from background.
  registerAndCheck();
}

document.addEventListener('visibilitychange', onVisibilityChange);
window.addEventListener('online', registerAndCheck);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
