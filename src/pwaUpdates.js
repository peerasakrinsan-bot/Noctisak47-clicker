// Commit-based deployment version checks for Vercel + explicit PWA updates.
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
const CHECK_TIMEOUT_MS = 5000;
const SUPPRESSED_KEY = 'noctisak47_update_prompted_version';
let registration = null;
let checking = false;
let modal = null;

function ensureUI() {
  if (!document.getElementById('appBuildVersion')) {
    const menu = document.getElementById('mainMenu');
    if (menu) {
      const label = document.createElement('div');
      label.id = 'appBuildVersion';
      label.textContent = 'v' + APP_VERSION.slice(0, 7);
      label.style.cssText = 'font:10px/1.2 monospace;letter-spacing:1px;color:rgba(255,255,255,.42);margin:4px 0 10px;text-align:center;';
      menu.appendChild(label);
    }
  }
  if (modal) return;
  modal = document.createElement('div');
  modal.id = 'appVersionUpdateModal';
  modal.hidden = true;
  modal.style.cssText = 'position:fixed;inset:0;z-index:30000;display:none;align-items:center;justify-content:center;padding:22px;background:rgba(0,0,0,.82);';
  modal.innerHTML = '<div style="width:min(360px,92vw);padding:24px 20px;background:#11151d;border:1px solid #39465c;box-shadow:0 0 28px rgba(0,0,0,.65);text-align:center;color:#fff;">' +
    '<div style="font:700 22px Oswald,sans-serif;letter-spacing:2px;">มีเวอร์ชันใหม่</div>' +
    '<p id="appVersionUpdateText" style="margin:12px 0 20px;color:#aeb8c8;font:14px Sarabun,sans-serif;">มีอัปเดตพร้อมใช้งาน</p>' +
    '<button id="appVersionUpdateButton" type="button" style="width:100%;padding:13px;border:1px solid #ff3347;background:#ff2233;color:#fff;font:700 15px Oswald,sans-serif;letter-spacing:2px;">อัปเดตเกม</button>' +
    '<button id="appVersionLaterButton" type="button" style="margin-top:10px;padding:9px 18px;border:0;background:transparent;color:#aab2c0;font:12px Oswald,sans-serif;letter-spacing:1px;">ไว้ภายหลัง</button>' +
    '</div>';
  document.body.appendChild(modal);
  modal.querySelector('#appVersionUpdateButton').addEventListener('click', applyUpdate);
  modal.querySelector('#appVersionLaterButton').addEventListener('click', () => { modal.style.display = 'none'; });
}

function showUpdate(remoteVersion) {
  try { if (sessionStorage.getItem(SUPPRESSED_KEY) === remoteVersion) return; } catch {}
  ensureUI();
  const text = modal.querySelector('#appVersionUpdateText');
  if (text) text.textContent = 'เวอร์ชันปัจจุบัน ' + APP_VERSION.slice(0, 7) + ' · เวอร์ชันใหม่ ' + remoteVersion.slice(0, 7);
  modal.hidden = false;
  modal.style.display = 'flex';
}

async function checkVersion() {
  if (checking || document.visibilityState === 'prerender') return;
  checking = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
  try {
    const url = new URL('./version.json', document.baseURI);
    url.searchParams.set('_', String(Date.now()));
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal, headers: { 'Cache-Control': 'no-cache' } });
    if (!response.ok) throw new Error('Version request failed: ' + response.status);
    const payload = await response.json();
    const remoteVersion = String(payload.version || payload.commit || '');
    if (!remoteVersion) throw new Error('Missing deployment version');
    if (remoteVersion === APP_VERSION) {
      try { sessionStorage.removeItem(SUPPRESSED_KEY); } catch {}
      if (modal) modal.style.display = 'none';
    } else showUpdate(remoteVersion);
  } catch (error) {
    console.info('[version check] skipped:', error?.name || error);
  } finally {
    clearTimeout(timeout);
    checking = false;
  }
}

async function applyUpdate() {
  const button = modal?.querySelector('#appVersionUpdateButton');
  if (button) { button.disabled = true; button.textContent = 'กำลังบันทึก...'; }
  try {
    if (typeof window.NOCTISAK47_SAVE_NOW === 'function') window.NOCTISAK47_SAVE_NOW();
  } catch (error) {
    console.warn('[version check] save before update failed', error);
    if (button) { button.disabled = false; button.textContent = 'ลองอีกครั้ง'; }
    return;
  }
  let remoteVersion = '';
  try {
    const response = await fetch(new URL('./version.json?_=' + Date.now(), document.baseURI), { cache: 'no-store' });
    if (response.ok) {
      const payload = await response.json();
      remoteVersion = String(payload.version || payload.commit || '');
    }
  } catch {}
  if (remoteVersion) { try { sessionStorage.setItem(SUPPRESSED_KEY, remoteVersion); } catch {} }
  if (button) button.textContent = 'กำลังอัปเดต...';
  const waiting = registration?.waiting;
  if (waiting && 'serviceWorker' in navigator) {
    let finished = false;
    const reload = () => { if (finished) return; finished = true; location.reload(); };
    const onControllerChange = () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    waiting.postMessage({ type: 'SKIP_WAITING' });
    setTimeout(() => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      reload();
    }, 8000);
  } else location.reload();
}

async function init() {
  ensureUI();
  checkVersion();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });
  window.addEventListener('online', checkVersion);
  if ('serviceWorker' in navigator) {
    try {
      const swUrl = new URL('../sw.js', import.meta.url);
      registration = await navigator.serviceWorker.register(swUrl, {
        scope: new URL('../', import.meta.url).pathname,
        updateViaCache: 'none',
      });
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (worker) worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) checkVersion();
        });
      });
      await registration.update();
    } catch (error) {
      console.info('[PWA update] registration/check skipped:', error?.message || error);
    }
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
